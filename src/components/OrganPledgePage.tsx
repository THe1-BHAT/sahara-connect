import React, { useState, useEffect } from 'react';
import { OrganPledge, UserSession } from '../types';
import { BLOOD_TYPES } from '../mockData';
import { db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { 
  Heart, 
  ShieldCheck, 
  QrCode, 
  User, 
  Phone, 
  Droplet, 
  Clipboard, 
  Save, 
  Sparkles, 
  Printer, 
  Info,
  CheckCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

interface OrganPledgePageProps {
  session: UserSession;
  pledge: OrganPledge;
  onSavePledge: (updatedPledge: OrganPledge) => void;
  onMockLogin: () => void;
}

export default function OrganPledgePage({ session, pledge, onSavePledge, onMockLogin }: OrganPledgePageProps) {
  // Local form state initialized by prop
  const [fullName, setFullName] = useState(pledge.fullName || session.name || '');
  const [bloodType, setBloodType] = useState(pledge.bloodType || BLOOD_TYPES[0]);
  const [email, setEmail] = useState(pledge.email || session.email || '');
  const [phoneNumber, setPhoneNumber] = useState(pledge.phoneNumber || '');
  const [emergencyContactName, setEmergencyContactName] = useState(pledge.emergencyContactName || '');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(pledge.emergencyContactPhone || '');
  const [customNotes, setCustomNotes] = useState(pledge.customNotes || '');
  
  // Organ selection state
  const [organs, setOrgans] = useState(pledge.pledgedOrgans);

  // Status message
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Sync state if session changes
  useEffect(() => {
    if (session.name && !fullName) setFullName(session.name);
    if (session.email && !email) setEmail(session.email);
  }, [session]);

  // Load existing pledge details from Firestore when view mounts with user session
  useEffect(() => {
    if (!session.email) return;

    const fetchPledgeDetails = async () => {
      try {
        const docRef = doc(db, 'users', session.email);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const fetchedData = docSnap.data() as OrganPledge;
          if (fetchedData) {
            setFullName(fetchedData.fullName || session.name || '');
            setBloodType(fetchedData.bloodType || 'O+');
            setEmail(fetchedData.email || session.email || '');
            setPhoneNumber(fetchedData.phoneNumber || '');
            setEmergencyContactName(fetchedData.emergencyContactName || '');
            setEmergencyContactPhone(fetchedData.emergencyContactPhone || '');
            setCustomNotes(fetchedData.customNotes || '');
            if (fetchedData.pledgedOrgans) {
              setOrgans(fetchedData.pledgedOrgans);
            }
            onSavePledge(fetchedData);
          }
        }
      } catch (error) {
        console.error("Error loading user preferences from Firestore:", error);
      }
    };

    fetchPledgeDetails();
  }, [session.email]);

  const handleOrganToggle = async (organKey: keyof OrganPledge['pledgedOrgans']) => {
    const updatedOrgans = {
      ...organs,
      [organKey]: !organs[organKey]
    };
    setOrgans(updatedOrgans);

    const completePledge: OrganPledge = {
      fullName,
      bloodType,
      email: email || session.email || '',
      phoneNumber,
      emergencyContactName,
      emergencyContactPhone,
      pledgedOrgans: updatedOrgans,
      customNotes,
      pledgedAt: new Date().toLocaleDateString(),
      donorCardId: pledge.donorCardId || `SC-DONOR-${Math.floor(100000 + Math.random() * 900000)}`
    };

    onSavePledge(completePledge);

    // Save choice directly to user document in Firestore
    if (session.email) {
      try {
        const docRef = doc(db, 'users', session.email);
        await setDoc(docRef, completePledge, { merge: true });
        setSaveStatus('Draft selection synced dynamically to Firestore!');
        setTimeout(() => setSaveStatus(null), 2500);
      } catch (error) {
        console.error("Error syncing selection toggle in Firestore:", error);
      }
    }
  };

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus(null);

    const completePledge: OrganPledge = {
      fullName,
      bloodType,
      email: email || session.email || '',
      phoneNumber,
      emergencyContactName,
      emergencyContactPhone,
      pledgedOrgans: organs,
      customNotes,
      pledgedAt: new Date().toLocaleDateString(),
      donorCardId: pledge.donorCardId || `SC-DONOR-${Math.floor(100000 + Math.random() * 900000)}`
    };

    onSavePledge(completePledge);

    if (session.email) {
      try {
        const docRef = doc(db, 'users', session.email);
        await setDoc(docRef, completePledge);
        setSaveStatus('Registry entry synced successfully. Your Digital Donor Card is active!');
      } catch (error) {
        console.error("Error saving registry in Firestore:", error);
        setSaveStatus('Error saving details to registry. Please try again.');
      }
    } else {
      setSaveStatus('Offline mode: Choices saved locally. Sign in to sync with Sahara Registry.');
    }

    setTimeout(() => {
      setSaveStatus(null);
    }, 4000);
  };

  // Helper lists for rendering pledged highlights
  const activeOrgansCount = Object.values(organs).filter(Boolean).length;
  const isAnyOrganPledged = activeOrgansCount > 0;

  // Simulate print or download callback
  const handlePrintCard = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Intro Banner */}
      <div className="bg-[#EDF2F7] border border-gray-200 rounded-2xl p-6 sm:p-8 mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center space-x-1.5 bg-[#2D3748] text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Organ Donor Registry Sandbox</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1A202C] tracking-tight">
            Emergency Profile & Organ Pledge
          </h1>
          <p className="text-sm text-gray-650 leading-relaxed font-light">
            Register your pledge, customize accessible physiological details, and generate a secure **Digital Medical emergency card** to carry in your phone wallet for emergency responders. 
          </p>
        </div>
        
        {/* Quick guidelines block */}
        <div className="p-4 bg-white border border-gray-200 rounded-xl max-w-xs space-y-2 text-xs shrink-0 shadow-xs">
          <p className="font-bold text-[#2D3748] flex items-center gap-1.5">
            <Info className="w-4 h-4 text-[#2D3748]" />
            <span>Why register?</span>
          </p>
          <p className="text-gray-500 font-light leading-relaxed">
            In medical crises, rapid access to blood grouping and immediate donor intent verification can compress surgery triage timelines by up to 45 minutes.
          </p>
        </div>
      </div>

      {!session.email ? (
        /* Login Required State for Registry */
        <div className="bg-white rounded-2xl border border-gray-200 p-8 sm:p-12 text-center max-w-xl mx-auto shadow-xl space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-[#2D3748] mx-auto border border-gray-100">
            <QrCode className="w-8 h-8 animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-gray-900">Secure Organ Pledge Portal</h2>
            <p className="text-sm text-gray-500 leading-relaxed max-w-sm mx-auto">
              Please sign in with your mock university Google credentials to unlock, edit, and print your validated medical emergency donor card.
            </p>
          </div>

          <button
            onClick={onMockLogin}
            className="inline-flex items-center space-x-2 bg-[#2D3748] hover:bg-slate-800 text-white px-8 py-3.5 rounded-2xl text-sm font-bold transition-all shadow-md cursor-pointer"
            id="register-login-btn"
          >
            <span>Unlock My Digital Donor Wallet</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Logged In Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Register Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <form onSubmit={handleSaveSubmit} className="space-y-6">
              
              <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Clipboard className="w-5 h-5 text-[#2D3748]" />
                  <span>Registry Demographics & Selections</span>
                </h2>
                <span className="text-[10px] bg-[#EDF2F7] text-[#2D3748] font-mono font-bold px-2.5 py-1 rounded">
                  Active Session Profile
                </span>
              </div>

              {saveStatus && (
                <div className="bg-slate-50 border border-gray-250 p-3.5 rounded-xl flex items-center space-x-2 text-xs font-semibold text-slate-800" id="save-pledge-status">
                  <CheckCircle className="w-5 h-5 text-teal-600 shrink-0" />
                  <span>{saveStatus}</span>
                </div>
              )}

              {/* Form elements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Full Pledgeholder Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rachel Green"
                      className="w-full bg-gray-50 border border-gray-200 focus:bg-white rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:border-[#2D3748]"
                      id="pledge-fullname"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Blood Group Selection *</label>
                  <div className="relative">
                    <Droplet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-500" />
                    <select
                      value={bloodType}
                      onChange={(e) => setBloodType(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:bg-white focus:border-[#2D3748] cursor-pointer"
                      id="pledge-bloodtype"
                    >
                      {BLOOD_TYPES.map(type => (
                        <option key={type} value={type}>{type} (Blood group)</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Pledger Contact Phone *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      required
                      placeholder="+1 (555) 019-2834"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 focus:bg-white rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:border-[#2D3748]"
                      id="pledge-phone"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Audit Notification Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50/70 border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-500 cursor-not-allowed"
                    disabled
                    id="pledge-email"
                  />
                  <p className="text-[10px] text-gray-400 font-mono">* Binds to verified session account</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Next of Kin / Contact Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Richard Green (Father)"
                    value={emergencyContactName}
                    onChange={(e) => setEmergencyContactName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-[#2D3748]"
                    id="pledge-kin-name"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Next of Kin Hotline Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 (555) 902-8833"
                    value={emergencyContactPhone}
                    onChange={(e) => setEmergencyContactPhone(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 focus:bg-white rounded-xl px-3 py-2 text-sm outline-none focus:border-[#2D3748]"
                    id="pledge-kin-phone"
                  />
                </div>
              </div>

              {/* Organ Selection Section */}
              <div className="space-y-3 pt-3 border-t border-gray-100">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Choose Organs & Tissues to Pledge</h3>
                  <p className="text-xs text-gray-400">Select which organs you consent to pledge in the event of brain-stem death clearance.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(Object.keys(organs) as Array<keyof OrganPledge['pledgedOrgans']>).map((key) => {
                    const isSelected = organs[key];
                    return (
                      <button
                        type="button"
                        key={key}
                        onClick={() => handleOrganToggle(key)}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-1.5 ${
                          isSelected 
                            ? 'bg-[#FFF5F5] border-[#E53E3E] text-slate-900 shadow-sm border-2' 
                            : 'bg-gray-100/50 border-gray-250 text-gray-500 hover:bg-gray-150'
                        }`}
                        id={`organ-toggle-${key}`}
                      >
                        <Heart className={`w-4 h-4 ${isSelected ? 'fill-[#E53E3E] text-[#E53E3E]' : 'text-gray-400'}`} />
                        <span className="text-xs font-semibold capitalize tracking-tight">{key}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Special medical instructions / Allergies */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-gray-700">Special Clinical Instructions / Medical Allergies</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Allergic to Penicillin. Type 1 Diabetic. Carrying standard asthma inhaler..."
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs focus:bg-white focus:border-emerald-500 outline-none resize-none leading-relaxed"
                  id="pledge-notes"
                />
              </div>

              {/* Compliance & Consent Agreement */}
              <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-100 text-xs text-amber-900 leading-relaxed space-y-1 font-light">
                <p className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>Sandbox Legal Consensus Guidelines</span>
                </p>
                <p>
                  By clicking save, you authorize Sahara Connect to compile your blood group, emergency contact numbers, and organ preferences into a secure in-memory dashboard and printable wallet layout. In actual implementations, this binds to regional organ donation network logs (such as UNOS).
                </p>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-[#2D3748] hover:bg-slate-800 text-white px-6 py-3 rounded-xl text-sm font-bold shadow-md cursor-pointer transition-transform"
                  id="btn-save-pledge"
                >
                  <Save className="w-4.5 h-4.5" />
                  <span>Sync & Save Digital Card</span>
                </button>
              </div>

            </form>
          </div>

          {/* Right Column: Digital Wallet Card Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div className="sticky top-24 space-y-5">
              
              <div className="text-center lg:text-left">
                <h3 className="text-sm font-bold text-gray-900">Your Live Digital Donor Card</h3>
                <p className="text-xs text-gray-500">Updates dynamically based on demographic parameters</p>
              </div>

              {/* Wallet Card Body */}
              <div 
                className="bg-gradient-to-br from-[#2D3748] via-slate-800 to-[#1A202C] text-white rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col justify-between aspect-video min-h-[240px] border border-slate-700"
                id="digital-wallet-card"
              >
                {/* Background graphic flare */}
                <div className="absolute top-0 right-0 w-44 h-44 rounded-full bg-slate-100/5 blur-2xl pointer-events-none" />
                <div className="absolute bottom-[-10%] left-[-20%] w-60 h-60 rounded-full bg-slate-100/10 blur-3xl pointer-events-none animate-pulse" />

                {/* Card Top Row */}
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex items-center space-x-2">
                    <div className="bg-white/10 p-2 rounded-xl">
                      <Heart className="w-5 h-5 text-rose-300 fill-rose-300" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold tracking-widest uppercase">Sahara Connect</h4>
                      <p className="text-[7.5px] font-mono tracking-widest text-slate-300 uppercase font-semibold">Organ Donor Registry Card</p>
                    </div>
                  </div>

                  {/* Blood Group Highlight Card Badge */}
                  <div className="bg-white/10 backdrop-blur-xs text-white border border-white/20 rounded-2xl px-3 py-1 text-center shrink-0">
                    <span className="block text-[8px] font-mono tracking-widest uppercase text-emerald-200">Blood</span>
                    <span className="text-lg font-bold font-mono text-center leading-none text-rose-300">{bloodType}</span>
                  </div>
                </div>

                {/* Card Middle Row: Name & ID info */}
                <div className="my-4 relative z-10">
                  <span className="block text-[8.5px] uppercase font-mono tracking-widest text-emerald-100 font-semibold">Consent Holder</span>
                  <span className="text-lg font-extrabold tracking-tight truncate block mb-1">
                    {fullName || 'Awaiting Input...'}
                  </span>
                  
                  <div className="grid grid-cols-2 gap-4 text-left">
                    <div>
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-emerald-100">National Card Ref</span>
                      <span className="text-[10.5px] font-mono font-bold tracking-wider">{pledge.donorCardId || 'SC-DONOR-PENDING'}</span>
                    </div>
                    <div>
                      <span className="block text-[8px] font-mono uppercase tracking-widest text-emerald-100">Hotline Emergency</span>
                      <span className="text-[10.5px] font-mono font-bold">{emergencyContactPhone || 'Kin Phone Needed'}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer: Registered organs list */}
                <div className="mt-2 pt-2 border-t border-emerald-500/40 flex justify-between items-center relative z-10 text-[9px]">
                  <div className="flex-1 overflow-hidden">
                    <span className="block text-[8px] font-mono uppercase text-emerald-200">Pledged Triage</span>
                    <span className="font-sans font-semibold tracking-wide truncate block">
                      {isAnyOrganPledged 
                        ? (Object.keys(organs) as Array<keyof OrganPledge['pledgedOrgans']>)
                            .filter(k => organs[k])
                            .map(k => k.toLocaleUpperCase())
                            .join(', ')
                        : 'NO ORGANS PLEDGED YET'
                      }
                    </span>
                  </div>

                  {/* Tiny scanned micro QR icon style */}
                  <div className="bg-white text-emerald-950 p-1.5 rounded-lg ml-3 shadow-sm flex items-center justify-center">
                    <QrCode className="w-5 h-5 shrink-0" />
                  </div>
                </div>
              </div>

              {/* QR Scanner Display Overlay & Detail List */}
              <div className="bg-white rounded-3xl border border-gray-100 p-5 shadow-xs space-y-4">
                <div className="flex items-start space-x-3 text-xs leading-relaxed text-gray-650">
                  <QrCode className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-gray-900 mb-0.5">Automated First-Responder Portal</h4>
                    <p className="text-gray-500">
                      Emergency paramedics can scan this card in crisis conditions to retrieve blood grouping values, Next of Kin hotline, and critical pre-existing medical allergy statements.
                    </p>
                  </div>
                </div>

                {/* Custom details summary check */}
                <div className="space-y-2 border-t border-gray-50 pt-3 font-mono text-[11px] text-gray-600">
                  <div className="flex justify-between">
                    <span>Emergency Kin Contacts:</span>
                    <span className="text-gray-900 font-semibold">{emergencyContactName || 'None'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Special Allergies:</span>
                    <span className="text-gray-900 text-right truncate max-w-[200px]" title={customNotes}>{customNotes || 'No known clinical allergies'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Validation Timestamp:</span>
                    <span className="text-gray-500">{pledge.pledgedAt || new Date().toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handlePrintCard}
                    className="w-full inline-flex items-center justify-center space-x-2 bg-gray-50 hover:bg-gray-100 text-gray-700 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 transition-colors cursor-pointer"
                    id="btn-print-donor"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Wallet Identity Card</span>
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>
      )}

    </div>
  );
}
