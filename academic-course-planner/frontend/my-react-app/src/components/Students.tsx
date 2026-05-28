import { useEffect, useState } from 'react';
import { Plus, Search, GraduationCap, ChevronDown, Trash2, Edit2, TrendingUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Student, Department } from '../lib/supabase';
import { getApStudentName } from '../lib/displayNames';
import Modal from './Modal';

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDept, setFilterDept] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: '', email: '', student_id: '', phone: '',
    department_id: '', enrollment_year: 2024, gpa: 0, status: 'active' as Student['status'],
  });

  const fetchStudents = async () => {
    const { data } = await supabase
      .from('students')
      .select('*, departments(name, code, color)')
      .order('full_name');
    setStudents(data as Student[] || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
    supabase.from('departments').select('*').then(({ data }) => setDepartments(data || []));
  }, []);

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const studentName = getApStudentName(s).toLowerCase();
    const matchSearch = studentName.includes(q) || s.email.toLowerCase().includes(q) || s.student_id.toLowerCase().includes(q);
    const matchStatus = filterStatus === 'all' || s.status === filterStatus;
    const matchDept = filterDept === 'all' || s.department_id === filterDept;
    return matchSearch && matchStatus && matchDept;
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ full_name: '', email: '', student_id: '', phone: '', department_id: '', enrollment_year: 2024, gpa: 0, status: 'active' });
    setShowModal(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({ full_name: s.full_name, email: s.email, student_id: s.student_id, phone: s.phone, department_id: s.department_id || '', enrollment_year: s.enrollment_year, gpa: s.gpa, status: s.status });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = { ...form, department_id: form.department_id || null };
    if (editing) {
      await supabase.from('students').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('students').insert(payload);
    }
    await fetchStudents();
    setShowModal(false);
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this student?')) return;
    await supabase.from('students').delete().eq('id', id);
    await fetchStudents();
  };

  const gpaBar = (gpa: number) => {
    const pct = (gpa / 4.0) * 100;
    const color = gpa >= 3.7 ? '#10B981' : gpa >= 3.0 ? '#3B82F6' : gpa >= 2.5 ? '#F59E0B' : '#EF4444';
    return { pct, color };
  };

  const statusBadge = (s: string) => {
    if (s === 'active') return 'bg-emerald-100 text-emerald-700';
    if (s === 'graduated') return 'bg-sky-100 text-sky-700';
    return 'bg-red-100 text-red-700';
  };

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const avatarGradient = (name: string) => {
    const gradients = [
      'from-sky-400 to-blue-500', 'from-emerald-400 to-teal-500', 'from-amber-400 to-orange-500',
      'from-rose-400 to-pink-500', 'from-violet-400 to-purple-500', 'from-cyan-400 to-sky-500',
    ];
    const idx = name.charCodeAt(0) % gradients.length;
    return gradients[idx];
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Students</h2>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} students found</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Student
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9 w-full" />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input-field pr-8 appearance-none">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="graduated">Graduated</option>
            <option value="suspended">Suspended</option>
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
        <div className="relative">
          <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="input-field pr-8 appearance-none">
            <option value="all">All Departments</option>
            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-slate-200 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((student, i) => {
            const studentName = getApStudentName(student);
            const dept = student.departments;
            const { pct, color } = gpaBar(student.gpa);
            return (
              <div
                key={student.id}
                className="student-card card bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 p-5 group"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${avatarGradient(studentName)} flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow`}>
                    {initials(studentName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800 text-sm truncate">{studentName}</h3>
                    <p className="text-xs text-slate-400 truncate">{student.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-mono text-slate-500">{student.student_id}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${statusBadge(student.status)}`}>{student.status}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(student)} className="p-1.5 rounded-lg hover:bg-sky-50 text-sky-500 transition-colors">
                      <Edit2 size={12} />
                    </button>
                    <button onClick={() => handleDelete(student.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {dept && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <div className="w-4 h-4 rounded flex items-center justify-center text-white text-xs" style={{ backgroundColor: dept.color }}>
                      <GraduationCap size={9} />
                    </div>
                    <span className="text-xs text-slate-500">{dept.name}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-slate-50 rounded-lg p-2">
                    <p className="text-xs text-slate-400">Enroll Year</p>
                    <p className="text-sm font-bold text-slate-700">{student.enrollment_year}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2">
                    <p className="text-xs text-slate-400">GPA</p>
                    <p className="text-sm font-bold" style={{ color }}>{student.gpa.toFixed(2)}</p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center gap-1"><TrendingUp size={10} /> GPA Progress</span>
                    <span>{pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Student' : 'Add Student'} onClose={() => setShowModal(false)} size="lg">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="form-label">Full Name</label>
              <input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} className="input-field w-full" placeholder="John Doe" />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="input-field w-full" placeholder="student@edu.com" />
            </div>
            <div>
              <label className="form-label">Student ID</label>
              <input value={form.student_id} onChange={e => setForm(f => ({ ...f, student_id: e.target.value }))} className="input-field w-full" placeholder="STU2025001" />
            </div>
            <div>
              <label className="form-label">Phone</label>
              <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input-field w-full" placeholder="+1 555 0000" />
            </div>
            <div>
              <label className="form-label">Department</label>
              <select value={form.department_id} onChange={e => setForm(f => ({ ...f, department_id: e.target.value }))} className="input-field w-full">
                <option value="">Select department</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Enrollment Year</label>
              <input type="number" value={form.enrollment_year} onChange={e => setForm(f => ({ ...f, enrollment_year: +e.target.value }))} className="input-field w-full" />
            </div>
            <div>
              <label className="form-label">GPA (0.00 – 4.00)</label>
              <input type="number" step="0.01" min="0" max="4" value={form.gpa} onChange={e => setForm(f => ({ ...f, gpa: +e.target.value }))} className="input-field w-full" />
            </div>
            <div>
              <label className="form-label">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Student['status'] }))} className="input-field w-full">
                <option value="active">Active</option>
                <option value="graduated">Graduated</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
