import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineCalendarDays, HiOutlineLink, HiOutlineUserGroup, HiOutlinePlusCircle } from 'react-icons/hi2';

const Sessions = () => {
    const { user } = useAuth();
    const [sessions, setSessions] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ topic: '', description: '', meetLink: '', date: '' });

    useEffect(() => {
        API.get('/sessions').then(res => setSessions(res.data)).catch(() => { });
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const { data } = await API.post('/sessions', form);
            setSessions([data, ...sessions]);
            setForm({ topic: '', description: '', meetLink: '', date: '' });
            setShowForm(false);
            toast.success('Session created!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed');
        }
    };

    const handleRegister = async (id) => {
        try {
            const { data } = await API.put(`/sessions/${id}/register`);
            setSessions(sessions.map(s => s._id === id ? data : s));
            toast.success('Registered!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed');
        }
    };

    const isPast = (d) => new Date(d) < new Date();

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-white">Mentoring Sessions</h1>
                {(user?.role === 'Alumni' || user?.role === 'Admin') && (
                    <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm flex items-center gap-2">
                        <HiOutlinePlusCircle className="w-4 h-4" /> Create Session
                    </button>
                )}
            </div>
            {showForm && (
                <form onSubmit={handleCreate} className="card space-y-4 animate-slide-up">
                    <h3 className="text-lg font-semibold text-white">New Session</h3>
                    <input value={form.topic} onChange={e => setForm({ ...form, topic: e.target.value })} className="input-field" placeholder="Topic" required />
                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field min-h-[80px] resize-none" placeholder="Description" required />
                    <div className="grid grid-cols-2 gap-4">
                        <input value={form.meetLink} onChange={e => setForm({ ...form, meetLink: e.target.value })} className="input-field" placeholder="Meet Link" required />
                        <input type="datetime-local" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="input-field" required />
                    </div>
                    <div className="flex gap-3">
                        <button type="submit" className="btn-primary">Create</button>
                        <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                    </div>
                </form>
            )}
            {sessions.length === 0 ? (
                <div className="card text-center py-12 text-gray-500">No sessions yet.</div>
            ) : sessions.map(s => (
                <div key={s._id} className={`card space-y-4 animate-slide-up ${isPast(s.date) ? 'opacity-60' : ''}`}>
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-lg font-semibold text-white">{s.topic}</h3>
                            <p className="text-sm text-gray-500">by {s.alumniId?.name || 'Alumni'}</p>
                        </div>
                        {isPast(s.date) ? <span className="badge-danger">Past</span> : <span className="badge-success">Upcoming</span>}
                    </div>
                    <p className="text-gray-400 text-sm">{s.description}</p>
                    <div className="flex items-center gap-6 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5"><HiOutlineCalendarDays className="w-4 h-4" />{new Date(s.date).toLocaleString()}</span>
                        <span className="flex items-center gap-1.5"><HiOutlineUserGroup className="w-4 h-4" />{s.registeredStudents?.length || 0} registered</span>
                    </div>
                    <div className="flex items-center gap-3 pt-2 border-t border-dark-border">
                        {!isPast(s.date) && s.meetLink && <a href={s.meetLink} target="_blank" rel="noreferrer" className="btn-secondary text-sm flex items-center gap-2"><HiOutlineLink className="w-4 h-4" /> Join</a>}
                        {!isPast(s.date) && user?.role !== 'Alumni' && !s.registeredStudents?.includes(user?._id) && <button onClick={() => handleRegister(s._id)} className="btn-primary text-sm">Register</button>}
                        {s.registeredStudents?.includes(user?._id) && <span className="badge-success">Registered ✓</span>}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Sessions;
