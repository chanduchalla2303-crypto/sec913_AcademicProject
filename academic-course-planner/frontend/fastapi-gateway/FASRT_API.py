from datetime import datetime
import math
import os

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient
import requests


app = FastAPI(title="Academic Planner FastAPI Gateway")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SPRING_URL = os.getenv("SPRING_URL", "http://localhost:8001")
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")

client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=1500)
db = client["academic_planner_ai"]
course_content = db["course_content"]
search_logs = db["search_logs"]

KEYWORDS = {
    "ai": ["ai", "artificial", "intelligence", "machine", "learning", "agent", "model"],
    "beginner": ["beginner", "basic", "fundamental", "intro", "programming", "java"],
    "database": ["database", "sql", "postgresql", "normalization", "transaction"],
    "web": ["web", "frontend", "backend", "rest", "full-stack", "api"],
    "programming": ["programming", "java", "logic", "data", "structures", "algorithm"],
}


class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    department: str = "CSE"
    currentSemester: int = 1


def simple_embedding(text: str):
    text = text.lower()
    return [sum(1 for word in words if word in text) for words in KEYWORDS.values()]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return 0 if na == 0 or nb == 0 else dot / (na * nb)


@app.get("/")
def home():
    return {
        "message": "FastAPI gateway running",
        "spring": SPRING_URL,
        "mongodb": MONGO_URL,
    }


@app.post("/signup")
def signup(payload: SignupRequest):
    if "@" not in payload.email:
        raise HTTPException(status_code=422, detail="Enter a valid email address")

    try:
        response = requests.post(
            f"{SPRING_URL}/api/auth/signup",
            json=payload.dict(),
            timeout=5,
        )
    except requests.RequestException as exc:
        raise HTTPException(status_code=503, detail="Spring backend is not reachable") from exc

    if response.status_code >= 400:
        detail = response.json().get("message", "Signup failed")
        raise HTTPException(status_code=response.status_code, detail=detail)

    return response.json()


@app.post("/login")
def login(payload: LoginRequest):
    if "@" not in payload.email:
        raise HTTPException(status_code=422, detail="Enter a valid email address")

    try:
        response = requests.post(
            f"{SPRING_URL}/api/auth/login",
            json=payload.dict(),
            timeout=5,
        )
    except requests.RequestException as exc:
        raise HTTPException(status_code=503, detail="Spring backend is not reachable") from exc

    if response.status_code == 401:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if response.status_code >= 400:
        raise HTTPException(status_code=response.status_code, detail="Spring login failed")

    return response.json()


@app.post("/sync-courses")
def sync_courses():
    courses = requests.get(f"{SPRING_URL}/api/courses", timeout=5).json()

    for course in courses:
        text = (
            f"{course.get('code')} {course.get('title')} "
            f"{course.get('description')} {course.get('level')} {course.get('category')}"
        )
        doc = {
            **course,
            "content": text,
            "embedding": simple_embedding(text),
            "updatedAt": datetime.utcnow(),
        }
        course_content.update_one({"code": course.get("code")}, {"$set": doc}, upsert=True)

    return {"synced": len(courses), "collection": "course_content"}


@app.get("/semantic-search")
def semantic_search(q: str = Query(..., min_length=2)):
    try:
        if course_content.count_documents({}) == 0:
            sync_courses()
        docs = list(course_content.find({}, {"_id": 0}))
    except Exception:
        courses = requests.get(f"{SPRING_URL}/api/courses", timeout=5).json()
        docs = []
        for course in courses:
            text = (
                f"{course.get('code')} {course.get('title')} "
                f"{course.get('description')} {course.get('level')} {course.get('category')}"
            )
            docs.append({**course, "content": text, "embedding": simple_embedding(text)})

    q_vec = simple_embedding(q)
    results = []

    for doc in docs:
        score = cosine(q_vec, doc.get("embedding", simple_embedding(doc.get("content", ""))))
        if score > 0:
            results.append(
                {
                    "id": doc.get("id"),
                    "code": doc["code"],
                    "title": doc["title"],
                    "description": doc["description"],
                    "credits": doc.get("credits"),
                    "level": doc.get("level"),
                    "category": doc.get("category"),
                    "score": round(score, 3),
                }
            )

    results = sorted(results, key=lambda item: item["score"], reverse=True)[:5]

    try:
        search_logs.insert_one(
            {"query": q, "resultCount": len(results), "createdAt": datetime.utcnow()}
        )
    except Exception:
        pass

    return {"query": q, "results": results}
