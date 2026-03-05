import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';

const Signup = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Student', collegeId: '', branch: '', year: '', graduationYear: '' });
    const [idCardFile, setIdCardFile] = useState(null);
    const [colleges, setColleges] = useState([]);
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const { register, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        API.get('/colleges').then(res => setColleges(res.data)).catch(() => { });
    }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSendOtp = async () => {
        if (!form.email) return toast.error('Please enter an email first');
        setSendingOtp(true);
        try {
            await API.post('/auth/send-otp', { email: form.email });
            setOtpSent(true);
            toast.success('OTP sent to your email');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send OTP');
        } finally {
            setSendingOtp(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!idCardFile) return toast.error('Please upload your college ID card');
        if (!otp) return toast.error('Please enter the verification OTP');

        const formData = new FormData();
        Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v); });
        formData.append('idCardImage', idCardFile);
        formData.append('otp', otp);
        try {
            await register(formData);
            toast.success('Account created! Awaiting admin verification. You can log in once verified.');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Signup failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-dark relative overflow-hidden py-12">
            <div className="absolute top-20 left-20 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
            <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />

            <div className="w-full max-w-lg relative z-10 animate-slide-up">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                            <span className="text-white font-bold text-xl">C</span>
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-white">Create Account</h1>
                    <p className="text-gray-400 mt-2">Join your college's exclusive network</p>
                </div>

                <form onSubmit={handleSubmit} className="card space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-400 mb-1.5">Full Name</label>
                            <input name="name" value={form.name} onChange={handleChange} className="input-field" required />
                        </div>
                        <div className="col-span-2 space-y-1.5">
                            <label className="block text-sm font-medium text-gray-400">Email</label>
                            <div className="flex gap-2">
                                <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field flex-1" required disabled={otpSent} />
                                <button type="button" onClick={handleSendOtp} disabled={sendingOtp || otpSent} className="btn-secondary whitespace-nowrap">
                                    {sendingOtp ? 'Sending...' : otpSent ? 'OTP Sent' : 'Send OTP'}
                                </button>
                            </div>
                        </div>
                        {otpSent && (
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-400 mb-1.5">Verification OTP</label>
                                <input name="otp" type="text" value={otp} onChange={(e) => setOtp(e.target.value)} className="input-field" required placeholder="Enter 6-digit OTP" />
                            </div>
                        )}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-400 mb-1.5">Password</label>
                            <input name="password" type="password" value={form.password} onChange={handleChange} className="input-field" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1.5">Role</label>
                            <select name="role" value={form.role} onChange={handleChange} className="input-field">
                                <option value="Student">Student</option>
                                <option value="Senior">Senior</option>
                                <option value="Alumni">Alumni</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1.5">College</label>
                            <select name="collegeId" value={form.collegeId} onChange={handleChange} className="input-field" required>
                                <option value="">Select College</option>
                                {colleges.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1.5">Branch</label>
                            <input name="branch" value={form.branch} onChange={handleChange} className="input-field" />
                        </div>
                        {(form.role === 'Student' || form.role === 'Senior') && (
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1.5">Year</label>
                                <input name="year" type="number" value={form.year} onChange={handleChange} className="input-field" />
                            </div>
                        )}
                        {form.role === 'Alumni' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1.5">Graduation Year</label>
                                <input name="graduationYear" type="number" value={form.graduationYear} onChange={handleChange} className="input-field" />
                            </div>
                        )}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-400 mb-1.5">College ID Card</label>
                            <input type="file" accept="image/*" onChange={(e) => setIdCardFile(e.target.files[0])}
                                className="w-full text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-primary/15 file:text-primary-light file:font-semibold file:cursor-pointer hover:file:bg-primary/25 transition-all" required />
                        </div>
                    </div>
                    <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-50">
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                    <p className="text-center text-gray-500 text-sm">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary-light hover:text-primary font-medium">Sign In</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Signup;
