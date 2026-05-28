import { useEffect, useState } from 'react';
import { Plus, Calendar, Clock, MapPin, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Schedule, Course } from '../lib/supabase';
import Modal from './Modal';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Schedule() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [form, setForm] = useState({
    course_id: '', day_of_week: 'Monday', start_time: '09:00', end_time: '10:30', room: '', building: '',
  });

  const fetchSchedules = async () => {
    const { data } = await supabase
      .from('schedules')
      .select('*, courses(code, title, credits, departments(name, color, code))')
      .order('day_of_week');
    setSchedules(data as Schedule[] || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchSchedules();
    supabase.from('courses').select('*, departments(color, code)').order('code').then(({ data }) => setCourses(data as Course[] || []));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await supabase.from('schedules').insert({ ...form });
    await fetchSchedules();
    setShowModal(false);
    setSaving(false);
    setForm({ course_id: '', day_of_week: 'Monday', start_time: '09:00', end_time: '10:30', room: '', building: '' });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this schedule slot?')) return;
    await supabase.from('schedules').delete().eq('id', id);
    await fetchSchedules();
  };

  const getScheduleForDayHour = (day: string, hour: string) => {
    return schedules.filter(s => {
      if (s.day_of_week !== day) return false;
      const [sh] = s.start_time.split(':').map(Number);
      const [hh] = hour.split(':').map(Number);
      return sh === hh;
    });
  };

  const timeToMinutes = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  const duration = (start: string, end: string) => {
    const diff = timeToMinutes(end) - timeToMinutes(start);
    const h = Math.floor(diff / 60);
    const m = diff % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Schedule</h2>
          <p className="text-slate-500 text-sm mt-0.5">{schedules.length} slots this semester</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-xl border border-slate-200 overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === 'grid' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${viewMode === 'list' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              List
            </button>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Add Slot
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-96 bg-slate-200 rounded-2xl animate-pulse" />
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="w-20 text-left text-xs font-semibold text-slate-400 px-4 py-3">TIME</th>
                  {DAYS.map((day, i) => (
                    <th key={day} className="text-center text-xs font-semibold text-slate-600 px-2 py-3 min-w-[120px]">
                      <span className="hidden md:inline">{day}</span>
                      <span className="md:hidden">{DAY_SHORT[i]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {HOURS.map((hour) => (
                  <tr key={hour} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors">
                    <td className="px-4 py-2 text-xs text-slate-400 font-mono">{hour}</td>
                    {DAYS.map(day => {
                      const slots = getScheduleForDayHour(day, hour);
                      return (
                        <td key={day} className="px-1 py-1 align-top">
                          {slots.map(slot => {
                            const course = slot.courses;
                            const dept = course?.departments;
                            return (
                              <div
                                key={slot.id}
                                className="rounded-lg p-1.5 mb-1 group relative text-white text-xs transition-all duration-200 hover:scale-105 cursor-default"
                                style={{ backgroundColor: dept?.color || '#3B82F6' }}
                              >
                                <p className="font-bold truncate">{course?.code || '?'}</p>
                                <p className="opacity-80 text-xs truncate">{course?.title || ''}</p>
                                <p className="opacity-70 text-xs">{slot.room}</p>
                                <button
                                  onClick={() => handleDelete(slot.id)}
                                  className="absolute top-1 right-1 w-4 h-4 rounded flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 size={9} />
                                </button>
                              </div>
                            );
                          })}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* List View */
        <div className="space-y-3">
          {DAYS.map(day => {
            const daySlots = schedules.filter(s => s.day_of_week === day);
            if (daySlots.length === 0) return null;
            return (
              <div key={day} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                  <Calendar size={14} className="text-sky-500" />
                  <h3 className="font-semibold text-slate-700 text-sm">{day}</h3>
                  <span className="ml-auto text-xs text-slate-400">{daySlots.length} class{daySlots.length > 1 ? 'es' : ''}</span>
                </div>
                <div className="divide-y divide-slate-50">
                  {daySlots.sort((a, b) => a.start_time.localeCompare(b.start_time)).map((slot, i) => {
                    const course = slot.courses;
                    const dept = course?.departments;
                    return (
                      <div key={slot.id} className="flex items-center gap-4 px-5 py-3 hover:bg-slate-50/50 transition-colors group animate-row-in" style={{ animationDelay: `${i * 40}ms` }}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ backgroundColor: dept?.color || '#64748b' }}>
                          {dept?.code || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800">{course?.title || '—'}</p>
                          <p className="text-xs text-slate-400">{course?.code || ''}</p>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock size={12} />
                          {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
                          <span className="text-slate-300 mx-1">·</span>
                          {duration(slot.start_time, slot.end_time)}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={12} />
                          {slot.room ? `${slot.room}, ` : ''}{slot.building}
                        </div>
                        <button onClick={() => handleDelete(slot.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-400 opacity-0 group-hover:opacity-100 transition-all">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Add Schedule Slot" onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="form-label">Course</label>
              <select value={form.course_id} onChange={e => setForm(f => ({ ...f, course_id: e.target.value }))} className="input-field w-full">
                <option value="">Select course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.code} – {c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Day</label>
              <select value={form.day_of_week} onChange={e => setForm(f => ({ ...f, day_of_week: e.target.value }))} className="input-field w-full">
                {DAYS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Start Time</label>
                <input type="time" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))} className="input-field w-full" />
              </div>
              <div>
                <label className="form-label">End Time</label>
                <input type="time" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))} className="input-field w-full" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="form-label">Room</label>
                <input value={form.room} onChange={e => setForm(f => ({ ...f, room: e.target.value }))} className="input-field w-full" placeholder="CS-101" />
              </div>
              <div>
                <label className="form-label">Building</label>
                <input value={form.building} onChange={e => setForm(f => ({ ...f, building: e.target.value }))} className="input-field w-full" placeholder="Science Hall" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving || !form.course_id} className="btn-primary disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Slot'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
