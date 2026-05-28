import { BookOpen, Users, GraduationCap, Calendar, LayoutDashboard, Building2, UserCheck, ChevronRight } from 'lucide-react';

type Page = 'dashboard' | 'courses' | 'students' | 'enrollments' | 'schedule' | 'departments' | 'instructors';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const navItems = [
  { id: 'dashboard' as Page, label: 'Dashboard', icon: LayoutDashboard, color: 'text-sky-400' },
  { id: 'departments' as Page, label: 'Departments', icon: Building2, color: 'text-emerald-400' },
  { id: 'instructors' as Page, label: 'Instructors', icon: UserCheck, color: 'text-amber-400' },
  { id: 'courses' as Page, label: 'Courses', icon: BookOpen, color: 'text-rose-400' },
  { id: 'students' as Page, label: 'Students', icon: GraduationCap, color: 'text-violet-400' },
  { id: 'enrollments' as Page, label: 'Enrollments', icon: Users, color: 'text-cyan-400' },
  { id: 'schedule' as Page, label: 'Schedule', icon: Calendar, color: 'text-orange-400' },
];

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="sidebar w-64 min-h-screen flex flex-col py-6 px-4">
      {/* Logo */}
      <div className="flex items-center gap-3 px-3 mb-10">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg shadow-sky-500/30">
          <GraduationCap size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-white font-bold text-sm leading-tight">Academic</h1>
          <p className="text-blue-300 text-xs">Course Planner</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item, i) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{ animationDelay: `${i * 60}ms` }}
              className={`nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 group ${
                isActive
                  ? 'bg-white/10 text-white shadow-sm border border-white/10'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={18} className={isActive ? item.color : 'group-hover:text-white transition-colors'} />
              <span className="flex-1 text-left">{item.label}</span>
              {isActive && <ChevronRight size={14} className={`${item.color} opacity-70`} />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="mt-6 px-3 py-4 rounded-xl bg-gradient-to-br from-sky-900/40 to-blue-900/40 border border-sky-700/30">
        <p className="text-sky-300 text-xs font-semibold mb-1">Academic Year</p>
        <p className="text-white text-sm font-bold">2025 – 2026</p>
        <div className="mt-2 h-1.5 bg-sky-900/50 rounded-full overflow-hidden">
          <div className="h-full w-2/5 bg-gradient-to-r from-sky-400 to-blue-400 rounded-full animate-pulse-bar" />
        </div>
        <p className="text-slate-400 text-xs mt-1">Fall Semester Active</p>
      </div>
    </aside>
  );
}
