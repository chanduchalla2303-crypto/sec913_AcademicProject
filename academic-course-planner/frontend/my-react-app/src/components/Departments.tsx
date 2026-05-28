import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Department } from '../lib/supabase';
import Modal from './Modal';

const PRESET_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6', '#F97316', '#EC4899', '#14B8A6', '#6366F1'];

export default function Departments() {
  const [departments, setDepartments] = useState<(Department & { course_count: number; student_count: number })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', description: '', color: '#3B82F6' });

  const fetchDepts = async () => {
    const { data } = await supabase.from('departments').select('*').order('name');
    const withCounts = await Promise.all((data || []).map(async dept => {
      const [c, s] = await Promise.all([
        supabase.from('courses').select('*', { count: 'exact', head: true }).eq('department_id', dept.id),
        supabase.from('students').select('*', { count: 'exact', head: true }).eq('department_id', dept.id),
      ]);
      return { ...dept, course_count: c.count || 0, student_count: s.count || 0 };
    }));
    setDepartments(withCounts);
    setLoading(false);
  };

  useEffect(() => { fetchDepts(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', code: '', description: '', color: '#3B82F6' });
    setShowModal(true);
  };

  const openEdit = (d: Department) => {
    setEditing(d);
    setForm({ name: d.name, code: d.code, description: d.description, color: d.color });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    if (editing) {
      await supabase.from('departments').update(form).eq('id', editing.id);
    } else {
      await supabase.from('departments').insert(form);
    }
    await fetchDepts();
    setShowModal(false);
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this department?')) return;
    await supabase.from('departments').delete().eq('id', id);
    await fetchDepts();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Departments</h2>
          <p className="text-slate-500 text-sm mt-0.5">{departments.length} academic departments</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Department
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(5)].map((_, i) => <div key={i} className="h-44 bg-slate-200 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept, i) => (
            <div
              key={dept.id}
              className="card bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div className="h-2" style={{ backgroundColor: dept.color }} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow"
                      style={{ backgroundColor: dept.color }}
                    >
                      {dept.code}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 text-sm leading-tight">{dept.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{dept.code} Department</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(dept)} className="p-1.5 rounded-lg hover:bg-sky-50 text-sky-500 transition-colors">
                      <Edit2 size={13} />
                    </button>
                    <button onClick={() => handleDelete(dept.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mb-4">{dept.description || 'No description.'}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl p-3 text-center" style={{ backgroundColor: dept.color + '12', border: `1px solid ${dept.color}25` }}>
                    <p className="text-2xl font-bold" style={{ color: dept.color }}>{dept.course_count}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Courses</p>
                  </div>
                  <div className="rounded-xl p-3 text-center" style={{ backgroundColor: dept.color + '12', border: `1px solid ${dept.color}25` }}>
                    <p className="text-2xl font-bold" style={{ color: dept.color }}>{dept.student_count}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Students</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Department' : 'Add Department'} onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="form-label">Department Name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field w-full" placeholder="e.g. Computer Science" />
            </div>
            <div>
              <label className="form-label">Code</label>
              <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} className="input-field w-full" placeholder="e.g. CS" maxLength={8} />
            </div>
            <div>
              <label className="form-label">Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field w-full" rows={2} placeholder="Brief description..." />
            </div>
            <div>
              <label className="form-label">Color</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {PRESET_COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => setForm(f => ({ ...f, color: c }))}
                    className="w-8 h-8 rounded-lg transition-all duration-200 hover:scale-110"
                    style={{
                      backgroundColor: c,
                      outline: form.color === c ? `3px solid ${c}` : 'none',
                      outlineOffset: '2px',
                    }}
                  />
                ))}
              </div>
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
