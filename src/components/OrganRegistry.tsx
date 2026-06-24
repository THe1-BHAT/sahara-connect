import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  ShieldCheck, 
  User, 
  Phone, 
  Droplet, 
  Check, 
  Info, 
  Sparkles, 
  CheckSquare, 
  Square,
  Download,
  Share2,
  QrCode,
  Calendar,
  Lock,
  ArrowRight,
  ExternalLink,
  RefreshCw,
  Award
} from 'lucide-react';

interface OrganRegistryProps {
  sessionEmail: string | null;
}

export default function OrganRegistry({ sessionEmail }: OrganRegistryProps) {
  // Form fields
  const [fullName, setFullName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [kinPhone, setKinPhone] = useState('');

  // Checkboxes for organs
  const [organs, setOrgans] = useState({
    kidneys: false,
    heart: false,
    corneas: false,
    liver: false,
    lungs: false,
  });

  // Success and card states
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [donorId, setDonorId] = useState('');
  const [pledgeDate, setPledgeDate] = useState('');

  // Interactive buttons states
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'processing' | 'completed'>('idle');
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied'>('idle');

  // Toggle single organ
  const handleOrganToggle = (key: keyof typeof organs) => {
    setOrgans((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Master All Organs Toggle helper
  const isAllSelected = Object.values(organs).every(Boolean);

  const handleAllOrgansToggle = () => {
    const nextState = !isAllSelected;
    setOrgans({
      kidneys: nextState,
      heart: nextState,
      corneas: nextState,
      liver: nextState,
      lungs: nextState,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate simulated Donor ID and Timestamp
    const randomId = `SAHARA-${Math.floor(1000 + Math.random() * 9000)}`;
    const formattedDate = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    setDonorId(randomId);
    setPledgeDate(formattedDate);
    setIsSubmitted(true);
    setDownloadStatus('idle');
    setShareStatus('idle');
  };

  const handleResetForm = () => {
    setFullName('');
    setBloodGroup('O+');
    setKinPhone('');
    setOrgans({
      kidneys: false,
      heart: false,
      corneas: false,
      liver: false,
      lungs: false,
    });
    setIsSubmitted(false);
  };

  // Simulated Download Trigger
  const handleDownloadCard = () => {
    if (downloadStatus !== 'idle') return;
    setDownloadStatus('processing');
    
    setTimeout(() => {
      setDownloadStatus('completed');
    }, 1800);
  };

  // Simulated Share Trigger
  const handleShareCard = () => {
    setShareStatus('copied');
    
    // Copy a simulated URL
    navigator.clipboard?.writeText(`https://sahaara.connect/verify/donor/${donorId}`).catch(() => {});

    setTimeout(() => {
      setShareStatus('idle');
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10" id="organ-registry-root">
      
      {/* Intro Header */}
      <div className="bg-gradient-to-r from-rose-50 to-red-50 border border-rose-100 rounded-3xl p-6 sm:p-8 mb-10 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />
        
        <div className="space-y-2 max-w-xl relative">
          <div className="inline-flex items-center space-x-1.5 bg-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm shadow-rose-200">
            <Heart className="w-3.5 h-3.5 fill-white text-rose-100" />
            <span>National Organ Registry Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Consent Organ Pledge Registry
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed font-light">
            Sahaara Connect's integrated pledge registry enables medical professionals to verify organ donation consent immediately in critical, life-saving triage windows.
          </p>
        </div>
        
        {/* Quick statistics/info block */}
        <div className="p-4 bg-white/80 backdrop-blur-xs border border-rose-100 rounded-2xl max-w-xs space-y-1.5 text-xs shrink-0 shadow-xs">
          <p className="font-bold text-slate-900 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-rose-600" />
            <span>Lifesaving Impact</span>
          </p>
          <p className="text-slate-500 leading-relaxed font-light">
            A single organ donor can save up to 8 lives and restore sight to over 75 individuals. Join thousands of registered citizens today.
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isSubmitted ? (
          /* SUCCESS SCREEN WITH THE DIGITAL DONOR CARD */
          <motion.div
            key="success-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
            id="registry-success-container"
          >
            {/* Top confirmation banner */}
            <div className="bg-emerald-50 border border-emerald-150 rounded-2xl p-4 flex items-center justify-between gap-4 max-w-2xl mx-auto">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Consent Pledge Registered</h3>
                  <p className="text-xs text-slate-500">Your donor identity record has been activated in the sandbox ledger.</p>
                </div>
              </div>
              <div className="hidden sm:block text-right">
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-md">
                  ACTIVE REGISTRY
                </span>
              </div>
            </div>

            {/* DIGITAL DONOR CARD CONTAINER */}
            <div className="flex flex-col items-center justify-center">
              
              {/* THE PHYSICAL-STYLE MEDICAL ID CARD */}
              <div 
                className="w-full max-w-md aspect-[1.586/1] rounded-3xl relative overflow-hidden text-white shadow-2xl transition-all duration-300 hover:shadow-rose-500/10 hover:scale-[1.02] border border-rose-500/20"
                id="digital-donor-id-card"
                style={{
                  background: 'linear-gradient(135deg, #1e1b4b 0%, #111827 50%, #4c0519 100%)',
                }}
              >
                {/* Holographic glowing lines/shapes overlay */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(244,63,94,0.12),transparent_45%)]" />
                <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />
                
                {/* Thin top safety band */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-rose-600 to-rose-400" />

                {/* Card Inner Padding */}
                <div className="p-6 h-full flex flex-col justify-between relative z-10">
                  
                  {/* Header: Organization details & Emblem */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center shadow-md shadow-rose-900/50">
                        <Heart className="w-4 h-4 text-white fill-white animate-pulse" />
                      </div>
                      <div>
                        <h2 className="text-xs font-black tracking-wider text-rose-400 uppercase leading-none">
                          Sahaara Connect
                        </h2>
                        <span className="text-[8px] font-bold text-slate-400 tracking-widest uppercase block mt-1">
                          National Donor Registry
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end">
                      <span className="inline-flex items-center gap-1 bg-rose-500/10 border border-rose-500/30 text-rose-300 px-2 py-0.5 rounded-full text-[8px] font-bold tracking-wider uppercase">
                        <Award className="w-2.5 h-2.5 fill-rose-300/30 text-rose-300" />
                        <span>Registered Donor</span>
                      </span>
                      <span className="text-[7px] text-slate-500 uppercase tracking-widest mt-1">
                        Government Sandbox ID
                      </span>
                    </div>
                  </div>

                  {/* Body Content: Profile placeholder, Name, ID, Blood Type */}
                  <div className="grid grid-cols-12 gap-4 items-center my-auto">
                    
                    {/* Simulated avatar placeholder / Chip */}
                    <div className="col-span-3 flex flex-col items-center justify-center">
                      <div className="w-16 h-16 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden shadow-inner group">
                        <User className="w-8 h-8 text-slate-400" />
                        <div className="absolute bottom-0 left-0 right-0 bg-rose-950/80 text-[7px] font-black uppercase text-center text-rose-400 py-0.5 tracking-wider border-t border-rose-900/40">
                          VERIFIED
                        </div>
                      </div>
                    </div>

                    {/* Donor Meta Details */}
                    <div className="col-span-9 space-y-2">
                      <div>
                        <span className="text-[8px] text-slate-400 uppercase tracking-wider block leading-none mb-1">
                          Legal Holder Name
                        </span>
                        <h3 className="text-base font-extrabold text-white tracking-wide uppercase truncate">
                          {fullName || 'SAHAARA SUPPORTER'}
                        </h3>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[8px] text-slate-400 uppercase tracking-wider block leading-none mb-0.5">
                            Registry Reference
                          </span>
                          <span className="font-mono text-xs font-black text-rose-200 tracking-wider">
                            {donorId}
                          </span>
                        </div>

                        <div>
                          <span className="text-[8px] text-slate-400 uppercase tracking-wider block leading-none mb-0.5">
                            Pledge Registered
                          </span>
                          <span className="text-[10px] text-slate-300 font-semibold block leading-none mt-0.5">
                            {pledgeDate}
                          </span>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Footer Bar: Pledged list of organs & Blood Badge */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800/60">
                    
                    {/* Pledged organ micro tags */}
                    <div className="space-y-1">
                      <span className="text-[7px] text-slate-500 uppercase tracking-widest block leading-none">
                        Pledged Tissues & Organs
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(organs)
                          .filter(([_, active]) => active)
                          .map(([name]) => (
                            <span 
                              key={name} 
                              className="px-1.5 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded text-[7px] font-bold capitalize leading-none"
                            >
                              {name === 'corneas' ? 'Eyes/Corneas' : name}
                            </span>
                          ))}
                        {Object.values(organs).every(v => !v) && (
                          <span className="text-[8px] text-slate-400 italic">No specific organs selected</span>
                        )}
                      </div>
                    </div>

                    {/* Blood Group Highlight Badge */}
                    <div className="flex items-center gap-1.5 bg-rose-950/60 border border-rose-900/50 rounded-xl px-2.5 py-1 text-right shrink-0">
                      <Droplet className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
                      <div>
                        <span className="text-[7px] text-slate-500 uppercase block tracking-wider leading-none">
                          Blood Type
                        </span>
                        <span className="text-xs font-black text-white leading-none">
                          {bloodGroup}
                        </span>
                      </div>
                    </div>

                  </div>

                </div>
              </div>

              {/* INTERACTIVE ACTIONS HUB */}
              <div className="w-full max-w-md mt-8 space-y-4">
                
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Download ID Card Button */}
                  <button
                    onClick={handleDownloadCard}
                    disabled={downloadStatus === 'processing'}
                    className={`py-3.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 border cursor-pointer ${
                      downloadStatus === 'completed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-900 hover:bg-slate-950 text-white border-slate-800'
                    }`}
                    id="btn-download-donor-id"
                  >
                    {downloadStatus === 'idle' && (
                      <>
                        <Download className="w-4 h-4 text-rose-400" />
                        <span>Download ID Card</span>
                      </>
                    )}
                    {downloadStatus === 'processing' && (
                      <>
                        <div className="w-4 h-4 border-2 border-slate-400 border-t-white rounded-full animate-spin" />
                        <span>Exporting PDF...</span>
                      </>
                    )}
                    {downloadStatus === 'completed' && (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>ID Card Saved!</span>
                      </>
                    )}
                  </button>

                  {/* Share on WhatsApp Button */}
                  <button
                    onClick={handleShareCard}
                    className={`py-3.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 border cursor-pointer ${
                      shareStatus === 'copied'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                    id="btn-share-donor-id"
                  >
                    <Share2 className="w-4 h-4 text-teal-600" />
                    <span>{shareStatus === 'copied' ? 'Link Copied!' : 'Share on WhatsApp'}</span>
                  </button>

                </div>

                {/* Simulated notifications / toast logs */}
                <AnimatePresence>
                  {downloadStatus === 'completed' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-3 text-xs flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Simulated Download Success: High-resolution card layout has been exported to <strong>{donorId}.pdf</strong>.
                      </span>
                    </motion.div>
                  )}

                  {shareStatus === 'copied' && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-3 text-xs flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>
                        Copied secure digital sharing link to clipboard. Ready to paste!
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Return/Reset Button */}
                <div className="pt-2 text-center">
                  <button
                    onClick={handleResetForm}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition cursor-pointer bg-slate-50 hover:bg-slate-100 px-4 py-2.5 rounded-xl border border-slate-200/50"
                    id="btn-back-to-pledges"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Revoke / Edit Pledge Choices</span>
                  </button>
                </div>

              </div>

            </div>
          </motion.div>
        ) : (
          /* REGISTRATION FORM */
          <motion.div
            key="registration-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm"
            id="organ-registry-form-card"
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-rose-600" />
                  <span>Pledge Consent Form</span>
                </h2>
                <span className="text-[10px] bg-slate-50 text-slate-500 font-mono font-bold px-2.5 py-1 rounded-md border border-slate-100">
                  Sandbox Registry
                </span>
              </div>

              {/* Core Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Full Legal Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rachel Green"
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl pl-9 pr-4 py-2.5 text-xs outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all text-slate-900"
                      id="registry-fullname"
                    />
                  </div>
                </div>

                {/* Blood Group Dropdown */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Blood Group Selection *
                  </label>
                  <div className="relative">
                    <Droplet className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-500" />
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs outline-none focus:bg-white focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all text-slate-900 cursor-pointer"
                      id="registry-bloodgroup"
                    >
                      {['A+', 'B+', 'O+', 'O-', 'AB+', 'AB-', 'A-', 'B-'].map((group) => (
                        <option key={group} value={group}>{group} Group</option>
                      ))}
                    </select>
                  </div>
                </div>

              </div>

              {/* Emergency Contacts */}
              <div className="grid grid-cols-1 gap-5">
                
                {/* Kin Contact phone */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Emergency Contact / Next of Kin Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={kinPhone}
                      onChange={(e) => setKinPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl pl-9 pr-4 py-2.5 text-xs outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all text-slate-900 font-mono"
                      id="registry-kin-phone"
                    />
                  </div>
                </div>

              </div>

              {/* Checkboxes for Organs */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Pledged Organs & Tissues</h3>
                    <p className="text-[11px] text-slate-400">Select which organs you consent to pledge.</p>
                  </div>

                  {/* Master Switch Button */}
                  <button
                    type="button"
                    onClick={handleAllOrgansToggle}
                    className="inline-flex items-center space-x-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer self-start sm:self-auto bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors border border-rose-100/50"
                    id="btn-toggle-all-organs"
                  >
                    {isAllSelected ? (
                      <>
                        <CheckSquare className="w-4 h-4 shrink-0" />
                        <span>Deselect All</span>
                      </>
                    ) : (
                      <>
                        <Square className="w-4 h-4 shrink-0" />
                        <span>Select All Organs</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Grid of organ checkboxes */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
                  {[
                    { key: 'kidneys', label: 'Kidneys' },
                    { key: 'heart', label: 'Heart' },
                    { key: 'corneas', label: 'Eyes/Corneas' },
                    { key: 'liver', label: 'Liver' },
                    { key: 'lungs', label: 'Lungs' },
                  ].map(({ key, label }) => {
                    const isSelected = organs[key as keyof typeof organs];
                    return (
                      <button
                        type="button"
                        key={key}
                        onClick={() => handleOrganToggle(key as keyof typeof organs)}
                        className={`p-4 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-2 ${
                          isSelected 
                            ? 'bg-rose-50/50 border-rose-500 text-rose-900 shadow-xs font-bold' 
                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                        }`}
                        id={`registry-organ-${key}`}
                      >
                        <Heart className={`w-4 h-4 ${isSelected ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                        <span className="text-[11px] uppercase tracking-wide">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Simple disclaimer */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-[11px] text-slate-500 leading-relaxed font-light flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  By submitting this form, you confirm that your pledge choices represent your voluntary medical decision. Sandbox data is kept locally and stored for interactive preview.
                </span>
              </div>

              {/* Submit Pledge Action */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl py-3 text-xs font-bold uppercase tracking-wider transition shadow-md shadow-rose-100 hover:shadow-lg hover:shadow-rose-200 cursor-pointer"
                  id="btn-submit-pledge"
                >
                  Submit Organ Pledge
                </button>
              </div>

            </form>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
