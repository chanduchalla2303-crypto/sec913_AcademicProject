import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Courses from './components/Courses';
import Students from './components/Students';
import Enrollments from './components/Enrollments';
import Schedule from './components/Schedule';
import Departments from './components/Departments';
import Instructors from './components/Instructors';
import { Bell, Search, Menu, X, GraduationCap, LogOut } from 'lucide-react';

type Page = 'dashboard' | 'courses' | 'students' | 'enrollments' | 'schedule' | 'departments' | 'instructors';
type AuthMode = 'signin' | 'signup';

type AuthStudent = {
  id: number;
  name: string;
  email: string;
  password?: string;
  department?: string;
  currentSemester?: number;
};

type AuthSession = {
  message: string;
  token: string;
  student: AuthStudent;
};

const GATEWAY_URL = 'http://localhost:8005';
const SESSION_KEY = 'academicPlannerUpperSession';

const PAGE_LABELS: Record<Page, string> = {
  dashboard: 'Dashboard',
  courses: 'Courses',
  students: 'Students',
  enrollments: 'Enrollments',
  schedule: 'Schedule',
  departments: 'Departments',
  instructors: 'Instructors',
};

const loadSession = (): AuthSession | null => {
  localStorage.removeItem(SESSION_KEY);
  return null;
};

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(loadSession);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: 'mahi@student.com',
    password: 'student123',
    department: 'CSE',
    currentSemester: '1',
  });
  const [page, setPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const updateAuthForm = (field: keyof typeof authForm, value: string) => {
    setAuthForm((current) => ({ ...current, [field]: value }));
  };

  const submitAuth = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    setAuthSuccess('');

    const payload = authMode === 'signin'
      ? { email: authForm.email, password: authForm.password }
      : {
          name: authForm.name,
          email: authForm.email,
          password: authForm.password,
          department: authForm.department,
          currentSemester: Number(authForm.currentSemester),
        };

    try {
      const response = await fetch(`${GATEWAY_URL}/${authMode === 'signin' ? 'login' : 'signup'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Authentication failed');
      }

      if (authMode === 'signup') {
        setAuthSuccess(data.message || 'Your username and password were successfully saved');
        setAuthMode('signin');
        return;
      }

      localStorage.setItem(SESSION_KEY, JSON.stringify(data));
      setSession(data);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setPage('dashboard');
    setSidebarOpen(false);
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />;
      case 'courses': return <Courses />;
      case 'students': return <Students />;
      case 'enrollments': return <Enrollments />;
      case 'schedule': return <Schedule />;
      case 'departments': return <Departments />;
      case 'instructors': return <Instructors />;
    }
  };

  if (!session) {
    return (
      <main className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <section className="w-full max-w-5xl grid lg:grid-cols-[1fr_380px] gap-8 items-end">
          <div className="text-white pb-2">
            <div className="inline-flex items-center gap-2 text-sky-300 text-xs font-bold uppercase mb-5">
              <GraduationCap size={18} />
              Academic Course Planning System
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-4">
              Plan courses with one connected student account.
            </h1>
            <p className="text-slate-300 max-w-2xl leading-7">
              Sign in with an existing PostgreSQL student record, or sign up to create a new student through Spring Boot.
            </p>
            <div className="mt-6 grid gap-2 text-sm text-slate-200">
              <p className="rounded-lg border border-sky-400/30 bg-sky-400/10 px-3 py-2">
                Upper React app connected through FastAPI 8005 and Spring Boot 8001.
              </p>
              <p className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-2">
                PostgreSQL data is managed from pgAdmin 4 through the Spring Boot backend.
              </p>
            </div>
          </div>

          <form onSubmit={submitAuth} className="bg-white rounded-lg shadow-2xl p-6">
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg mb-6">
              <button
                type="button"
                onClick={() => { setAuthMode('signin'); setAuthError(''); setAuthSuccess(''); }}
                className={`py-2 rounded-md text-sm font-bold transition-colors ${authMode === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); setAuthError(''); setAuthSuccess(''); }}
                className={`py-2 rounded-md text-sm font-bold transition-colors ${authMode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Sign Up
              </button>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900 mb-1">
              {authMode === 'signin' ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="text-sm text-slate-500 mb-5">
              {authMode === 'signin' ? 'Use your student email and password.' : 'Your account will be saved in PostgreSQL through Spring Boot.'}
            </p>

            {authMode === 'signup' && (
              <label className="block mb-4">
                <span className="form-label">Full Name</span>
                <input
                  className="input-field w-full"
                  value={authForm.name}
                  onChange={(event) => updateAuthForm('name', event.target.value)}
                  placeholder="Your name"
                  required
                />
              </label>
            )}

            <label className="block mb-4">
              <span className="form-label">Username / Email</span>
              <input
                type="email"
                className="input-field w-full"
                value={authForm.email}
                onChange={(event) => updateAuthForm('email', event.target.value)}
                placeholder="mahi@student.com"
                required
              />
            </label>

            <label className="block mb-4">
              <span className="form-label">Password</span>
              <input
                type="password"
                className="input-field w-full"
                value={authForm.password}
                onChange={(event) => updateAuthForm('password', event.target.value)}
                placeholder="student123"
                required
              />
            </label>

            {authMode === 'signup' && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                <label className="block">
                  <span className="form-label">Department</span>
                  <input
                    className="input-field w-full"
                    value={authForm.department}
                    onChange={(event) => updateAuthForm('department', event.target.value)}
                    placeholder="CSE"
                    required
                  />
                </label>
                <label className="block">
                  <span className="form-label">Semester</span>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    className="input-field w-full"
                    value={authForm.currentSemester}
                    onChange={(event) => updateAuthForm('currentSemester', event.target.value)}
                    required
                  />
                </label>
              </div>
            )}

            {authError && (
              <p className="bg-rose-50 text-rose-700 border border-rose-100 rounded-lg px-3 py-2 text-sm mb-4">
                {authError}
              </p>
            )}

            {authSuccess && (
              <p className="bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-lg px-3 py-2 text-sm mb-4">
                {authSuccess}. Now sign in with the same email and password.
              </p>
            )}

            <button type="submit" disabled={authLoading} className="btn-primary w-full">
              {authLoading ? 'Please wait...' : authMode === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed lg:sticky top-0 left-0 h-screen z-40 lg:z-auto transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <Sidebar
          currentPage={page}
          onNavigate={(p) => { setPage(p); setSidebarOpen(false); }}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-3 flex items-center gap-4">
          <button
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          <div>
            <h1 className="text-sm font-bold text-slate-800 leading-none">{PAGE_LABELS[page]}</h1>
            <p className="text-xs text-slate-400 mt-0.5">{session.student.name} | {session.student.email}</p>
          </div>

          <div className="flex-1" />

          <div className="relative hidden sm:block">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Quick search..."
              className="bg-slate-100 text-sm text-slate-700 pl-8 pr-4 py-1.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-200 focus:bg-white transition-all w-48 focus:w-64"
            />
          </div>

          <button className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors">
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
          </button>

          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
            {session.student.name.slice(0, 2).toUpperCase()}
          </div>

          <button
            onClick={logout}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
            title="Logout"
          >
            <LogOut size={17} />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
