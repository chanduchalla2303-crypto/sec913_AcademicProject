# PS-01 Academic Course Planning System

Full-stack project:
- Frontend: React + Vite JSX
- Core backend: Spring Boot Java REST API
- Semantic gateway: FastAPI + MongoDB search logs / course content
- SQL database: PostgreSQL / pgAdmin 4

## Run order

### 1. PostgreSQL
Create database:
```sql
CREATE DATABASE academic_planner;
```
Then run `db/schema.sql` in pgAdmin Query Tool.

### 2. Spring Boot Backend
Open `backend` in Spring Tool Suite.
Update `backend/src/main/resources/application.properties` if your PostgreSQL password is different.
Run:
```bash
mvn spring-boot:run
```
Backend runs on: `http://localhost:8001`

### 3. FastAPI Gateway
```bash
cd frontend\fastapi-gateway
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8005
```
FastAPI runs on: `http://localhost:8005`

### 4. React Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on: `http://localhost:5173`

Login:
- Email: `mahi@student.com`
- Password: `student123`

If your `students` table already exists in pgAdmin, run `db/add-login-password.sql` once so Spring Boot can validate the password from PostgreSQL.

## Main output
Open React app, explore courses, add courses semester-wise, validate prerequisites/credits, and search semantic course content.
