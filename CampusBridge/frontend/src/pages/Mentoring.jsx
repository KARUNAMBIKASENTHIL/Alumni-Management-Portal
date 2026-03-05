import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineAcademicCap, HiOutlineVideoCamera, HiOutlineMicrophone, HiOutlineClock, HiOutlineCalendar, HiOutlineXCircle, HiOutlineCheckCircle } from 'react-icons/hi2';

const STATUS_COLORS = {
    pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    accepted: 'text-green-400 bg-green-400/10 border-green-400/20',
    rejected: 'text-red-400 bg-red-400/10 border-red-400/20',
    completed: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
};

const Mentoring = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('all');

    const isMentor = ['Senior', 'Alumni'].includes(user?.role);

    const fetchRequests = async () => {
        try {
            const { data } = await API.get('/mentoring');
            setRequests(data);
        } catch {
            toast.error('Failed to load mentoring sessions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchRequests(); }, []);

    const handleAccept = async (reqId) => {
        const date = prompt('Enter session date (YYYY-MM-DD):');
        if (!date) return;
        const time = prompt('Enter session time (e.g. 5:00 PM):');
        if (!time) return;
        try {
            await API.put(`/mentoring/${reqId}/accept`, { scheduledDate: date, scheduledTime: time });
            toast.success('Session scheduled! Meeting link generated.');
            fetchRequests();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    };

    const handleReject = async (reqId) => {
        const reason = prompt('Enter reason for declining:');
        if (!reason) return;
        try {
            await API.put(`/mentoring/${reqId}/reject`, { reason });
            toast.success('Session declined.');
            fetchRequests();
        } catch (err) { toast.error('Failed to decline'); }
    };

    const handleComplete = async (reqId) => {
        if (!window.confirm('Mark this session as completed?')) return;
        try {
            await API.put(`/mentoring/${reqId}/complete`);
            toast.success('Session marked as completed.');
            fetchRequests();
        } catch (err) { toast.error('Failed to complete session'); }
    };

    const filtered = requests.filter(r => {
        if (tab === 'all') return true;
        if (tab === 'pending') return r.status === 'pending';
        if (tab === 'accepted') return r.status === 'accepted';
        if (tab === 'rejected') return r.status === 'rejected';
        if (tab === 'completed') return r.status === 'completed';
        if (tab === 'as_mentor') return r.mentorId?._id === user?._id;
        if (tab === 'as_student') return r.studentId?._id === user?._id;
        return true;
    });

    if (loading) return <div className="text-center py-20 text-gray-500">Loading sessions...</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <HiOutlineAcademicCap className="w-7 h-7 text-primary-light" />
                <div>
                    <h1 className="text-2xl font-bold text-white">Mentoring Sessions</h1>
                    <p className="text-gray-400 text-sm">Manage all your mentoring requests and scheduled sessions.</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 flex-wrap">
                {['all', 'pending', 'accepted', 'completed', 'rejected', ...(isMentor ? ['as_mentor'] : []), 'as_student'].map(t => (
                    <button key={t} onClick={() => setTab(t)}
                        className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all capitalize ${tab === t ? 'bg-primary text-white' : 'bg-dark-card text-gray-400 border border-dark-border hover:border-primary/40'}`}>
                        {t.replace('_', ' ')}
                    </button>
                ))}
            </div>

            {/* Empty state */}
            {filtered.length === 0 && (
                <div className="card text-center py-16">
                    <HiOutlineAcademicCap className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400 font-medium">No sessions found</p>
                    <p className="text-gray-600 text-sm mt-1">
                        {isMentor
                            ? 'Sessions requested by students will appear here.'
                            : 'Go to a Senior or Alumni\'s profile and click "Request Mentoring" to get started.'}
                    </p>
                </div>
            )}

            {/* Session cards */}
            <div className="space-y-4">
                {filtered.map(r => {
                    const isMyRequest = r.mentorId?._id === user?._id;
                    const other = isMyRequest ? r.studentId : r.mentorId;
                    return (
                        <div key={r._id} className="card space-y-4">
                            {/* Header */}
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <img
                                        src={other?.profilePhoto ? `/${other.profilePhoto}` : `https://ui-avatars.com/api/?name=${encodeURIComponent(other?.name || 'U')}&background=6366f1&color=fff`}
                                        className="w-11 h-11 rounded-full object-cover"
                                        alt=""
                                    />
                                    <div>
                                        <p className="text-white font-semibold">{other?.name}</p>
                                        <p className="text-xs text-gray-400">{other?.role} · {isMyRequest ? 'Requested by them' : 'Your request'}</p>
                                    </div>
                                </div>
                                <span className={`text-xs font-semibold px-3 py-1 rounded-full border capitalize ${STATUS_COLORS[r.status]}`}>
                                    {r.status}
                                </span>
                            </div>

                            {/* Topic & message */}
                            <div className="bg-dark rounded-xl p-4 space-y-1">
                                <p className="text-sm font-semibold text-primary-light">Topic: {r.topic}</p>
                                <p className="text-sm text-gray-300">{r.message}</p>
                            </div>

                            {/* Accepted details */}
                            {r.status === 'accepted' && (() => {
                                // Extract room name from meetLink (last segment of https://meet.jit.si/roomName)
                                const roomName = r.meetLink?.split('/').pop();
                                return (
                                    <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-4 space-y-3">
                                        <div className="flex gap-6 text-sm text-gray-300">
                                            <span className="flex items-center gap-2"><HiOutlineCalendar className="w-4 h-4 text-green-400" />{r.scheduledDate ? new Date(r.scheduledDate).toLocaleDateString() : '—'}</span>
                                            <span className="flex items-center gap-2"><HiOutlineClock className="w-4 h-4 text-green-400" />{r.scheduledTime || '—'}</span>
                                        </div>
                                        <div className="flex gap-3">
                                            <a
                                                href={`/call/${roomName}`}
                                                className="btn-primary text-sm flex items-center gap-2"
                                                style={{ background: '#16a34a' }}>
                                                <HiOutlineVideoCamera className="w-4 h-4" /> Join Video Call
                                            </a>
                                            <a
                                                href={`/call/${roomName}?audioOnly=true`}
                                                className="btn-secondary text-sm flex items-center gap-2">
                                                <HiOutlineMicrophone className="w-4 h-4" /> Audio Only
                                            </a>
                                            {isMentor && r.mentorId?._id === user?._id && (
                                                <button
                                                    onClick={() => handleComplete(r._id)}
                                                    className="btn-secondary text-sm flex items-center gap-2 border-primary border text-primary-light hover:bg-primary hover:text-white transition-all ml-auto">
                                                    <HiOutlineCheckCircle className="w-4 h-4" /> Mark as Completed
                                                </button>
                                            )}
                                        </div>
                                        <p className="text-xs text-green-400/60">🔒 Private room — only you and the other person can join.</p>
                                    </div>
                                );
                            })()}

                            {/* Rejected reason */}
                            {r.status === 'rejected' && r.rejectionReason && (
                                <div className="bg-red-500/5 border border-red-500/20 rounded-xl px-4 py-3 flex items-start gap-2">
                                    <HiOutlineXCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                                    <p className="text-sm text-red-300">Reason: {r.rejectionReason}</p>
                                </div>
                            )}

                            {/* Completed state */}
                            {r.status === 'completed' && (
                                <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl px-4 py-3 flex items-start gap-2">
                                    <HiOutlineCheckCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm text-blue-300 font-medium">Session Completed</p>
                                        <p className="text-xs text-blue-300/70">This mentoring session has successfully concluded.</p>
                                    </div>
                                </div>
                            )}

                            {/* Mentor actions for pending */}
                            {r.status === 'pending' && r.mentorId?._id === user?._id && (
                                <div className="flex gap-3 pt-1">
                                    <button onClick={() => handleAccept(r._id)}
                                        className="btn-primary text-sm flex items-center gap-2"
                                        style={{ background: '#16a34a' }}>
                                        <HiOutlineCheckCircle className="w-4 h-4" /> Accept & Schedule
                                    </button>
                                    <button onClick={() => handleReject(r._id)}
                                        className="btn-secondary text-sm flex items-center gap-2 border-red-500/50 text-red-400 hover:bg-red-500/10">
                                        <HiOutlineXCircle className="w-4 h-4" /> Decline
                                    </button>
                                </div>
                            )}

                            {r.status === 'pending' && r.studentId?._id === user?._id && (
                                <p className="text-xs text-yellow-400/80 flex items-center gap-1"><HiOutlineClock className="w-4 h-4" /> Waiting for mentor to respond...</p>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Mentoring;
