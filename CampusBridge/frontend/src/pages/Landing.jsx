import { Link } from 'react-router-dom';
import { HiOutlineAcademicCap, HiOutlineChatBubbleLeftRight, HiOutlineShieldCheck, HiOutlineUserGroup } from 'react-icons/hi2';

const features = [
    { icon: HiOutlineUserGroup, title: 'College Network', desc: 'Connect with verified students and alumni from your college exclusively.' },
    { icon: HiOutlineChatBubbleLeftRight, title: 'Real-time Chat', desc: 'Instant messaging with peers and mentors in your college community.' },
    { icon: HiOutlineAcademicCap, title: 'Mentoring Sessions', desc: 'Book 1-on-1 sessions with alumni for career guidance and advice.' },
    { icon: HiOutlineShieldCheck, title: 'Secure & Isolated', desc: 'Your data stays within your college. No cross-college data leaks.' },
];

const Landing = () => {
    return (
        <div className="min-h-screen bg-dark">
            {/* Hero */}
            <header className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-dark to-secondary/10" />
                <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />

                <nav className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                            <span className="text-white font-bold text-lg">C</span>
                        </div>
                        <span className="text-xl font-bold text-white tracking-tight">CampusBridge</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link to="/login" className="text-gray-300 hover:text-white font-medium transition-colors">Login</Link>
                        <Link to="/signup" className="btn-primary text-sm">Get Started</Link>
                    </div>
                </nav>

                <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32 text-center">
                    <div className="inline-block mb-6">
                        <span className="badge-primary text-sm px-4 py-2">🚀 Your College. Your Network.</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
                        Bridge the Gap Between<br />
                        <span className="bg-gradient-to-r from-primary via-purple-400 to-secondary bg-clip-text text-transparent">
                            Campus & Career
                        </span>
                    </h1>
                    <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10">
                        A secure, college-isolated platform where students connect with alumni,
                        share knowledge, and grow together. Think LinkedIn, but built for your college.
                    </p>
                    <div className="flex items-center justify-center gap-4">
                        <Link to="/signup" className="btn-primary text-lg px-10 py-4">Join Your College Network</Link>
                        <Link to="/login" className="btn-secondary text-lg px-10 py-4">Sign In</Link>
                    </div>
                </div>
            </header>

            {/* Features */}
            <section className="max-w-7xl mx-auto px-6 py-24">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Everything You Need</h2>
                    <p className="text-gray-400 max-w-xl mx-auto">One platform to network, learn, and grow within your verified college community.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((f, i) => (
                        <div key={i} className="card hover:border-primary/30 transition-all duration-300 group">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                                <f.icon className="w-6 h-6 text-primary-light" />
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                            <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="max-w-7xl mx-auto px-6 pb-24">
                <div className="card glass text-center py-16 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10" />
                    <div className="relative z-10">
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Connect?</h2>
                        <p className="text-gray-400 max-w-lg mx-auto mb-8">Join thousands of students and alumni already networking on CampusBridge.</p>
                        <Link to="/signup" className="btn-primary text-lg px-10 py-4">Create Account</Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-dark-border py-8 text-center text-gray-500 text-sm">
                <p>© 2024 CampusBridge. Built with ❤️ for college communities.</p>
            </footer>
        </div>
    );
};

export default Landing;
