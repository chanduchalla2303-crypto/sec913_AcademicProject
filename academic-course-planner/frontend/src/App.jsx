import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const BACKEND_URL = "http://localhost:8001/api";
const GATEWAY_URL = "http://localhost:8005";

const savedSession = () => {
  try {
    return JSON.parse(localStorage.getItem("academicPlannerSession"));
  } catch {
    return null;
  }
};

export default function App() {
  useEffect(() => {
    if (window.location.port !== "5180") {
      window.location.replace("http://127.0.0.1:5180");
    }
  }, []);

  const [session, setSession] = useState(savedSession);
  const [authMode, setAuthMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("mahi@student.com");
  const [password, setPassword] = useState("student123");
  const [department, setDepartment] = useState("CSE");
  const [currentSemester, setCurrentSemester] = useState(1);
  const [loginLoading, setLoginLoading] = useState(false);
  const [courses, setCourses] = useState([]);
  const [query, setQuery] = useState("");
  const [semester, setSemester] = useState(1);
  const [summary, setSummary] = useState(null);
  const [message, setMessage] = useState("");

  const student = session?.student;
  const validationMessages = summary?.validation?.messages || [];
  const semesterGroups = useMemo(() => summary?.bySemester || {}, [summary]);

  const getCourses = async () => {
    const response = await axios.get(`${BACKEND_URL}/courses`);
    setCourses(response.data);
  };

  const getSummary = async (studentId = student?.id) => {
    if (!studentId) return;
    const response = await axios.get(`${BACKEND_URL}/plan/${studentId}/summary`);
    setSummary(response.data);
  };

  const loadPlanner = async (studentId = student?.id) => {
    try {
      await Promise.all([getCourses(), getSummary(studentId)]);
      setMessage("");
    } catch {
      setMessage("Could not load planner data. Start the Spring Boot backend on port 8001.");
    }
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    setLoginLoading(true);
    setMessage("");

    const endpoint = authMode === "signin" ? "login" : "signup";
    const payload = authMode === "signin"
      ? { email, password }
      : { name, email, password, department, currentSemester: Number(currentSemester) };

    try {
      const response = await axios.post(`${GATEWAY_URL}/${endpoint}`, payload);
      localStorage.setItem("academicPlannerSession", JSON.stringify(response.data));
      setSession(response.data);
      await loadPlanner(response.data.student.id);
    } catch (error) {
      setMessage(error.response?.data?.detail || "Authentication failed. Start FastAPI on port 8005 and Spring Boot on port 8001.");
    } finally {
      setLoginLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("academicPlannerSession");
    setSession(null);
    setSummary(null);
    setCourses([]);
    setQuery("");
    setMessage("");
  };

  const semanticSearch = async () => {
    try {
      if (query.trim() === "") {
        await getCourses();
        return;
      }

      const response = await axios.get(`${GATEWAY_URL}/semantic-search`, {
        params: { q: query },
      });
      setCourses(response.data.results);
      setMessage("");
    } catch {
      setMessage("Semantic search is unavailable. Start the FastAPI gateway on port 8005.");
    }
  };

  const addCourse = async (courseId) => {
    if (!courseId || !student?.id) return;

    try {
      await axios.post(`${BACKEND_URL}/plan/add`, {
        studentId: student.id,
        courseId,
        semester: Number(semester),
      });

      setMessage("Course added successfully.");
      await getSummary(student.id);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not add this course. It may already be in the plan.");
    }
  };

  useEffect(() => {
    if (student?.id) {
      loadPlanner(student.id);
    }
  }, [student?.id]);

  if (!session) {
    return (
      <main className="loginPage">
        <section className="loginPanel">
          <div>
            <p className="eyebrow">Academic Course Planner</p>
            <h1>{authMode === "signin" ? "Sign in to plan your semester" : "Create your student account"}</h1>
            <p className="loginCopy">
              {authMode === "signin"
                ? "Use the student account from your database to open courses, semantic search, and plan validation."
                : "Sign up creates a student record through Spring Boot and stores it in PostgreSQL."}
            </p>
          </div>

          <form className="loginForm" onSubmit={submitAuth}>
            <div className="authTabs">
              <button
                type="button"
                className={authMode === "signin" ? "active" : ""}
                onClick={() => {
                  setAuthMode("signin");
                  setMessage("");
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={authMode === "signup" ? "active" : ""}
                onClick={() => {
                  setAuthMode("signup");
                  setMessage("");
                }}
              >
                Sign Up
              </button>
            </div>

            {authMode === "signup" && (
              <label>
                Full Name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  required
                />
              </label>
            )}

            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="mahi@student.com"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="student123"
                required
              />
            </label>

            {authMode === "signup" && (
              <div className="formGrid">
                <label>
                  Department
                  <input
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    placeholder="CSE"
                    required
                  />
                </label>

                <label>
                  Semester
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={currentSemester}
                    onChange={(event) => setCurrentSemester(event.target.value)}
                    required
                  />
                </label>
              </div>
            )}

            {message && <p className="message">{message}</p>}

            <button type="submit" disabled={loginLoading}>
              {loginLoading ? "Please wait..." : authMode === "signin" ? "Sign In" : "Sign Up"}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <div className="container">
      <header className="appHeader">
        <div>
          <p className="eyebrow">Academic Course Planner</p>
          <h1>Welcome, {student.name}</h1>
          <p>{student.email} | {student.department} | Semester {student.currentSemester}</p>
        </div>
        <button className="secondaryBtn" onClick={logout}>Logout</button>
      </header>

      {message && <p className="message">{message}</p>}

      <div className="toolbar">
        <div className="searchBox">
          <input
            type="text"
            placeholder="Search courses like AI, database, web..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button onClick={semanticSearch}>Semantic Search</button>
        </div>

        <select value={semester} onChange={(event) => setSemester(event.target.value)}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <option key={sem} value={sem}>Semester {sem}</option>
          ))}
        </select>
      </div>

      <div className="layout">
        <section className="left">
          <h2>Available Courses</h2>

          {courses.map((course) => (
            <article className="card" key={course.id || course.code}>
              <div className="courseMeta">
                <span>{course.code}</span>
                {course.score && <span>{Math.round(course.score * 100)}% match</span>}
              </div>
              <h3>{course.title}</h3>
              <p>{course.description}</p>
              <p>Credits: {course.credits || "N/A"}</p>
              <button onClick={() => addCourse(course.id)} disabled={!course.id}>
                Add Course
              </button>
            </article>
          ))}
        </section>

        <aside className="right">
          <h2>Plan Summary</h2>

          {summary ? (
            <>
              <p>Total Courses: {summary.totalCourses}</p>
              <p>Total Credits: {summary.totalCredits}</p>

              <h3>Semester Wise</h3>
              {Object.entries(semesterGroups).map(([sem, list]) => (
                <div key={sem} className="semester">
                  <h4>Semester {sem}</h4>
                  {list.map((enrollment) => (
                    <p key={enrollment.id}>
                      {enrollment.course.code} - {enrollment.course.title}
                    </p>
                  ))}
                </div>
              ))}

              <h3>Validation</h3>
              <ul className={summary.validation?.valid ? "successList" : "error"}>
                {validationMessages.map((text, index) => (
                  <li key={index}>{text}</li>
                ))}
              </ul>
            </>
          ) : (
            <p>No plan loaded yet.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
