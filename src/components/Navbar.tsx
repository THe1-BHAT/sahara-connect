import React from 'react';
import { UserSession } from '../types';
import { Heart, Activity, User, LogOut, ArrowRight, Lock } from 'lucide-react';

interface NavbarProps {
  currentView: 'landing' | 'dashboard' | 'registry' | 'admin' | 'checkout';
  setView: (view: 'landing' | 'dashboard' | 'registry' | 'admin' | 'checkout') => void;
  session: UserSession;
  onLogout: () => void;
  onMockLogin: () => void;
  userRole: 'donor' | 'admin';
  onChangeRole: (role: 'donor' | 'admin') => void;
}

export default function Navbar({ 
  currentView, 
  setView, 
  session, 
  onLogout, 
  onMockLogin,
  userRole,
  onChangeRole
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Brand */}
          <div 
            className="flex items-center space-x-2.5 cursor-pointer group"
            onClick={() => setView('landing')}
            id="brand-logo"
          >
            <div className="flex items-center gap-2">
              <div className="w-[12px] h-[12px] bg-[#E53E3E] rounded-[2px]" />
              <span className="font-sans font-black text-2xl tracking-tighter text-[#2D3748]">
                Sahara Connect
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => setView('landing')}
              className={`text-sm font-bold transition-all duration-200 cursor-pointer ${
                currentView === 'landing' 
                  ? 'text-[#2D3748] bg-[#EDF2F7] px-3.5 py-1.5 rounded-lg border-b-2 border-[#2D3748]' 
                  : 'text-[#718096] hover:text-[#2D3748]'
              }`}
              id="nav-home"
            >
              Home
            </button>
            <button
              onClick={() => setView('dashboard')}
              className={`flex items-center space-x-1.5 text-sm font-bold transition-all duration-200 cursor-pointer ${
                currentView === 'dashboard' 
                  ? 'text-[#2D3748] bg-[#EDF2F7] px-3.5 py-1.5 rounded-lg border-b-2 border-[#2D3748]' 
                  : 'text-[#718096] hover:text-[#2D3748]'
              }`}
              id="nav-dashboard"
            >
              <Activity className="w-4 h-4" />
              <span>Emergency Dashboard</span>
            </button>
            <button
              onClick={() => setView('registry')}
              className={`flex items-center space-x-1.5 text-sm font-bold transition-all duration-200 cursor-pointer ${
                currentView === 'registry' 
                  ? 'text-[#2D3748] bg-[#EDF2F7] px-3.5 py-1.5 rounded-lg border-b-2 border-[#2D3748]' 
                  : 'text-[#718096] hover:text-[#2D3748]'
              }`}
              id="nav-profile"
            >
              <User className="w-4 h-4" />
              <span>Organ Registry</span>
            </button>
            {userRole === 'admin' && (
              <button
                onClick={() => setView('admin')}
                className={`flex items-center space-x-1.5 text-sm font-bold transition-all duration-200 cursor-pointer ${
                  currentView === 'admin' 
                    ? 'text-amber-800 bg-amber-50 px-3.5 py-1.5 rounded-lg border-b-2 border-amber-500' 
                    : 'text-[#718096] hover:text-amber-600'
                }`}
                id="nav-admin"
              >
                <Lock className="w-4 h-4" />
                <span>Hospital Admin</span>
              </button>
            )}
          </nav>

          {/* Authentication State */}
          <div className="flex items-center space-x-4">
            {session.email ? (
              <div className="flex items-center space-x-3" id="user-profile-menu">
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-semibold text-gray-900">{session.name}</p>
                  <p className="text-[10px] font-mono text-gray-500">{session.email}</p>
                </div>
                {session.avatarUrl ? (
                  <img 
                    src={session.avatarUrl} 
                    alt="Avatar" 
                    className="w-9 h-9 rounded-full ring-2 ring-emerald-100 object-cover" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
                    {session.name?.charAt(0) || 'U'}
                  </div>
                )}
                <button
                  onClick={onLogout}
                  className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors hover:bg-rose-50 rounded-lg cursor-pointer"
                  title="Logout"
                  id="btn-logout"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onMockLogin}
                className="inline-flex items-center space-x-1.5 bg-white border border-[#E2E8F0] text-[#2D3748] hover:bg-[#F4F7F6] px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-xs cursor-pointer"
                id="btn-nav-login"
              >
                <span>Portal Sign In</span>
                <ArrowRight className="w-4 h-4 text-[#718096]" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
