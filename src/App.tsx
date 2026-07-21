import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import DashboardFeed from './components/DashboardFeed';
import OrganPledgePage from './components/OrganPledgePage';
import AdminPortal from './components/AdminPortal';
import PaymentCheckout from './components/PaymentCheckout';
import { Campaign, Donation, OrganPledge, UserSession } from './types';
import { INITIAL_CAMPAIGNS, INITIAL_DONATIONS } from './mockData';
import { getHospitalCoords } from './hospitals';
import { motion, AnimatePresence } from 'motion/react';
import { auth, googleProvider, db, signInWithPopup, signInWithRedirect, getRedirectResult, signOut } from './firebase';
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

// Firebase identifiers surfaced in the auth-domain-unauthorized banner.
// Pulled from Vite env (VITE_FIREBASE_AUTH_DOMAIN / VITE_FIREBASE_PROJECT_ID)
// so the user can whitelist the right project on whatever environment they
// are running (localhost, Vercel preview, production).
const firebaseAuthDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? 'your-project.firebaseapp.com';
const firebaseProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID ?? 'your-project-id';

const mergeCampaigns = (dbCampaigns: Campaign[]) => {
  const merged = new Map<string, Campaign>();

  INITIAL_CAMPAIGNS.forEach((campaign) => {
    merged.set(campaign.id, campaign);
  });

  dbCampaigns.forEach((campaign) => {
    if (campaign?.id) {
      merged.set(campaign.id, campaign);
    }
  });

  return Array.from(merged.values()).sort((a, b) => {
    const dateA = new Date(a.createdAt || '').getTime();
    const dateB = new Date(b.createdAt || '').getTime();
    if (dateA !== dateB) {
      return dateB - dateA;
    }
    return b.id.localeCompare(a.id);
  });
};

export default function App() {
  // Navigation View State
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard' | 'profile' | 'admin' | 'checkout'>(() => 'landing');

  // When a protected view is requested while signed out, we trigger a
  // Google sign-in and then route here once the popup resolves. Using
  // currentView directly would force the user to the dashboard.
  const [postLoginView, setPostLoginView] = useState<'landing' | 'dashboard' | 'profile' | 'admin' | 'checkout' | null>(null);

  // Role Simulator state ('donor' | 'admin')
  const [userRole, setUserRole] = useState<'donor' | 'admin'>(() => 'donor');

  // Interactive Live Campaigns State
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);

  // Public donor wall — seeded from mockData, kept in sync via onSnapshot
  const [donations, setDonations] = useState<Donation[]>(INITIAL_DONATIONS);

  // Failsafe tracker for deleted campaign IDs to guarantee instant, permanent client-side & map synchronization
  const [deletedCampaignIds, setDeletedCampaignIds] = useState<string[]>([]);

  // Filter out any locally deleted campaigns at render time
  const visibleCampaigns = campaigns.filter(c => !deletedCampaignIds.includes(c.id));

  // Selected Campaign for Checkout View
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  // Authentication Mock Session
  const [session, setSession] = useState<UserSession>(() => ({
    email: null,
    name: null,
    avatarUrl: null
  }));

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
        
        if (user.email) {
          try {
            const userDocRef = doc(db, 'users', user.email);
            await setDoc(userDocRef, {
              id: user.uid,
              provider: 'google',
              googleId: user.uid,
              email: user.email,
              name: user.displayName || user.email,
              picture: user.photoURL || '',
              updatedAt: new Date().toISOString(),
            }, { merge: true });
          } catch (err) {
            console.error('Error saving Google user profile:', err);
          }
        }
        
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
        setSession({
          email: null,
          name: null,
          avatarUrl: null
        });
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const storedGoogleUser = localStorage.getItem('sahaara_google_user');
    if (storedGoogleUser) {
      try {
        const parsed = JSON.parse(storedGoogleUser) as UserSession;
        setSession(parsed);
      } catch {
        localStorage.removeItem('sahaara_google_user');
      }
    }

    const handleGoogleAuthSuccess = (event: Event) => {
      const customEvent = event as CustomEvent<UserSession>;
      setSession(customEvent.detail);
    };

    window.addEventListener('auth:google-success', handleGoogleAuthSuccess as EventListener);
    return () => window.removeEventListener('auth:google-success', handleGoogleAuthSuccess as EventListener);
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

        setCampaigns(mergeCampaigns(campsList));
      }
    }, (error) => {
      console.error("Error with campaigns subscription:", error);
    });

    return () => unsubscribe();
  }, []);

  const handlePortalGoogleLogin = async (role: 'donor' | 'admin' = 'donor') => {
    setAuthError(null);
    setUserRole(role);
    localStorage.removeItem('sahaara_sandbox_bypass');
    localStorage.removeItem('sahaara_sandbox_bypass_role');

    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        // Honor a pending destination (e.g. user clicked "Register Organ Pledge"
        // while signed out). Default to the dashboard.
        setCurrentView(postLoginView ?? 'dashboard');
        setPostLoginView(null);
      }
    } catch (err: any) {
      console.error('Google sign-in failed:', err);
      setPostLoginView(null);
      if (err.code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked. Please allow popups for this site and try again.');
      } else {
        setAuthError(err.message || 'Google sign-in failed.');
      }
    }
  };

  // Called by buttons that need the user to be signed in (e.g. "Register
  // Organ Pledge" on the landing page). If already signed in, just
  // navigate. Otherwise, queue the destination and trigger sign-in.
  const handleProtectedNavigation = (
    destination: 'profile' | 'admin',
    role: 'donor' | 'admin' = 'donor'
  ) => {
    if (session.email) {
      setCurrentView(destination);
      return;
    }
    setPostLoginView(destination);
    void handlePortalGoogleLogin(role);
  };

  const handleBypassLogin = (role: 'donor' | 'admin' = 'donor') => {
    void handlePortalGoogleLogin(role);
  };

  const handleMockLogin = () => {
    void handlePortalGoogleLogin('donor');
  };

  // Action: Logout
  const handleLogout = async () => {
    // Clear local session mirrors first so the UI flips to signed-out
    // state immediately, even if the Firebase call below hangs.
    localStorage.removeItem('sahaara_sandbox_bypass');
    localStorage.removeItem('sahaara_sandbox_bypass_role');
    localStorage.removeItem('sahaara_google_user');
    setSession({
      email: null,
      name: null,
      avatarUrl: null
    });
    setUserRole('donor');
    setCurrentView('landing');

    try {
      await signOut(auth);
    } catch (err) {
      console.error("Error signing out of Firebase:", err);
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
    const coords = getHospitalCoords(newCamp.hospitalName);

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

  const isAuthenticated = Boolean(session.email || localStorage.getItem('sahaara_sandbox_bypass') === 'true');
  const isProtectedView = currentView === 'admin' || currentView === 'profile';
  const effectiveView = isProtectedView && !isAuthenticated ? 'landing' : currentView;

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
                        {firebaseAuthDomain}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 self-center shrink-0">
                  <a
                    href={`https://console.firebase.google.com/project/${firebaseProjectId}/authentication/settings`}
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
            key={effectiveView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            {effectiveView === 'landing' && (
              <LandingPage
                session={session}
                setView={setCurrentView}
                onNavigateProtected={handleProtectedNavigation}
                onBypassLogin={handleBypassLogin}
              />
            )}

            {effectiveView === 'dashboard' && (
              <DashboardFeed 
                campaigns={visibleCampaigns} 
                session={session} 
                userRole={userRole}
                onDonate={handleDonate} 
                onAddCampaign={handleAddCampaign} 
                onMockLogin={handleMockLogin} 
                onDonateStart={(campaign) => {
                  if (!session.email) {
                    handleMockLogin();
                    return;
                  }
                  setSelectedCampaign(campaign);
                  setCurrentView('checkout');
                }}
                onDeleteCampaign={handleDeleteCampaign}
              />
            )}

            {effectiveView === 'checkout' && selectedCampaign && (
              <PaymentCheckout 
                campaign={selectedCampaign}
                isAuthenticated={Boolean(session.email)}
                onRequireLogin={handleMockLogin}
                onDonate={handleDonate}
                onCancel={() => {
                  setSelectedCampaign(null);
                  setCurrentView('dashboard');
                }}
              />
            )}

            {effectiveView === 'profile' && (
              <OrganPledgePage
                session={session}
                pledge={pledge}
                onSavePledge={handleSavePledge}
                onMockLogin={handleMockLogin}
              />
            )}

            {effectiveView === 'admin' && (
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
