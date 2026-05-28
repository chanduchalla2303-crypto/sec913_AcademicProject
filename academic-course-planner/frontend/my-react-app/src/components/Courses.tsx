import { useEffect, useState } from 'react';
import { Plus, Search, Users, Star, ChevronDown, Trash2, Edit2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Course, Department, Instructor } from '../lib/supabase';
import Modal from './Modal';

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDept, setFilterDept] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    code: '', title: '', description: '', credits: 3,
    department_id: '', instructor_id: '', max_capacity: 30,
    status: 'active' as Course['status'], semester: 'Fall', year: 2025,
  });

  const fetchCourses = async () => {
    const { data } = await supabase
      .from('courses')
      .select('*, departments(name, code, color), instructors(full_name, title)')
      .order('created_at', { ascending: false });

    const withCounts = await Promise.all((data || []).map(async (course) => {
      const { count } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', course.id)
        .eq('status', 'enrolled');
      return { ...course, enrollment_count: count || 0 };
    }));
    setCourses(withCounts as Course[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchCourses();
    supabase.from('departments').select('*').then(({ data }) => setDepartments(data || []));
    supabase.from('instructors').select('*').then(({ data }) => setInstructors(data || []));
  }, []);

  const filtered = courses.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchDept = filterDept === 'all' || c.department_id === filterDept;
    return matchSearch && matchStatus && matchDept;
  });

  const openAdd = () => {
    setEditing(null);
    setForm({ code: '', title: '', description: '', credits: 3, department_id: '', instructor_id: '', max_capacity: 30, status: 'active', semester: 'Fall', year: 2025 });
    setShowModal(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setForm({
      code: course.code, title: course.title, description: course.description,
      credits: course.credits, department_id: course.department_id || '',
      instructor_id: course.instructor_id || '', max_capacity: course.max_capacity,
      status: course.status, semester: course.semester, year: course.year,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const payload = { ...form, department_id: form.department_id || null, instructor_id: form.instructor_id || null };
    if (editing) {
      await supabase.from('courses').update(payload).eq('id', editing.id);
    } else {
      await supabase.from('courses').insert(payload);
    }
    await fetchCourses();
    setShowModal(false);
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course? All enrollments will also be removed.')) return;
    await supabase.from('courses').delete().eq('id', id);
    await fetchCourses();
  };

  const statusBadge = (s: string) => {
    if (s === 'active') return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (s === 'upcoming') return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-500 border-slate-200';
  };

  const capacity = (enrolled: number, max: number) => Math.round((enrolled / max) * 100);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Courses</h2>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} courses found</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Course
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9 w-full"
          />
        </div>
        <div className="relative">
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="input-field pr-8 appearance-none">
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="upcoming">Upcoming</option>
            <option value="inactive">Inactive</option>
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-52 bg-slate-200 rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((course, i) => {
            const dept = course.departments;
            const inst = course.instructors;
            const cap = capacity(course.enrollment_count || 0, course.max_capacity);
            return (
              <div
                key={course.id}
                className="course-card card bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="h-1.5 w-full" style={{ backgroundColor: dept?.color || '#3B82F6' }} />
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-xs font-mono font-bold text-slate-400">{course.code}</span>
                      <h3 className="text-sm font-bold text-slate-800 mt-0.5 leading-tight">{course.title}</h3>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusBadge(course.status)}`}>
                      {course.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4 line-clamp-2">{course.description}</p>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="bg-slate-50 rounded-lg px-2.5 py-1.5">
                      <p className="text-xs text-slate-400">Credits</p>
                      <p className="text-sm font-bold text-slate-700">{course.credits}</p>
                    </div>
                    <div className="bg-slate-50 rounded-lg px-2.5 py-1.5">
                      <p className="text-xs text-slate-400">Semester</p>
                      <p className="text-sm font-bold text-slate-700">{course.semester} {course.year}</p>
                    </div>
                  </div>
                  {/* Capacity bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span className="flex items-center gap-1"><Users size={11} /> Enrolled</span>
                      <span>{course.enrollment_count}/{course.max_capacity}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${cap}%`,
                          backgroundColor: cap >= 90 ? '#EF4444' : cap >= 70 ? '#F59E0B' : '#10B981',
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center">
                        <Star size={9} className="text-slate-500" />
                      </div>
                      <span className="text-xs text-slate-500">{inst?.full_name || 'TBA'}</span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(course)} className="p-1.5 rounded-lg hover:bg-sky-50 text-sky-500 transition-colors">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => handleDelete(course.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title={editing ? 'Edit Course' : 'Add Course'} onClose={() => setShowModal(false)} size="lg">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Course Code</label>
              <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value }))} className="input-field w-full" placeholder="e.g. CS101" />
            </div>
            <div>
              <label className="form-label">Credits</label>
              <input type="number" value={form.credits} onChange={e => setForm(f => ({ ...f, credits: +e.target.value }))} className="input-field w-full" min={1} max={6} />
            </div>
            <div className="col-span-2">
              <label className="form-label">Title</label>
              <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="input-field w-full" placeholder="Course title" />
            </div>
            <div className="col-span-2">
              <label className="form-label">Description</label>
              <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="input-field w-full" rows={2} placeholder="Short description..." />
            </div>
            <div>
              <label className="form-label">Department</label>
              <select value={form.department_id} onChange={e => setForm(f => ({ ...f, department_id: e.target.value }))} className="input-field w-full">
                <option value="">Select department</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Instructor</label>
              <select value={form.instructor_id} onChange={e => setForm(f => ({ ...f, instructor_id: e.target.value }))} className="input-field w-full">
                <option value="">Select instructor</option>
                {instructors.map(i => <option key={i.id} value={i.id}>{i.full_name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Semester</label>
              <select value={form.semester} onChange={e => setForm(f => ({ ...f, semester: e.target.value }))} className="input-field w-full">
                {['Fall', 'Spring', 'Summer'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Year</label>
              <input type="number" value={form.year} onChange={e => setForm(f => ({ ...f, year: +e.target.value }))} className="input-field w-full" />
            </div>
            <div>
              <label className="form-label">Max Capacity</label>
              <input type="number" value={form.max_capacity} onChange={e => setForm(f => ({ ...f, max_capacity: +e.target.value }))} className="input-field w-full" />
            </div>
            <div>
              <label className="form-label">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Course['status'] }))} className="input-field w-full">
                <option value="active">Active</option>
                <option value="upcoming">Upcoming</option>
                <option value="inactive">Inactive</option>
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
