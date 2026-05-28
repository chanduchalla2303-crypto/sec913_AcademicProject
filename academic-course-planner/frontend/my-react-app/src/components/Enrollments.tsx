import { useEffect, useState } from 'react';
import { Plus, Search, Users, ChevronDown, Trash2, CheckCircle, Clock, XCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Enrollment, Student, Course } from '../lib/supabase';
import { getApStudentName } from '../lib/displayNames';
import Modal from './Modal';

export default function Enrollments() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ student_id: '', course_id: '', grade: '', status: 'enrolled' as Enrollment['status'] });

  const fetchEnrollments = async () => {
    const { data } = await supabase
      .from('enrollments')
      .select('*, students(full_name, student_id, email), courses(code, title, credits, departments(color, code))')
      .order('enrolled_at', { ascending: false });
    setEnrollments(data as Enrollment[] || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchEnrollments();
    supabase.from('students').select('*').order('full_name').then(({ data }) => setStudents(data || []));
    supabase.from('courses').select('*, departments(color, code)').order('code').then(({ data }) => setCourses(data || []));
  }, []);

  const filtered = enrollments.filter(e => {
    const student = e.students;
    const course = e.courses;
    const studentName = getApStudentName(student).toLowerCase();
    const q = search.toLowerCase();
    const matchSearch = studentName.includes(q) || course?.title?.toLowerCase().includes(q) || course?.code?.toLowerCase().includes(q);
    const matchStatus = filterStatus === 'all' || e.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('enrollments').insert({
      student_id: form.student_id,
      course_id: form.course_id,
      grade: form.grade || null,
      status: form.status,
    });
    await fetchEnrollments();
    setShowModal(false);
    setSaving(false);
    setForm({ student_id: '', course_id: '', grade: '', status: 'enrolled' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this enrollment?')) return;
    await supabase.from('enrollments').delete().eq('id', id);
    await fetchEnrollments();
  };

  const handleGradeUpdate = async (id: string, grade: string) => {
    await supabase.from('enrollments').update({ grade: grade || null }).eq('id', id);
    setEnrollments(prev => prev.map(e => e.id === id ? { ...e, grade: grade || null } : e));
  };

  const handleStatusUpdate = async (id: string, status: Enrollment['status']) => {
    await supabase.from('enrollments').update({ status }).eq('id', id);
    await fetchEnrollments();
  };

  const statusIcon = (s: string) => {
    if (s === 'enrolled') return <Clock size={13} className="text-sky-500" />;
    if (s === 'completed') return <CheckCircle size={13} className="text-emerald-500" />;
    return <XCircle size={13} className="text-red-400" />;
  };

  const statusBadge = (s: string) => {
    if (s === 'enrolled') return 'bg-sky-100 text-sky-700 border-sky-200';
    if (s === 'completed') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    return 'bg-red-100 text-red-600 border-red-200';
  };

  const gradeColor = (g: string | null) => {
    if (!g) return 'text-slate-400';
    if (g.startsWith('A')) return 'text-emerald-600 font-bold';
    if (g.startsWith('B')) return 'text-sky-600 font-bold';
    if (g.startsWith('C')) return 'text-amber-600 font-bold';
    return 'text-red-500 font-bold';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Enrollments</h2>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} records</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Enroll Student
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Search by student or course..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9 w-full" />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input-field pr-8 appearance-none">
            <option value="all">All Status</option>
            <option value="enrolled">Enrolled</option>
            <option value="completed">Completed</option>
            <option value="dropped">Dropped</option>
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(8)].map((_, i) => <div key={i} className="h-16 bg-slate-200 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 uppercase tracking-wide">Student</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 uppercase tracking-wide">Course</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 uppercase tracking-wide">Date</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 uppercase tracking-wide">Grade</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3 uppercase tracking-wide">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((enrollment, i) => {
                const student = enrollment.students;
                const studentName = getApStudentName(student);
                const course = enrollment.courses;
                const dept = course?.departments;
                return (
                  <tr
                    key={enrollment.id}
                    className="hover:bg-slate-50/50 transition-colors duration-150 animate-row-in"
                    style={{ animationDelay: `${i * 30}ms` }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs font-bold text-slate-600">
                          {studentName[0] || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-700">{studentName || '—'}</p>
                          <p className="text-xs text-slate-400">{student?.student_id || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: dept?.color || '#64748b' }}>
                          {dept?.code?.[0] || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-700">{course?.title || '—'}</p>
                          <p className="text-xs text-slate-400">{course?.code || ''}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-slate-500">{new Date(enrollment.enrolled_at).toLocaleDateString()}</span>
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={enrollment.grade || ''}
                        onChange={e => handleGradeUpdate(enrollment.id, e.target.value)}
                        placeholder="—"
                        className={`w-14 text-center text-sm bg-transparent border-b border-slate-200 focus:border-sky-400 focus:outline-none py-0.5 transition-colors ${gradeColor(enrollment.grade)}`}
                        maxLength={3}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {statusIcon(enrollment.status)}
                        <select
                          value={enrollment.status}
                          onChange={e => handleStatusUpdate(enrollment.id, e.target.value as Enrollment['status'])}
                          className={`text-xs px-2 py-1 rounded-full border cursor-pointer bg-transparent focus:outline-none ${statusBadge(enrollment.status)}`}
                        >
                          <option value="enrolled">enrolled</option>
                          <option value="completed">completed</option>
                          <option value="dropped">dropped</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleDelete(enrollment.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-400 hover:text-rose-600 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <Users size={32} className="text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No enrollments found</p>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <Modal title="Enroll Student" onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="form-label">Student</label>
              <select value={form.student_id} onChange={e => setForm(f => ({ ...f, student_id: e.target.value }))} className="input-field w-full">
                <option value="">Select student</option>
                {students.map(s => <option key={s.id} value={s.id}>{getApStudentName(s)} ({s.student_id})</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Course</label>
              <select value={form.course_id} onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))} className="input-field w-full">
                <option value="">Select course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.code} – {c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Grade (optional)</label>
              <input value={form.grade} onChange={e => setForm(f => ({ ...f, grade: e.target.value }))} className="input-field w-full" placeholder="A, B+, etc." maxLength={3} />
            </div>
            <div>
              <label className="form-label">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Enrollment['status'] }))} className="input-field w-full">
                <option value="enrolled">Enrolled</option>
                <option value="completed">Completed</option>
                <option value="dropped">Dropped</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving || !form.student_id || !form.course_id} className="btn-primary disabled:opacity-50">
              {saving ? 'Enrolling...' : 'Enroll'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
