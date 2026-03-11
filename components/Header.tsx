
import React from 'react';
import { View } from '../types';
import { GraduationCap, ShieldCheck, LogOut, LayoutDashboard } from 'lucide-react';

interface HeaderProps {
  currentView: View;
  setView: (view: View) => void;
  isLoggedIn: boolean;
  logout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setView, isLoggedIn, logout }) => {
  return (
    <header className="bg-indigo-700 text-white shadow-lg sticky top-0 z-50 no-print">
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div 
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => setView('STUDENT')}
        >
          <div className="bg-white p-2 rounded-lg text-indigo-700">
            <GraduationCap size={28} />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-none">INDUSTRIES ACCOUNTS CENTER</h1>
            <p className="text-[10px] tracking-[0.2em] opacity-80 uppercase mt-1">Professional Excellence Portal</p>
          </div>
        </div>

        <nav className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              <button 
                onClick={() => setView('ADMIN_DASHBOARD')}
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${currentView === 'ADMIN_DASHBOARD' ? 'bg-indigo-800' : 'hover:bg-indigo-600'}`}
              >
                <LayoutDashboard size={18} />
                <span className="hidden sm:inline">Admin Panel</span>
              </button>
              <button 
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 rounded-md transition-colors"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <button 
              onClick={() => setView('ADMIN_LOGIN')}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-800 hover:bg-indigo-900 rounded-md transition-colors"
            >
              <ShieldCheck size={18} />
              <span>Admin Login</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
