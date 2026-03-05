import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import SearchModal from './SearchModal';
import { HiOutlineMagnifyingGlass } from 'react-icons/hi2';

const Layout = () => {
    const [showSearch, setShowSearch] = useState(false);

    useEffect(() => {
        const handler = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setShowSearch(true);
            }
            if (e.key === 'Escape') setShowSearch(false);
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    return (
        <div className="flex min-h-screen bg-dark">
            <Sidebar />
            <div className="flex-1 ml-64 flex flex-col">
                {/* Top bar */}
                <header className="sticky top-0 z-40 h-14 bg-dark/80 backdrop-blur-md border-b border-dark-border flex items-center justify-end px-8">
                    <button
                        onClick={() => setShowSearch(true)}
                        className="flex items-center gap-2 text-gray-400 hover:text-white bg-dark-hover hover:bg-dark-card border border-dark-border rounded-xl px-3 py-1.5 text-sm transition-all"
                        title="Search people (Ctrl+K)"
                    >
                        <HiOutlineMagnifyingGlass className="w-4 h-4" />
                        <span className="text-xs">Search people</span>
                        <kbd className="ml-1 text-xs bg-dark-border rounded px-1 py-0.5 font-mono text-gray-500">Ctrl K</kbd>
                    </button>
                </header>

                <main className="flex-1 p-8">
                    <div className="max-w-6xl mx-auto animate-fade-in">
                        <Outlet />
                    </div>
                </main>
            </div>

            {showSearch && <SearchModal onClose={() => setShowSearch(false)} />}
        </div>
    );
};

export default Layout;
