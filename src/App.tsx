import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import DashboardFeed from './components/DashboardFeed';
import OrganPledgePage from './components/OrganPledgePage';
import OrganRegistry from './components/OrganRegistry';
import AdminPortal from './components/AdminPortal';
import PaymentCheckout from './components/PaymentCheckout';
import { Campaign, OrganPledge, UserSession } from './types';
import { INITIAL_CAMPAIGNS } from './mockData';
import { motion, AnimatePresence } from 'motion/react';
import { auth, googleProvider, db, signInWithRedirect, getRedirectResult, signOut } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  increment, 
  onSnapshot,
  deleteDoc
} from 'firebase/firestore';
import { AlertTriangle, X, ExternalLink, ShieldAlert } from 'lucide-react';

export default function App() {
  // Navigation View State
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'profile' | 'registry' | 'admin' | 'checkout'>(() => {
    const isBypass = localStorage.getItem('sahaara_sandbox_bypass') === 'true';
    return isBypass ? 'dashboard' : 'landing';
  });

  // Role Simulator state ('donor' | 'admin')
  const [userRole, setUserRole] = useState<'donor' | 'admin'>(() => {
    const storedRole = localStorage.getItem('sahaara_sandbox_bypass_role');
    return (storedRole === 'admin' || storedRole === 'donor') ? storedRole : 'donor';
  });

  // Interactive Live Campaigns State
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);

  // Failsafe tracker for deleted campaign IDs to guarantee instant, permanent client-side & map synchronization
  const [deletedCampaignIds, setDeletedCampaignIds] = useState<string[]>([]);

  // Filter out any locally deleted campaigns at render time
  const visibleCampaigns = campaigns.filter(c => !deletedCampaignIds.includes(c.id));

  // Selected Campaign for Checkout View
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  // Authentication Mock Session
  const [session, setSession] = useState<UserSession>(() => {
    const isBypass = localStorage.getItem('sahaara_sandbox_bypass') === 'true';
    if (isBypass) {
      const storedRole = localStorage.getItem('sahaara_sandbox_bypass_role') || 'donor';
      return storedRole === 'admin' ? {
        email: 'admin@hospital.com',
        name: 'Dr. Admin',
        avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200',
        role: 'admin'
      } : {
        email: 'donor@demo.com',
        name: 'Public User',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        role: 'donor'
      };
    }
    return {
      email: null,
      name: null,
      avatarUrl: null
    };
  });

  // Authentication error state for actionable domain-unauthorized debugging
  const [authError, setAuthError] = useState<string | null>(null);

  // Organ Pledge Data State
  const [pledge, setPledge] = useState<OrganPledge>(() => {
    const isBypass = localStorage.getItem('sahaara_sandbox_bypass') === 'true';
    return {
      fullName: isBypass ? 'Test Developer' : '',
      bloodType: 'O+',
      email: isBypass ? 'dev@saharaconnect.org' : '',
      phoneNumber: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      pledgedOrgans: {
        kidney: false,
        liver: false,
        heart: false,
        lungs: false,
        corneas: false,
        pancreas: false,
        tissues: false
      },
      donorCardId: isBypass ? `SC-DONOR-${Math.floor(100000 + Math.random() * 900000)}` : undefined
    };
  });

  // Handle Firebase redirect results on mount
  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result && result.user) {
          console.log("Logged in via redirection successfully:", result.user.email);
        }
      })
      .catch((err: any) => {
        console.error("Error handling Google Auth redirect result:", err);
        if (err.code === 'auth/unauthorized-domain' || (err.message && err.message.includes('auth/unauthorized-domain'))) {
          setAuthError('unauthorized-domain');
        } else {
          setAuthError(err.message || 'Authentication error received.');
        }
      });
  }, []);

  // Real-time Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        localStorage.removeItem('sahaara_sandbox_bypass');
        const loggedUser: UserSession = {
          email: user.email,
          name: user.displayName,
          avatarUrl: user.photoURL
        };
        setSession(loggedUser);
        
        // Fetch existing pledge from Firestore if it exists
        if (user.email) {
          const docRef = doc(db, 'users', user.email);
          try {
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
              setPledge(docSnap.data() as OrganPledge);
            } else {
              // Create default pledge for new user
              setPledge({
                fullName: user.displayName || '',
                bloodType: 'O+',
                email: user.email || '',
                phoneNumber: '',
                emergencyContactName: '',
                emergencyContactPhone: '',
                pledgedOrgans: {
                  kidney: false,
                  liver: false,
                  heart: false,
                  lungs: false,
                  corneas: false,
                  pancreas: false,
                  tissues: false
                },
                donorCardId: `SC-DONOR-${Math.floor(100000 + Math.random() * 900000)}`
              });
            }
          } catch (err) {
            console.error("Error loading user pledge data:", err);
          }
        }
      } else {
        const isBypass = localStorage.getItem('sahaara_sandbox_bypass') === 'true';
        if (!isBypass) {
          setSession({
            email: null,
            name: null,
            avatarUrl: null
          });
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-time Firestore Campaigns Subscription
  useEffect(() => {
    const campaignsCol = collection(db, 'campaigns');
    
    // Subscribe to realtime updates
    const unsubscribe = onSnapshot(campaignsCol, async (snapshot) => {
      if (snapshot.empty) {
        // Seed database if it is brand new & empty
        console.log("Firestore 'campaigns' empty. Seeding INITIAL_CAMPAIGNS...");
        for (const camp of INITIAL_CAMPAIGNS) {
          try {
            await setDoc(doc(db, 'campaigns', camp.id), camp);
          } catch (err) {
            console.error("Error seeding campaign:", err);
          }
        }
      } else {
        const campsList: Campaign[] = [];
        snapshot.forEach((doc) => {
          campsList.push(doc.data() as Campaign);
        });
        
        // Sort campaigns by createdAt desc, fall back to id desc
        campsList.sort((a, b) => {
          const dateA = new Date(a.createdAt || '').getTime();
          const dateB = new Date(b.createdAt || '').getTime();
          if (dateA !== dateB) {
            return dateB - dateA;
          }
          return b.id.localeCompare(a.id);
        });
        
        setCampaigns(campsList);
      }
    }, (error) => {
      console.error("Error with campaigns subscription:", error);
    });

    return () => unsubscribe();
  }, []);

  // Action: Sandbox Bypass Login trigger (to bypass cross-origin browser iframe limits)
  const handleBypassLogin = (role: 'donor' | 'admin') => {
    setAuthError(null);
    localStorage.setItem('sahaara_sandbox_bypass', 'true');
    localStorage.setItem('sahaara_sandbox_bypass_role', role);
    
    const mockUser: UserSession = role === 'admin' ? {
      email: 'admin@hospital.com',
      name: 'Dr. Admin',
      avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200',
      role: 'admin'
    } : {
      email: 'donor@demo.com',
      name: 'Public User',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
      role: 'donor'
    };
    
    setSession(mockUser);
    setUserRole(role);
    setPledge(prev => ({
      ...prev,
      fullName: mockUser.name || '',
      email: mockUser.email || '',
      donorCardId: prev.donorCardId || `SC-DONOR-${Math.floor(100000 + Math.random() * 900000)}`
    }));
    setCurrentView('dashboard');
  };

  // Action: Map old Google Auth login trigger to Sandbox Bypass as well, fully avoiding the 403 error page anywhere in the app
  const handleMockLogin = () => {
    handleBypassLogin('donor');
  };

  // Action: Logout
  const handleLogout = async () => {
    try {
      localStorage.removeItem('sahaara_sandbox_bypass');
      localStorage.removeItem('sahaara_sandbox_bypass_role');
      await signOut(auth);
      setSession({
        email: null,
        name: null,
        avatarUrl: null
      });
      setUserRole('donor');
      // Reset view to landing on logout
      setCurrentView('landing');
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  // Action: Increment donation inside Firestore
  const handleDonate = async (campaignId: string, amount: number) => {
    try {
      const campRef = doc(db, 'campaigns', campaignId);
      await updateDoc(campRef, {
        amountRaised: increment(amount),
        donorCount: increment(1)
      });
    } catch (err) {
      console.error("Error updating donation in Firestore:", err);
    }
  };

  // Action: Adding new campaign directly into Firestore
  const handleAddCampaign = async (newCamp: Omit<Campaign, 'id' | 'amountRaised' | 'donorCount' | 'creatorEmail' | 'createdAt'>) => {
    const newId = `camp_${Date.now()}`;
    
    // Geocoding dictionary matching the exact user requirements
    const HOSPITAL_LOCATIONS: Record<string, { lat: number; lng: number }> = {
      "Manipal Hospital, HAL Road": { lat: 12.9592, lng: 77.6444 },
      "Apollo Hospitals, Jayanagar": { lat: 12.9250, lng: 77.5938 },
      "Fortis Hospital, Bannerghatta": { lat: 12.8943, lng: 77.5980 },
      "Aster CMI, Hebbal": { lat: 13.0416, lng: 77.5942 }
    };

    const coords = HOSPITAL_LOCATIONS[newCamp.hospitalName] || { lat: 12.9592, lng: 77.6444 };

    const formatted: Campaign = {
      ...newCamp,
      id: newId,
      amountRaised: 0,
      donorCount: 0,
      creatorEmail: session.email || 'anonymous@college.edu',
      createdAt: new Date().toISOString().split('T')[0],
      latitude: coords.lat,
      longitude: coords.lng
    };

    try {
      await setDoc(doc(db, 'campaigns', newId), formatted);
    } catch (err) {
      console.error("Error adding campaign to Firestore:", err);
    }
  };

  // Action: Delete campaign directly from Firestore
  const handleDeleteCampaign = async (campaignId: string) => {
    // 1. Correct State Mutation: Update local campaigns list immediately to guarantee instant reaction
    setCampaigns(prev => prev.filter(c => c.id !== campaignId));
    
    // 2. Failsafe: Track deleted IDs locally to protect against real-time onSnapshot sync lags or failures
    setDeletedCampaignIds(prev => [...prev, campaignId]);

    // 3. Trigger Firestore document deletion
    try {
      const campRef = doc(db, 'campaigns', campaignId);
      await deleteDoc(campRef);
    } catch (err) {
      console.error("Error deleting campaign from Firestore:", err);
    }
  };

  // Action: Save Pledged organ choices
  const handleSavePledge = (updatedPledge: OrganPledge) => {
    setPledge(updatedPledge);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar 
        currentView={currentView} 
        setView={setCurrentView} 
        session={session} 
        onLogout={handleLogout}
        onMockLogin={handleMockLogin}
        userRole={userRole}
        onChangeRole={(role) => {
          setUserRole(role);
          if (role === 'donor' && currentView === 'admin') {
            setCurrentView('dashboard');
          }
        }}
      />

      <AnimatePresence>
        {authError === 'unauthorized-domain' && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-amber-50 border-b border-amber-200 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
              <div className="flex items-start justify-between flex-wrap md:flex-nowrap gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg text-amber-800 shrink-0 mt-0.5">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-amber-900 text-sm md:text-base">
                      Firebase Google Auth: Authorized Domain Action Required
                    </h4>
                    <p className="mt-1 text-xs md:text-sm text-amber-800 leading-relaxed">
                      Google OAuth requires the sandbox domains to be whitelisted under your Firebase Console's Authorized Domains list. Under 
                      <strong className="mx-1 text-amber-950 font-semibold">Authentication &gt; Settings &gt; Authorized Domains</strong>, 
                      please whitelist the following domains so Google signs in inside the live preview:
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center px-2 py-1 rounded bg-amber-150 border border-amber-300 font-mono text-xs text-amber-950 select-all cursor-pointer" title="Click to copy">
                        {window.location.hostname}
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded bg-amber-150 border border-amber-300 font-mono text-xs text-amber-950 select-all cursor-pointer" title="Click to copy">
                        ais-pre-ehp2iehydxj6cno7jtcsbz-1059504634769.asia-southeast1.run.app
                      </span>
                      <span className="inline-flex items-center px-2 py-1 rounded bg-amber-150 border border-amber-300 font-mono text-xs text-amber-950 select-all cursor-pointer" title="Click to copy">
                        sahaara-connect.web.app
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 self-center shrink-0">
                  <a 
                    href="https://console.firebase.google.com/project/sahaara-connect/authentication/settings" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-md text-xs font-semibold shadow-sm transition"
                  >
                    Configure Auth
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button 
                    onClick={() => setAuthError(null)} 
                    className="p-1 rounded-full hover:bg-amber-200 text-amber-800 transition"
                    title="Dismiss"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {authError && authError !== 'unauthorized-domain' && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-rose-50 border-b border-rose-200 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="h-5 w-5 text-rose-600" />
                  <p className="text-xs md:text-sm text-rose-800 font-medium">
                    {authError}
                  </p>
                </div>
                <button 
                  onClick={() => setAuthError(null)} 
                  className="p-1 rounded-full hover:bg-rose-100 text-rose-800 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            {currentView === 'landing' && (
              <LandingPage 
                session={session} 
                setView={setCurrentView} 
                onBypassLogin={handleBypassLogin}
              />
            )}

            {currentView === 'dashboard' && (
              <DashboardFeed 
                campaigns={visibleCampaigns} 
                session={session} 
                userRole={userRole}
                onDonate={handleDonate} 
                onAddCampaign={handleAddCampaign} 
                onMockLogin={handleMockLogin} 
                onDonateStart={(campaign) => {
                  setSelectedCampaign(campaign);
                  setCurrentView('checkout');
                }}
                onDeleteCampaign={handleDeleteCampaign}
              />
            )}

            {currentView === 'checkout' && selectedCampaign && (
              <PaymentCheckout 
                campaign={selectedCampaign}
                onDonate={handleDonate}
                onCancel={() => {
                  setSelectedCampaign(null);
                  setCurrentView('dashboard');
                }}
              />
            )}

            {currentView === 'profile' && (
              <OrganPledgePage 
                session={session} 
                pledge={pledge}
                onSavePledge={handleSavePledge}
                onMockLogin={handleMockLogin}
              />
            )}

            {currentView === 'registry' && (
              <OrganRegistry sessionEmail={session.email} />
            )}

            {currentView === 'admin' && (
              <AdminPortal
                onAddCampaign={handleAddCampaign}
                setView={setCurrentView}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
