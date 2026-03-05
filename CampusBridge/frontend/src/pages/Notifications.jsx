import { useState, useEffect } from 'react';
import API from '../api/axios';
import { HiOutlineBell } from 'react-icons/hi2';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Notifications = () => {
    const { user } = useAuth();
    const [data, setData] = useState({ notifications: [], unreadCount: 0 });
    const [followRequests, setFollowRequests] = useState([]);
    const [mentoringRequests, setMentoringRequests] = useState([]);

    useEffect(() => {
        API.get('/notifications').then(res => setData(res.data)).catch(() => { });
        API.get('/users/profile').then(res => setFollowRequests(res.data.followRequests || [])).catch(() => { });
        if (['Senior', 'Alumni'].includes(user?.role)) {
            API.get('/mentoring').then(res => {
                setMentoringRequests(res.data.filter(r => r.status === 'pending' && r.mentorId._id === user._id));
            }).catch(() => { });
        }
    }, [user]);

    const markRead = async () => {
        await API.put('/notifications/read');
        setData({ ...data, unreadCount: 0, notifications: data.notifications.map(n => ({ ...n, isRead: true })) });
    };

    const handleAcceptFollow = async (id) => {
        try {
            await API.post(`/users/${id}/accept-follow`);
            setFollowRequests(followRequests.filter(f => f._id !== id));
            toast.success("Connection Accepted");
        } catch (err) { toast.error("Error accepting"); }
    };

    const handleRejectFollow = async (id) => {
        try {
            await API.post(`/users/${id}/reject-follow`);
            setFollowRequests(followRequests.filter(f => f._id !== id));
            toast.success("Connection Rejected");
        } catch (err) { toast.error("Error rejecting"); }
    };

    const handleAcceptMentoring = async (reqId) => {
        const date = prompt("Enter Date for Session (YYYY-MM-DD):");
        if (!date) return;
        const time = prompt("Enter Time for Session (HH:MM AM/PM):");
        if (!time) return;

        try {
            await API.put(`/mentoring/${reqId}/accept`, { scheduledDate: date, scheduledTime: time });
            setMentoringRequests(mentoringRequests.filter(m => m._id !== reqId));
            toast.success("Mentoring Session Scheduled! Link Generated.");
        } catch (err) { toast.error("Failed to schedule"); }
    };

    const handleRejectMentoring = async (reqId) => {
        const reason = prompt("Enter reason for declining:");
        if (!reason) return;
        try {
            await API.put(`/mentoring/${reqId}/reject`, { reason });
            setMentoringRequests(mentoringRequests.filter(m => m._id !== reqId));
            toast.success("Mentoring Request Declined.");
        } catch (err) { toast.error("Failed to decline"); }
    };

    const timeAgo = (d) => {
        const s = Math.floor((Date.now() - new Date(d)) / 1000);
        if (s < 60) return 'now';
        if (s < 3600) return `${Math.floor(s / 60)}m`;
        if (s < 86400) return `${Math.floor(s / 3600)}h`;
        return `${Math.floor(s / 86400)}d`;
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-white">Notifications & Requests</h1>
                {data.unreadCount > 0 && (
                    <button onClick={markRead} className="btn-secondary text-sm">Mark all read ({data.unreadCount})</button>
                )}
            </div>

            {/* Pending Connection Requests */}
            {followRequests.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-white">Connection Requests</h2>
                    {followRequests.map(r => (
                        <div key={r._id} className="card flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <img src={r.profilePhoto ? `/${r.profilePhoto}` : `https://ui-avatars.com/api/?name=${r.name}`} className="w-10 h-10 rounded-full object-cover" alt="" />
                                <div>
                                    <p className="text-white font-medium text-sm">{r.name}</p>
                                    <p className="text-xs text-gray-400">{r.role}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => handleAcceptFollow(r._id)} className="btn-primary text-xs py-1">Accept</button>
                                <button onClick={() => handleRejectFollow(r._id)} className="btn-secondary text-xs py-1">Decline</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pending Mentoring Requests */}
            {mentoringRequests.length > 0 && (
                <div className="space-y-4 mt-6">
                    <h2 className="text-lg font-semibold text-white">Mentoring Requests</h2>
                    {mentoringRequests.map(m => (
                        <div key={m._id} className="card border border-primary/20">
                            <div className="flex justify-between items-start mb-3">
                                <div className="flex items-center gap-3">
                                    <img src={m.studentId?.profilePhoto ? `/${m.studentId.profilePhoto}` : `https://ui-avatars.com/api/?name=${m.studentId?.name}`} className="w-10 h-10 rounded-full" alt="" />
                                    <div>
                                        <p className="text-white font-medium text-sm">{m.studentId?.name} requested a session</p>
                                        <p className="text-xs text-gray-400">Topic: {m.topic}</p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-gray-300 mb-4 bg-dark rounded p-3">"{m.message}"</p>
                            <div className="flex gap-2">
                                <button onClick={() => handleAcceptMentoring(m._id)} className="btn-primary text-xs py-1.5 bg-success hover:bg-success">Accept & Schedule</button>
                                <button onClick={() => handleRejectMentoring(m._id)} className="btn-secondary text-xs py-1.5 border-danger text-danger">Decline Session</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="space-y-4 mt-6">
                <h2 className="text-lg font-semibold text-white">Activity</h2>
                {data.notifications.length === 0 ? (
                    <div className="card text-center py-12 text-gray-500">No recent activity.</div>
                ) : (
                    data.notifications.map(n => (
                        <div key={n._id} className={`card flex items-start gap-4 ${!n.isRead ? 'border-primary/30' : ''}`}>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${!n.isRead ? 'bg-primary/15' : 'bg-dark-hover'}`}>
                                <HiOutlineBell className={`w-5 h-5 ${!n.isRead ? 'text-primary-light' : 'text-gray-500'}`} />
                            </div>
                            <div className="flex-1">
                                <p className={`text-sm ${!n.isRead ? 'text-white font-medium' : 'text-gray-400'}`}>{n.content}</p>
                                {n.type === 'MENTORING_ACCEPTED' && n.link?.includes('/call/') && (
                                    <a href={n.link} className="inline-block mt-2 text-primary text-sm font-semibold hover:underline bg-primary/10 px-3 py-1 rounded">
                                        Join Video Call
                                    </a>
                                )}
                                <p className="text-xs text-gray-600 mt-1">{timeAgo(n.createdAt)} ago</p>
                            </div>
                            {!n.isRead && <div className="w-2 h-2 rounded-full bg-primary mt-2" />}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default Notifications;
