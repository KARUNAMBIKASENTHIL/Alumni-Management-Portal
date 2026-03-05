import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlinePencilSquare, HiOutlineBriefcase, HiOutlineAcademicCap, HiOutlineDocumentText, HiOutlineChatBubbleLeftRight, HiOutlinePlusCircle, HiOutlineXMark } from 'react-icons/hi2';

const Profile = () => {
    const { user } = useAuth();
    const { id } = useParams();
    const [profile, setProfile] = useState(null);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({});
    const [newSkill, setNewSkill] = useState('');
    const [newExp, setNewExp] = useState({ title: '', company: '', current: false, startDate: '' });
    const [showExpForm, setShowExpForm] = useState(false);
    const isOwn = !id || id === user?._id;

    const fetchProfile = async () => {
        try {
            const endpoint = isOwn ? '/users/profile' : `/users/${id}`;
            const { data } = await API.get(endpoint);
            setProfile(data);
            setForm({ name: data.name, bio: data.bio || '', branch: data.branch || '', skills: data.skills || [] });
        } catch (err) {
            toast.error('Failed to load profile');
        }
    };

    useEffect(() => { fetchProfile(); }, [id]);

    const handleSave = async () => {
        try {
            const { data } = await API.put('/users/profile', form);
            setProfile(data);
            setEditing(false);
            toast.success('Profile updated!');
        } catch (err) {
            toast.error('Failed to update profile');
        }
    };

    const addSkill = () => {
        if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
            setForm({ ...form, skills: [...form.skills, newSkill.trim()] });
            setNewSkill('');
        }
    };

    const removeSkill = (s) => setForm({ ...form, skills: form.skills.filter(sk => sk !== s) });

    const addExperience = async () => {
        if (!newExp.title || !newExp.company) return;
        const exp = [...(profile.experience || []), newExp];
        try {
            const { data } = await API.put('/users/profile', { experience: exp });
            setProfile(data);
            setNewExp({ title: '', company: '', current: false, startDate: '' });
            setShowExpForm(false);
            toast.success('Experience added!');
        } catch (err) {
            toast.error('Failed to add experience');
        }
    };

    const handleFileUpload = async (field, file) => {
        const formData = new FormData();
        formData.append(field, file);
        try {
            const { data } = await API.put('/users/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setProfile(data);
            toast.success(`${field === 'profilePhoto' ? 'Photo' : 'Resume'} uploaded!`);
        } catch (err) {
            toast.error('Upload failed');
        }
    };

    if (!profile) return <div className="text-center py-12 text-gray-500">Loading profile...</div>;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Cover & Photo */}
            <div className="card p-0 overflow-hidden">
                <div className="h-48 bg-gradient-to-r from-primary via-purple-600 to-secondary relative">
                    <div className="absolute inset-0 bg-black/10" />
                </div>
                <div className="px-6 pb-6 relative">
                    <div className="flex items-end gap-4 -mt-12">
                        <div className="relative group">
                            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-3xl font-bold border-4 border-dark-card overflow-hidden">
                                {profile.profilePhoto ? (
                                    <img src={`/${profile.profilePhoto}`} className="w-full h-full object-cover" alt="" />
                                ) : profile.name?.charAt(0)}
                            </div>
                            {isOwn && (
                                <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 rounded-2xl cursor-pointer transition-opacity">
                                    <HiOutlinePencilSquare className="w-6 h-6 text-white" />
                                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload('profilePhoto', e.target.files[0])} />
                                </label>
                            )}
                        </div>
                        <div className="flex-1 pt-2">
                            {editing ? (
                                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field text-lg font-bold" />
                            ) : (
                                <h1 className="text-2xl font-bold text-white">{profile.name}</h1>
                            )}
                            <div className="flex items-center gap-2 mt-1">
                                <span className="badge-primary">{profile.role}</span>
                                <span className="text-gray-500 text-sm">{profile.branch}</span>
                            </div>
                            <p className="text-gray-500 text-sm mt-1">{profile.collegeId?.name}</p>
                            <div className="flex gap-4 mt-2">
                                <span className="text-gray-400 text-sm"><strong className="text-white">{profile.followers?.length || 0}</strong> Followers</span>
                                <span className="text-gray-400 text-sm"><strong className="text-white">{profile.following?.length || 0}</strong> Following</span>
                            </div>
                        </div>
                        {isOwn && (
                            <div className="flex gap-2 pt-2">
                                {editing ? (
                                    <>
                                        <button onClick={handleSave} className="btn-primary text-sm">Save</button>
                                        <button onClick={() => setEditing(false)} className="btn-secondary text-sm">Cancel</button>
                                    </>
                                ) : (
                                    <button onClick={() => setEditing(true)} className="btn-secondary text-sm flex items-center gap-2">
                                        <HiOutlinePencilSquare className="w-4 h-4" /> Edit Profile
                                    </button>
                                )}
                            </div>
                        )}
                        {!isOwn && (
                            <div className="flex gap-2 pt-2 flex-wrap items-center">
                                <a href={`/chat`} className="btn-primary text-sm flex items-center gap-2">
                                    <HiOutlineChatBubbleLeftRight className="w-4 h-4" /> Message
                                </a>
                                {(() => {
                                    const myId = user?._id?.toString();
                                    const isFollower = profile.followers?.some(f => (f._id || f).toString() === myId);
                                    const isRequested = profile.followRequests?.some(f => (f._id || f).toString() === myId);

                                    if (isFollower) {
                                        return <button className="btn-secondary text-sm" style={{ borderColor: '#6366f1', color: '#818cf8' }}>✓ Connected</button>;
                                    } else if (isRequested) {
                                        return <button className="btn-secondary text-sm opacity-60 cursor-not-allowed">Requested</button>;
                                    } else {
                                        return (
                                            <button
                                                onClick={async () => {
                                                    try {
                                                        await API.post(`/users/${profile._id}/follow`);
                                                        toast.success('Connection Request Sent!');
                                                        await fetchProfile(); // refresh to get updated state
                                                    } catch (err) { toast.error(err.response?.data?.message || 'Failed to connect'); }
                                                }}
                                                className="btn-secondary text-sm">
                                                + Connect
                                            </button>
                                        );
                                    }
                                })()}

                                {['Senior', 'Alumni'].includes(profile.role) && profile.followers?.some(f => (f._id || f).toString() === user?._id?.toString()) && (
                                    <button
                                        onClick={async () => {
                                            const topic = prompt("Enter topic for Mentoring Session:");
                                            if (!topic) return;
                                            const message = prompt("Enter a brief message about what you need help with:");
                                            if (!message) return;

                                            try {
                                                await API.post('/mentoring', { mentorId: profile._id, topic, message });
                                                toast.success('Session request sent to Mentor!');
                                            } catch (err) {
                                                toast.error(err.response?.data?.message || 'Failed to request');
                                            }
                                        }}
                                        className="btn-primary text-sm bg-purple-600 hover:bg-purple-700 border-none">
                                        Request Mentoring
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Bio */}
            <div className="card">
                <h2 className="text-lg font-semibold text-white mb-3">About</h2>
                {editing ? (
                    <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-field min-h-[100px] resize-none" placeholder="Tell us about yourself..." />
                ) : (
                    <p className="text-gray-400 leading-relaxed">{profile.bio || 'No bio added yet.'}</p>
                )}
            </div>

            {/* Skills */}
            <div className="card">
                <h2 className="text-lg font-semibold text-white mb-3">Skills</h2>
                <div className="flex flex-wrap gap-2">
                    {(editing ? form.skills : profile.skills)?.map((s, i) => (
                        <span key={i} className="badge-primary flex items-center gap-1">
                            {s}
                            {editing && <button onClick={() => removeSkill(s)}><HiOutlineXMark className="w-3 h-3" /></button>}
                        </span>
                    ))}
                    {editing && (
                        <div className="flex items-center gap-2">
                            <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSkill()} className="input-field text-sm py-1 px-3 w-32" placeholder="Add skill" />
                            <button onClick={addSkill} className="text-primary-light"><HiOutlinePlusCircle className="w-5 h-5" /></button>
                        </div>
                    )}
                    {!editing && profile.skills?.length === 0 && <p className="text-gray-500 text-sm">No skills added.</p>}
                </div>
            </div>

            {/* Experience */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <HiOutlineBriefcase className="w-5 h-5" /> Experience
                    </h2>
                    {isOwn && (
                        <button onClick={() => setShowExpForm(!showExpForm)} className="text-primary-light hover:text-primary text-sm font-medium">
                            + Add
                        </button>
                    )}
                </div>
                {showExpForm && (
                    <div className="bg-dark rounded-xl p-4 mb-4 space-y-3">
                        <input value={newExp.title} onChange={(e) => setNewExp({ ...newExp, title: e.target.value })} className="input-field text-sm" placeholder="Job Title" />
                        <input value={newExp.company} onChange={(e) => setNewExp({ ...newExp, company: e.target.value })} className="input-field text-sm" placeholder="Company" />
                        <div className="flex items-center gap-4">
                            <input type="date" value={newExp.startDate} onChange={(e) => setNewExp({ ...newExp, startDate: e.target.value })} className="input-field text-sm" />
                            <label className="flex items-center gap-2 text-gray-400 text-sm">
                                <input type="checkbox" checked={newExp.current} onChange={(e) => setNewExp({ ...newExp, current: e.target.checked })} />
                                Current
                            </label>
                        </div>
                        <button onClick={addExperience} className="btn-primary text-sm">Add Experience</button>
                    </div>
                )}
                {profile.experience?.length > 0 ? profile.experience.map((exp, i) => (
                    <div key={i} className="flex gap-4 py-3 border-b border-dark-border last:border-0">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                            <HiOutlineBriefcase className="w-5 h-5 text-primary-light" />
                        </div>
                        <div>
                            <p className="font-semibold text-white text-sm">{exp.title}</p>
                            <p className="text-gray-400 text-sm">{exp.company}</p>
                            {exp.current && <span className="badge-success text-xs mt-1">Current</span>}
                        </div>
                    </div>
                )) : <p className="text-gray-500 text-sm">No experience added.</p>}
            </div>

            {/* Education */}
            <div className="card">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-3">
                    <HiOutlineAcademicCap className="w-5 h-5" /> Education
                </h2>
                <div className="flex gap-4 py-3">
                    <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center shrink-0">
                        <HiOutlineAcademicCap className="w-5 h-5 text-secondary" />
                    </div>
                    <div>
                        <p className="font-semibold text-white text-sm">{profile.collegeId?.name || 'College'}</p>
                        <p className="text-gray-400 text-sm">{profile.branch}</p>
                        {profile.role === 'Student' && <p className="text-gray-500 text-xs">Year {profile.year}</p>}
                        {profile.role === 'Alumni' && <p className="text-gray-500 text-xs">Graduated {profile.graduationYear}</p>}
                    </div>
                </div>
            </div>

            {/* Resume */}
            <div className="card">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-3">
                    <HiOutlineDocumentText className="w-5 h-5" /> Resume
                </h2>
                {profile.resumePDF ? (
                    <a href={`/${profile.resumePDF}`} target="_blank" rel="noreferrer" className="text-primary-light hover:underline text-sm">View Resume (PDF)</a>
                ) : (
                    <p className="text-gray-500 text-sm">No resume uploaded.</p>
                )}
                {isOwn && (
                    <label className="inline-block mt-3 btn-secondary text-sm cursor-pointer">
                        Upload Resume
                        <input type="file" accept=".pdf" className="hidden" onChange={(e) => handleFileUpload('resumePDF', e.target.files[0])} />
                    </label>
                )}
            </div>
        </div>
    );
};

export default Profile;
