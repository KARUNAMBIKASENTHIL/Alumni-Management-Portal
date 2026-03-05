import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import API from '../api/axios';
import toast from 'react-hot-toast';
import {
    HiOutlineUsers, HiOutlineAcademicCap, HiOutlineNewspaper,
    HiOutlineShieldCheck, HiOutlineCheckCircle, HiOutlineXCircle,
    HiOutlineNoSymbol, HiOutlinePlusCircle, HiOutlineBuildingLibrary
} from 'react-icons/hi2';

const Admin = () => {
    const [tab, setTab] = useState('overview');
    const [stats, setStats] = useState({});
    const [users, setUsers] = useState([]);
    const [colleges, setColleges] = useState([]);
    const [activity, setActivity] = useState({});
    const [search, setSearch] = useState('');
    const [filterVerified, setFilterVerified] = useState('');
    const [filterRole, setFilterRole] = useState('');
    const [newCollege, setNewCollege] = useState({ name: '', domain: '' });

    useEffect(() => {
        API.get('/admin/stats').then(r => setStats(r.data)).catch(() => { });
        API.get('/admin/activity').then(r => setActivity(r.data)).catch(() => { });
    }, []);

    useEffect(() => {
        const params = {};
        if (search) params.search = search;
        if (filterVerified) params.verified = filterVerified;
        if (filterRole) params.role = filterRole;
        API.get('/admin/users', { params }).then(r => setUsers(r.data)).catch(() => { });
    }, [search, filterVerified, filterRole]);

    useEffect(() => {
        if (tab === 'colleges') API.get('/admin/colleges').then(r => setColleges(r.data)).catch(() => { });
    }, [tab]);

    const verify = async (id) => {
        await API.put(`/admin/users/${id}/verify`);
        setUsers(users.map(u => u._id === id ? { ...u, isVerified: true } : u));
        toast.success('User verified');
    };

    const reject = async (id) => {
        await API.put(`/admin/users/${id}/reject`);
        setUsers(users.filter(u => u._id !== id));
        toast.success('User rejected');
    };

    const ban = async (id) => {
        await API.put(`/admin/users/${id}/ban`);
        setUsers(users.map(u => u._id === id ? { ...u, isVerified: false } : u));
        toast.success('User banned');
    };

    const addCollege = async (e) => {
        e.preventDefault();
        try {
            await API.post('/admin/colleges', newCollege);
            setNewCollege({ name: '', domain: '' });
            API.get('/admin/colleges').then(r => setColleges(r.data));
            toast.success('College added');
        } catch (err) {
            toast.error('Failed');
        }
    };

    const statCards = [
        { label: 'Total Users', val: stats.totalUsers, icon: HiOutlineUsers, color: 'text-primary-light' },
        { label: 'Students', val: stats.totalStudents, icon: HiOutlineAcademicCap, color: 'text-secondary' },
        { label: 'Alumni', val: stats.totalAlumni, icon: HiOutlineShieldCheck, color: 'text-success' },
        { label: 'Colleges', val: stats.totalColleges, icon: HiOutlineBuildingLibrary, color: 'text-accent' },
        { label: 'Posts', val: stats.totalPosts, icon: HiOutlineNewspaper, color: 'text-pink-400' },
        { label: 'Active (7d)', val: stats.activeUsers, icon: HiOutlineUsers, color: 'text-purple-400' },
    ];

    const tabs = [
        { key: 'overview', label: 'Overview' },
        { key: 'users', label: 'Users' },
        { key: 'colleges', label: 'Colleges' },
        { key: 'activity', label: 'Activity' },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>

            {/* Tabs */}
            <div className="flex gap-2">
                {tabs.map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)}
                        className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === t.key ? 'bg-primary text-white' : 'bg-dark-card text-gray-400 border border-dark-border hover:border-primary/30'}`}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Overview & Analytics */}
            {tab === 'overview' && (
                <div className="space-y-6">
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                        {statCards.map((s, i) => (
                            <div key={i} className="stat-card">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-500">{s.label}</span>
                                    <s.icon className={`w-5 h-5 ${s.color}`} />
                                </div>
                                <span className="text-3xl font-bold text-white">{s.val ?? '—'}</span>
                            </div>
                        ))}
                    </div>

                    {/* Charts Row 1 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Monthly Registrations */}
                        <div className="card h-80 flex flex-col">
                            <h3 className="text-sm font-semibold text-gray-400 mb-4">Monthly Registrations</h3>
                            <div className="flex-1 w-full min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={stats.monthlyRegistrations || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#fff', borderRadius: '8px' }} />
                                        <Line type="monotone" dataKey="users" name="New Users" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Department Wise Count */}
                        <div className="card h-80 flex flex-col">
                            <h3 className="text-sm font-semibold text-gray-400 mb-4">Department-wise Count</h3>
                            <div className="flex-1 w-full min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.departmentStats || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                        <XAxis dataKey="branch" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                                        <Tooltip cursor={{ fill: '#334155', opacity: 0.4 }} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#fff', borderRadius: '8px' }} />
                                        <Bar dataKey="count" name="Users" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Chart Row 2 */}
                    <div className="card h-96 flex flex-col">
                        <h3 className="text-sm font-semibold text-gray-400 mb-4">College-wise Role Distribution</h3>
                        <div className="flex-1 w-full min-h-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.collegeStats || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                    <Tooltip cursor={{ fill: '#334155', opacity: 0.4 }} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#fff', borderRadius: '8px' }} />
                                    <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
                                    <Bar dataKey="Student" stackId="a" fill="#0ea5e9" name="Students" radius={[0, 0, 4, 4]} />
                                    <Bar dataKey="Senior" stackId="a" fill="#f59e0b" name="Seniors" />
                                    <Bar dataKey="Alumni" stackId="a" fill="#10b981" name="Alumni" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}

            {/* Users */}
            {tab === 'users' && (
                <div className="space-y-4">
                    {/* User Categories */}
                    <div className="flex gap-2 mb-2">
                        {['', 'Student', 'Senior', 'Alumni'].map(role => (
                            <button key={role || 'All'} onClick={() => setFilterRole(role)}
                                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${filterRole === role ? 'bg-primary text-white' : 'bg-dark-hover text-gray-400 hover:text-white'}`}>
                                {role || 'All Users'}
                            </button>
                        ))}
                    </div>

                    <div className="flex gap-3">
                        <input value={search} onChange={e => setSearch(e.target.value)} className="input-field" placeholder="Search users by name..." />
                        <select value={filterVerified} onChange={e => setFilterVerified(e.target.value)} className="input-field w-auto">
                            <option value="">All Statuses</option>
                            <option value="true">Verified</option>
                            <option value="false">Pending</option>
                        </select>
                    </div>
                    <div className="card p-0 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead><tr className="border-b border-dark-border bg-dark">
                                <th className="text-left p-4 text-gray-500 font-medium">User</th>
                                <th className="text-left p-4 text-gray-500 font-medium">Role</th>
                                <th className="text-left p-4 text-gray-500 font-medium">College</th>
                                <th className="text-left p-4 text-gray-500 font-medium">Status</th>
                                <th className="text-right p-4 text-gray-500 font-medium">Actions</th>
                            </tr></thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u._id} className="border-b border-dark-border hover:bg-dark-hover/50">
                                        <td className="p-4"><span className="font-medium text-white">{u.name}</span><br /><span className="text-gray-500 text-xs">{u.email}</span></td>
                                        <td className="p-4"><span className="badge-primary">{u.role}</span></td>
                                        <td className="p-4 text-gray-400">{u.collegeId?.name || '—'}</td>
                                        <td className="p-4">{u.isVerified ? <span className="badge-success">Verified</span> : <span className="badge-warning">Pending</span>}</td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {!u.isVerified && <button onClick={() => verify(u._id)} className="text-success hover:bg-success/10 p-2 rounded-lg" title="Verify"><HiOutlineCheckCircle className="w-5 h-5" /></button>}
                                                {!u.isVerified && <button onClick={() => reject(u._id)} className="text-danger hover:bg-danger/10 p-2 rounded-lg" title="Reject"><HiOutlineXCircle className="w-5 h-5" /></button>}
                                                {u.isVerified && <button onClick={() => ban(u._id)} className="text-warning hover:bg-warning/10 p-2 rounded-lg" title="Ban"><HiOutlineNoSymbol className="w-5 h-5" /></button>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Colleges */}
            {tab === 'colleges' && (
                <div className="space-y-4">
                    <form onSubmit={addCollege} className="card flex gap-3 items-end">
                        <div className="flex-1">
                            <label className="text-sm text-gray-400 mb-1 block">Name</label>
                            <input value={newCollege.name} onChange={e => setNewCollege({ ...newCollege, name: e.target.value })} className="input-field" required />
                        </div>
                        <div className="flex-1">
                            <label className="text-sm text-gray-400 mb-1 block">Domain</label>
                            <input value={newCollege.domain} onChange={e => setNewCollege({ ...newCollege, domain: e.target.value })} className="input-field" required />
                        </div>
                        <button type="submit" className="btn-primary flex items-center gap-2"><HiOutlinePlusCircle className="w-4 h-4" /> Add</button>
                    </form>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {colleges.map(c => (
                            <div key={c._id} className="card">
                                <h3 className="font-semibold text-white">{c.name}</h3>
                                <p className="text-sm text-gray-500">{c.domain}</p>
                                <div className="flex items-center justify-between mt-3">
                                    <span className="badge-primary">Code: {c.code}</span>
                                    <span className="text-sm text-gray-400">{c.userCount} users</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Activity */}
            {tab === 'activity' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="card">
                        <h3 className="text-lg font-semibold text-white mb-4">Recent Signups</h3>
                        {activity.recentUsers?.map(u => (
                            <div key={u._id} className="flex items-center justify-between py-2 border-b border-dark-border last:border-0">
                                <div><p className="text-sm text-white">{u.name}</p><p className="text-xs text-gray-500">{u.email}</p></div>
                                <span className="badge-primary text-xs">{u.role}</span>
                            </div>
                        ))}
                    </div>
                    <div className="card">
                        <h3 className="text-lg font-semibold text-white mb-4">Recent Posts</h3>
                        {activity.recentPosts?.map(p => (
                            <div key={p._id} className="py-2 border-b border-dark-border last:border-0">
                                <p className="text-sm text-white truncate">{p.content?.substring(0, 60)}...</p>
                                <p className="text-xs text-gray-500">by {p.authorId?.name}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Admin;
