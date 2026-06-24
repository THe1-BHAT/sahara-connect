import React, { useState } from 'react';
import { Campaign } from '../types';
import { ShieldAlert, ArrowLeft, PlusCircle, MapPin, Sparkles, Building, IndianRupee, UserCheck, CheckCircle2 } from 'lucide-react';

interface AdminPortalProps {
  onAddCampaign: (newCampaign: Omit<Campaign, 'id' | 'amountRaised' | 'donorCount' | 'creatorEmail' | 'createdAt'> & { latitude?: number; longitude?: number }) => void;
  setView: (view: 'landing' | 'dashboard' | 'profile' | 'registry' | 'admin') => void;
}

const HOSPITAL_LOCATIONS: Record<string, { lat: number; lng: number }> = {
  "Manipal Hospital, HAL Road": { lat: 12.9592, lng: 77.6444 },
  "Apollo Hospitals, Jayanagar": { lat: 12.9250, lng: 77.5938 },
  "Fortis Hospital, Bannerghatta": { lat: 12.8943, lng: 77.5980 },
  "Aster CMI, Hebbal": { lat: 13.0416, lng: 77.5942 }
};

export default function AdminPortal({ onAddCampaign, setView }: AdminPortalProps) {
  // Form State
  const [patientName, setPatientName] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Campaign['category']>('Critical Care');
  const [hospitalName, setHospitalName] = useState('Manipal Hospital, HAL Road');
  const [amountGoal, setAmountGoal] = useState('');
  const [description, setDescription] = useState('');
  const [urgent, setUrgent] = useState(true);
  
  // UI States
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!patientName.trim()) {
      setErrorMsg('Please enter the patient name.');
      return;
    }
    if (!title.trim()) {
      setErrorMsg('Please enter a short medical campaign title.');
      return;
    }
    if (!hospitalName.trim()) {
      setErrorMsg('Please select the hospital.');
      return;
    }
    const goalNum = parseFloat(amountGoal);
    if (isNaN(goalNum) || goalNum <= 0) {
      setErrorMsg('Please enter a valid funding target goal greater than 0.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Please enter an emergency description or diagnosis.');
      return;
    }

    const coords = HOSPITAL_LOCATIONS[hospitalName] || { lat: 12.9592, lng: 77.6444 };
    const finalLat = coords.lat;
    const finalLng = coords.lng;

    // Images corresponding to categories for realistic preview
    const categoryImages: Record<Campaign['category'], string> = {
      'Critical Care': 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600',
      'Cancer Care': 'https://images.unsplash.com/photo-1579684389782-64d84b5e901a?auto=format&fit=crop&q=80&w=600',
      'Accident & Trauma': 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600',
      'Surgery': 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&q=80&w=600',
      'Organ Transplant': 'https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&q=80&w=600'
    };

    onAddCampaign({
      title,
      patientName,
      category,
      hospitalName,
      description,
      amountGoal: goalNum,
      imageUrl: categoryImages[category],
      urgent,
      hospitalApproved: true,
      daysRemaining: 30,
      latitude: finalLat,
      longitude: finalLng
    });

    setSuccessMsg(true);
    
    // Reset fields
    setPatientName('');
    setTitle('');
    setCategory('Critical Care');
    setHospitalName('Manipal Hospital, HAL Road');
    setAmountGoal('');
    setDescription('');

    setTimeout(() => {
      setSuccessMsg(false);
      setView('dashboard');
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" id="admin-portal-container">
      {/* Back to feed navigation */}
      <button
        onClick={() => setView('dashboard')}
        className="inline-flex items-center space-x-2 text-sm font-semibold text-gray-500 hover:text-gray-900 transition mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </button>

      {/* Main Admin Card */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
        
        {/* Banner header */}
        <div className="bg-slate-900 text-white px-8 py-7 flex items-center justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500 text-slate-950 uppercase tracking-widest animate-pulse">
              Internal Hospital Authority
            </div>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-amber-500" />
              Emergency Admission Intake
            </h1>
            <p className="text-xs text-slate-400">
              Publish critical patient emergencies directly to the Sahara Crowdfund and Live Radius Map.
            </p>
          </div>
          <Building className="hidden sm:block w-12 h-12 text-slate-700 stroke-1" />
        </div>

        {/* Status Messages */}
        {successMsg && (
          <div className="mx-8 mt-6 bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3 animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-bold text-emerald-900">Patient Emergency Successfully Published!</p>
              <p className="text-xs text-emerald-600">The live feed and medical alert maps are updating in real-time. Redirecting...</p>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="mx-8 mt-6 bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-sm font-bold text-rose-900">{errorMsg}</p>
          </div>
        )}

        {/* Portal Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* 1. Patient Name */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                Patient Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <UserCheck className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Hegde"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 bg-gray-50/50 hover:bg-gray-50 border border-gray-200 focus:border-slate-800 rounded-xl text-sm transition focus:outline-none"
                />
              </div>
            </div>

            {/* 2. Medical Category Dropdown */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                Medical Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Campaign['category'])}
                className="block w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 border border-gray-200 focus:border-slate-800 rounded-xl text-sm transition focus:outline-none cursor-pointer"
              >
                <option value="Critical Care">Critical Care</option>
                <option value="Cancer Care">Cancer Care</option>
                <option value="Accident & Trauma">Accident & Trauma</option>
                <option value="Surgery">Surgery</option>
                <option value="Organ Transplant">Organ Transplant</option>
              </select>
            </div>

            {/* 3. Campaign Title */}
            <div className="space-y-2 md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                Short Campaign Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Immediate ICU Ventilator & Neuro-monitoring Support"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="block w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 border border-gray-200 focus:border-slate-800 rounded-xl text-sm transition focus:outline-none"
              />
            </div>

            {/* 4. Hospital Name Dropdown */}
            <div className="space-y-2 md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                Admitting Hospital <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Building className="w-4 h-4 text-gray-400" />
                </div>
                <select
                  required
                  value={hospitalName}
                  onChange={(e) => setHospitalName(e.target.value)}
                  className="block w-full pl-10 pr-4 py-3 bg-gray-50/50 hover:bg-gray-50 border border-gray-200 focus:border-slate-800 rounded-xl text-sm transition focus:outline-none cursor-pointer"
                >
                  <option value="Manipal Hospital, HAL Road">Manipal Hospital, HAL Road</option>
                  <option value="Apollo Hospitals, Jayanagar">Apollo Hospitals, Jayanagar</option>
                  <option value="Fortis Hospital, Bannerghatta">Fortis Hospital, Bannerghatta</option>
                  <option value="Aster CMI, Hebbal">Aster CMI, Hebbal</option>
                </select>
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>Selecting this hospital maps the precise GPS coordinates onto the live dashboard map.</span>
              </p>
            </div>

            {/* 5. Target Funding Goal */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                Target Funding Goal (₹ INR) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 font-bold text-sm">
                  <IndianRupee className="w-4 h-4 text-gray-500" />
                </div>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="e.g. 15000"
                  value={amountGoal}
                  onChange={(e) => setAmountGoal(e.target.value)}
                  className="block w-full pl-8 pr-4 py-3 bg-gray-50/50 hover:bg-gray-50 border border-gray-200 focus:border-slate-800 rounded-xl text-sm transition focus:outline-none"
                />
              </div>
            </div>

            {/* 6. Urgency Switch */}
            <div className="space-y-2 flex flex-col justify-end">
              <div className="flex items-center space-x-3 bg-gray-50 border border-gray-100 rounded-xl p-3.5">
                <input
                  type="checkbox"
                  id="urgency-toggle"
                  checked={urgent}
                  onChange={(e) => setUrgent(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 bg-gray-100 border-gray-300 rounded focus:ring-emerald-500 cursor-pointer"
                />
                <label htmlFor="urgency-toggle" className="text-xs font-bold text-gray-700 cursor-pointer select-none">
                  Tag as Critical/High-Priority Incident
                </label>
              </div>
            </div>

            {/* 7. Detailed Description */}
            <div className="space-y-2 md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                Case Diagnosis & Detailed Patient Description <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={4}
                placeholder="Please describe the precise critical medical circumstances, treatment schedules, and why urgent funding support is required..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full px-4 py-3 bg-gray-50/50 hover:bg-gray-50 border border-gray-200 focus:border-slate-800 rounded-xl text-sm transition focus:outline-none resize-none"
              />
            </div>

          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-gray-400 font-mono">
              * Verification: Medical credentials will auto-approve this patient profile.
            </span>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setView('dashboard')}
                className="w-full sm:w-auto px-5 py-3 border border-gray-200 hover:bg-gray-50 rounded-xl text-sm font-semibold text-gray-700 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 bg-[#2D3748] hover:bg-slate-800 active:bg-slate-900 text-white rounded-xl px-6 py-3 text-sm font-bold transition-all shadow-md cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Publish Emergency</span>
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
}
