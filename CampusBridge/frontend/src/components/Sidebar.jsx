import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    HiOutlineHome, HiOutlineUser, HiOutlineChatBubbleLeftRight,
    HiOutlineCalendarDays, HiOutlineBell, HiOutlineShieldCheck,
    HiOutlineArrowRightOnRectangle, HiOutlineNewspaper, HiOutlineAcademicCap
} from 'react-icons/hi2';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    let links = [];

    if (user?.role === 'Admin') {
        links = [
            { to: '/admin', icon: HiOutlineShieldCheck, label: 'Admin Panel' },
            { to: '/notifications', icon: HiOutlineBell, label: 'Notifications' }
        ];
    } else {
        links = [
            { to: '/feed', icon: HiOutlineNewspaper, label: 'Feed' },
            { to: '/profile', icon: HiOutlineUser, label: 'Profile' },
            { to: '/chat', icon: HiOutlineChatBubbleLeftRight, label: 'Chat' },
            { to: '/sessions', icon: HiOutlineCalendarDays, label: 'Sessions' },
            { to: '/mentoring', icon: HiOutlineAcademicCap, label: 'Mentoring' },
            { to: '/notifications', icon: HiOutlineBell, label: 'Notifications' },
        ];
    }

    return (
        <aside className="fixed left-0 top-0 h-full w-64 bg-dark-card border-r border-dark-border flex flex-col z-50">
            {/* Logo */}
            <div className="p-6 border-b border-dark-border">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                        <span className="text-white font-bold text-lg">C</span>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-tight">CampusBridge</h1>
                        <p className="text-xs text-gray-500">Connect & Grow</p>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {links.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) =>
                            isActive ? 'sidebar-link-active' : 'sidebar-link'
                        }
                    >
                        <Icon className="w-5 h-5" />
                        <span className="text-sm font-medium">{label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* User section */}
            <div className="p-4 border-t border-dark-border">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user?.role}</p>
                    </div>
                </div>
                <button onClick={handleLogout} className="sidebar-link w-full text-danger hover:text-danger hover:bg-danger/10">
                    <HiOutlineArrowRightOnRectangle className="w-5 h-5" />
                    <span className="text-sm font-medium">Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
