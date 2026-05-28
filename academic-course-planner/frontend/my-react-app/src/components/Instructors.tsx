import { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Mail, Phone, BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Instructor, Department } from '../lib/supabase';
import { getApInstructorName } from '../lib/displayNames';
import Modal from './Modal';

export default function Instructors() {
  const [instructors, setInstructors] = useState<(Instructor & { course_count: number })[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Instructor | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', title: 'Lecturer', phone: '', department_id: '' });

  const TITLES = ['Lecturer', 'Associate Professor', 'Professor', 'Adjunct Professor', 'Visiting Professor'];

  const fetchInstructors = async () => {
    const { data } = await supabase.from('instructors').select('*, departments(name, code, color)').order('full_name');
    const withCounts = await Promise.all((data || []).map(async (inst) => {
      const { count } = await supabase.from('courses').select('*', { count: 'exact', head: true }).eq('instructor_id', inst.id);
      return { ...inst, course_count: count || 0 };
    }));
    setInstructors(withCounts as (Instructor & { course_count: number })[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchInstructors();
    supabase.from('departments').select('*').then(({ data }) => setDepartments(data || []));
  }, []);

  const filtered = instructors.filter(i => {
    const q = search.toLowerCase();
    const instructorName = getApInstructorName(i).toLowerCase();
    return instructorName.includes(q) || i.email.toLowerCase().includes(q) || i.title.toLowerCase().includes(q);
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ full_name: '', email: '', title: 'Lecturer', phone: '', department_id: '' });
    setShowModal(true);
  };

  const openEdit = (inst: Instructor) => {
    setEditing(inst);
    setForm({ full_name: inst.full_name, email: inst.email, title: inst.title, phone: inst.phone, department_id: inst.department_id || '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = { ...form, department_id: form.department_id || null };
    if (editing) {
      await supabase.from('instructors').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('instructors').insert(payload);
    }
    await fetchInstructors();
    setShowModal(false);
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this instructor?')) return;
    await supabase.from('instructors').delete().eq('id', id);
    await fetchInstructors();
  };

  const titleColor = (title: string) => {
    if (title === 'Professor') return 'bg-amber-100 text-amber-700';
    if (title === 'Associate Professor') return 'bg-sky-100 text-sky-700';
    return 'bg-slate-100 text-slate-600';
  };

  const initials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Instructors</h2>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} instructors</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Instructor
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input type="text" placeholder="Search instructors..." value={search} onChange={e => setSearch(e.target.value)} className="input-field pl-9 w-full" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-52 bg-slate-200 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((instructor, i) => {
            const instructorName = getApInstructorName(instructor);
            const dept = instructor.departments;
            return (
              <div
                key={instructor.id}
                className="card bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 p-5 group"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow"
                    style={{ backgroundColor: dept?.color || '#64748b' }}
                  >
                    {initials(instructorName)}
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(instructor)} className="p-1.5 rounded-lg hover:bg-sky-50 text-sky-500 transition-colors">
                      <Edit2 size={13} />
                    </button>
                    <button onClick={() => handleDelete(instructor.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-800 text-sm">{instructorName}</h3>
                <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 font-medium ${titleColor(instructor.title)}`}>
                  {instructor.title}
                </span>

                {dept && (
                  <p className="text-xs text-slate-400 mt-2">{dept.name}</p>
                )}

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Mail size={11} className="text-slate-300" />
                    <span className="truncate">{instructor.email}</span>
                  </div>
                  {instructor.phone && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Phone size={11} className="text-slate-300" />
                      <span>{instructor.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <BookOpen size={11} className="text-slate-300" />
                    <span>{instructor.course_count} course{instructor.course_count !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Instructor' : 'Add Instructor'} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="form-label">Full Name</label>
              <input value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} className="input-field w-full" placeholder="Dr. Jane Smith" />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="input-field w-full" placeholder="instructor@university.edu" />
            </div>
            <div>
              <label className="form-label">Title</label>
              <select value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input-field w-full">
                {TITLES.map(t => <option key={t}>{t}</option>)}
              </select>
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
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Update' : 'Add'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
