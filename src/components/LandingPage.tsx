import React from 'react';
import { motion } from 'motion/react';
import { Heart, ShieldCheck, QrCode, Sparkles, Flame, Users, Landmark, Coins, ArrowRight, UserCheck } from 'lucide-react';
import { UserSession } from '../types';
import GoogleLoginButton from './GoogleLoginButton';

interface LandingPageProps {
  session: UserSession;
  setView: (view: 'landing' | 'dashboard' | 'profile') => void;
  onNavigateProtected: (destination: 'profile' | 'admin', role?: 'donor' | 'admin') => void;
  onBypassLogin: (role: 'donor' | 'admin') => void;
}

export default function LandingPage({ session, setView, onNavigateProtected, onBypassLogin }: LandingPageProps) {
  // Mock impact data points
  const stats = [
    { label: 'Total Funds Raised', value: '₹1,34,800', icon: Coins, color: 'text-amber-600 bg-amber-50' },
    { label: 'Pledged Organ Donors', value: '1,420+', icon: Users, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Verified Hospitals', value: '18 Labs', icon: Landmark, color: 'text-blue-600 bg-blue-50' },
    { label: 'Lives Supported', value: '47 Victims', icon: Heart, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <div className="bg-gray-50/50 min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 bg-gradient-to-b from-emerald-50/30 via-white to-gray-50/20">
        {/* Subtle decorative background blur */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-100/40 blur-3xl" />
          <div className="absolute bottom-[20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-amber-100/30 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Hero Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-1.5 bg-emerald-50 border border-emerald-100/80 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider">
                  College Project MVP • Resilient Care Portal
                </span>
              </div>
              
              <h1 className="font-sans text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight">
                Empowering Lives Through <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-700">Immediate Funding</span> & Pledges
              </h1>
              
              <p className="text-lg text-gray-600 max-w-2xl mx-auto lg:mx-0 font-light leading-relaxed">
                Sahara Connect bridges the gap in urgent healthcare. Raise critical funds for emergency hospital operations directly verified by medical staffs, or pledge to save lives through our quick-digital organ donation registry.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={() => setView('dashboard')}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-[#2D3748] hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] text-white px-8 py-3.5 rounded-2xl text-base font-semibold transition-all shadow-md shadow-gray-200 cursor-pointer"
                  id="hero-btn-dashboard"
                >
                  <span>Explore Campaigns</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => onNavigateProtected('profile', 'donor')}
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-white hover:bg-gray-50 border border-gray-200 hover:border-[#2D3748] text-gray-800 hover:text-[#2D3748] px-8 py-3.5 rounded-2xl text-base font-semibold transition-all cursor-pointer"
                  id="hero-btn-pledge"
                >
                  <UserCheck className="w-5 h-5 text-teal-600" />
                  <span>Register Organ Pledge</span>
                </button>
              </div>

              {/* Verification & compliance indicators */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-6 pt-4 text-xs font-mono text-gray-500">
                <div className="flex items-center space-x-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Hospital-Verified Bills</span>
                </div>
                <div className="flex items-center space-x-1">
                  <QrCode className="w-4 h-4 text-emerald-600" />
                  <span>Instant Responder QR Profile</span>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Login Widget & Preview Card */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-sm bg-white p-6 rounded-3xl border border-gray-100 shadow-xl shadow-gray-100"
              >
                {!session.email ? (
                  <div className="text-center space-y-6" id="login-card">
                    <div className="space-y-2">
                      <div className="mx-auto w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                        <UserCheck className="w-6 h-6" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 leading-tight">Patient & Donor Portal</h3>
                      <p className="text-xs text-gray-500 max-w-xs mx-auto">
                        Sign in to pledge organs, review digital cards, track family campaigns, or review verified receipts.
                      </p>
                    </div>

                    <div className="border-t border-gray-100 pt-6 space-y-3">
                      <GoogleLoginButton
                        role="donor"
                        buttonText="Sign in as Public Donor with Google"
                        onAuthenticated={(user) => {
                          const nextSession = {
                            email: user.email,
                            name: user.name,
                            avatarUrl: user.picture || null,
                            role: user.role,
                          };
                          localStorage.setItem('sahaara_google_user', JSON.stringify(nextSession));
                          window.dispatchEvent(new CustomEvent('auth:google-success', { detail: nextSession }));
                          setView('dashboard');
                        }}
                      />

                      <GoogleLoginButton
                        role="admin"
                        buttonText="Sign in as Hospital Admin with Google"
                        onAuthenticated={(user) => {
                          const nextSession = {
                            email: user.email,
                            name: user.name,
                            avatarUrl: user.picture || null,
                            role: user.role,
                          };
                          localStorage.setItem('sahaara_google_user', JSON.stringify(nextSession));
                          window.dispatchEvent(new CustomEvent('auth:google-success', { detail: nextSession }));
                          setView('dashboard');
                        }}
                      />
                    </div>

                    <p className="text-[10px] text-gray-400 font-mono">
                      * Sandbox Mode enabled: Click to drop directly into the college MVP feed.
                    </p>
                  </div>
                ) : (
                  <div className="text-center space-y-5" id="welcome-card">
                    <div className="inline-flex relative">
                      <img 
                        src={session.avatarUrl || ''} 
                        className="w-16 h-16 rounded-full ring-4 ring-emerald-50 object-cover mx-auto" 
                        alt="Profile"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute bottom-0 right-0 bg-emerald-500 text-white p-1 rounded-full ring-2 ring-white">
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-emerald-800 uppercase tracking-widest">Signed In Successfully</p>
                      <h3 className="text-xl font-bold text-gray-900">{session.name}</h3>
                      <p className="text-xs text-gray-500 font-mono">{session.email}</p>
                    </div>

                     <div className="border-t border-gray-100 pt-4 grid grid-cols-2 gap-2 text-left">
                      <button
                        onClick={() => setView('dashboard')}
                        className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 hover:bg-[#EDF2F7] border border-gray-100 text-[#2D3748] text-center cursor-pointer transition-colors"
                      >
                        <Flame className="w-5 h-5 text-[#E53E3E] mb-1" />
                        <span className="text-xs font-semibold">Emergency Dashboard</span>
                      </button>
                      
                      <button
                        onClick={() => onNavigateProtected('profile', 'donor')}
                        className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-50 hover:bg-[#EDF2F7] border border-gray-100 text-[#2D3748] text-center cursor-pointer transition-colors"
                      >
                        <QrCode className="w-5 h-5 text-teal-600 mb-1" />
                        <span className="text-xs font-semibold">My Donor Card</span>
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* Telemetry Stats Banner */}
      <section className="bg-white border-y border-gray-100 py-10 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="flex items-center space-x-3 p-3 rounded-2xl hover:bg-gray-50/70 transition-colors">
                  <div className={`p-3 rounded-xl ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="block text-2xl font-bold text-gray-900 tracking-tight font-mono">{stat.value}</span>
                    <span className="block text-xs text-gray-500 font-medium">{stat.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow Steps Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">How does Sahara Connect save lives?</h2>
            <p className="text-gray-500 text-sm">
              We focus database integrity and visual medical clarity on two urgent actions in high-stress healthcare environments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-gray-50/50 border border-gray-100 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">1</div>
              <h3 className="text-lg font-bold text-gray-900">Patient Hospital Verification</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Campaigns require entering verified hospital contacts and expected bills. Patients avoid middlemen and donors secure confidence.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-50/50 border border-gray-100 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">2</div>
              <h3 className="text-lg font-bold text-gray-900">In-Memory Sandbox Crowdfunding</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Tap Quick Donate to immediately mock financial contributions. Real-time graphs and goals update automatically with fluid triggers.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gray-50/50 border border-gray-100 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">3</div>
              <h3 className="text-lg font-bold text-gray-900">Interactive Digital Card + QR</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Pledged organ combinations compile into a secure, renderable donor profile with reactive toggles. Complete with offline-ready medical scanning.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* College Project Disclaimer Footer */}
      <footer className="bg-gray-950 text-gray-400 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <p className="font-semibold text-white tracking-widest uppercase text-xs">Sahara Connect Applet Prototype</p>
          <p className="text-xs text-gray-500 max-w-xl mx-auto leading-relaxed">
            This application is constructed strictly as a college proof-of-concept MVP representing medical crowdfunding operations and organ pledging cards. No real financial or physiological transfers take place in these components.
          </p>
          <p className="text-[10px] text-emerald-500 font-mono font-medium">
            Prepared for Clinical Engineering Application Review Core. Powered by Vite + Tailwind CSS.
          </p>
        </div>
      </footer>
    </div>
  );
}
