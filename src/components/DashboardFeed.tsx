import React, { useState } from 'react';
import { Campaign, UserSession } from '../types';
import { INITIAL_CAMPAIGNS, VERIFIED_HOSPITALS } from '../mockData';
import { 
  Heart, 
  Search, 
  Plus, 
  Flame, 
  ShieldCheck, 
  Clock, 
  Users, 
  Activity, 
  IndianRupee, 
  X,
  Sparkles,
  Award,
  Landmark,
  Radio,
  Compass,
  Navigation,
  Eye,
  MapPin,
  CheckCircle,
  Trash2
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';

interface DashboardFeedProps {
  campaigns: Campaign[];
  session: UserSession;
  userRole: 'donor' | 'admin';
  onDonate: (id: string, amount: number) => void;
  onAddCampaign: (newCampaign: Omit<Campaign, 'id' | 'amountRaised' | 'donorCount' | 'creatorEmail' | 'createdAt'>) => void;
  onMockLogin: () => void;
  onDonateStart: (campaign: Campaign) => void;
  onDeleteCampaign: (id: string) => void;
}

const PRESET_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80&w=600', label: 'Pediatric care' },
  { url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600', label: 'Clinical Oncology' },
  { url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600', label: 'Trauma & Reconstructive' },
  { url: 'https://images.unsplash.com/photo-1502740479091-6398b19d99f6?auto=format&fit=crop&q=80&w=600', label: 'Newborn Support' },
  { url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600', label: 'Modern Hospital Ward' }
];

interface MapControllerProps {
  center: [number, number];
  zoom: number;
}

function MapController({ center, zoom }: MapControllerProps) {
  const map = useMap();
  React.useEffect(() => {
    map.setView(center, zoom, { animate: true, duration: 0.8 });
  }, [center, zoom, map]);
  return null;
}

const createCustomIcon = (category: string, urgent: boolean, isFullyFunded: boolean) => {
  if (isFullyFunded) {
    return L.divIcon({
      html: `
        <div class="relative flex items-center justify-center w-8 h-8 rounded-full border-2 border-emerald-400 bg-emerald-600 text-white shadow-lg shadow-emerald-200 animate-fade-in" style="display: flex; align-items: center; justify-content: center;">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
      `,
      className: 'custom-leaflet-icon',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16]
    });
  }

  const colorClass = urgent ? 'bg-rose-500 text-white shadow-rose-200' : 'bg-emerald-500 text-white shadow-emerald-200';
  const borderClass = urgent ? 'border-rose-200' : 'border-emerald-200';
  
  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center w-8 h-8 rounded-full border-2 ${borderClass} ${colorClass} shadow-lg" style="display: flex; align-items: center; justify-content: center;">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2z"></path>
          <path d="M12 8v8"></path>
          <path d="M8 12h8"></path>
        </svg>
        ${urgent ? '<span class="absolute -top-1 -right-1 flex h-3 w-3" style="display: flex;"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span><span class="relative inline-flex rounded-full h-3 w-3 bg-rose-500 border border-white"></span></span>' : ''}
      </div>
    `,
    className: 'custom-leaflet-icon',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const FALLBACK_MAP_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp_fallback_1',
    title: 'Urgent Pediatric Heart Surgery Support',
    patientName: 'Aarav K. Sharma',
    category: 'Critical Care',
    hospitalName: 'Aditi Hospital, Yelahanka',
    description: 'Young Aarav was diagnosed with a severe congenital heart defect. He needs immediate open-heart surgery to repair his ventricular septal defect.',
    amountGoal: 22000,
    amountRaised: 14500,
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=600',
    urgent: true,
    hospitalApproved: true,
    donorCount: 142,
    daysRemaining: 5,
    creatorEmail: 'mother.aarav@gmail.com',
    createdAt: '2026-06-15',
    latitude: 13.1001,
    longitude: 77.5963
  },
  {
    id: 'camp_fallback_2',
    title: 'Emergency Trauma & ICU Support for Accidental Injury',
    patientName: 'Susan Parker',
    category: 'Accident & Trauma',
    hospitalName: 'Manipal Hospital, HAL Road',
    description: 'Susan met with a severe road accident on Outer Ring Road. She requires immediate orthopaedic surgeries and intensive ICU ventilator care.',
    amountGoal: 35000,
    amountRaised: 12800,
    imageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600',
    urgent: true,
    hospitalApproved: true,
    donorCount: 48,
    daysRemaining: 18,
    creatorEmail: 'susan.parker99@gmail.com',
    createdAt: '2026-06-18',
    latitude: 12.9592,
    longitude: 77.6444
  },
  {
    id: 'camp_fallback_3',
    title: 'Critical Pediatric Care & Chemotherapy Treatment',
    patientName: 'Baby Cooper',
    category: 'Cancer Care',
    hospitalName: 'Apollo Hospitals, Jayanagar',
    description: 'Baby Cooper requires intensive chemotherapy cycles and critical neonatal pediatric care at Apollo Hospitals, Jayanagar.',
    amountGoal: 45000,
    amountRaised: 38200,
    imageUrl: 'https://images.unsplash.com/photo-1579684389782-64d84b5e901a?auto=format&fit=crop&q=80&w=600',
    urgent: true,
    hospitalApproved: true,
    donorCount: 198,
    daysRemaining: 2,
    creatorEmail: 'cooper.family@yahoo.com',
    createdAt: '2026-06-20',
    latitude: 12.9250,
    longitude: 77.5938
  }
];

export default function DashboardFeed({ campaigns, session, userRole, onDonate, onAddCampaign, onMockLogin, onDonateStart, onDeleteCampaign }: DashboardFeedProps) {
  const mergedCampaigns = [...INITIAL_CAMPAIGNS, ...(campaigns ?? [])];
  const uniqueCampaigns = mergedCampaigns.filter((campaign, index, self) =>
    index === self.findIndex((entry) => entry.id === campaign.id)
  );

  const activeCampaigns = uniqueCampaigns.filter((campaign) => campaign.latitude && campaign.longitude).length > 0
    ? uniqueCampaigns
    : FALLBACK_MAP_CAMPAIGNS;

  const handleCampaignImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.src = 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=900';
    event.currentTarget.onerror = null;
  };

  // Map center & zoom states (defaulting to Bengaluru central city)
  const [mapCenter, setMapCenter] = useState<[number, number]>([12.9716, 77.5946]);
  const [mapZoom, setMapZoom] = useState<number>(12);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyUrgent, setOnlyUrgent] = useState<boolean>(false);

  // New Campaign Form Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  
  // Custom Donation Prompt State
  const [activeDonateCampaignId, setActiveDonateCampaignId] = useState<string | null>(null);
  const [customDonateAmount, setCustomDonateAmount] = useState<string>('500');
  const [donationSuccessMsg, setDonationSuccessMsg] = useState<string | null>(null);
  const [deletingCampaignId, setDeletingCampaignId] = useState<string | null>(null);

  // Form Fields
  const [formTitle, setFormTitle] = useState('');
  const [formPatientName, setFormPatientName] = useState('');
  const [formCategory, setFormCategory] = useState<Campaign['category']>('Surgery');
  const [formHospitalName, setFormHospitalName] = useState(VERIFIED_HOSPITALS[0]);
  const [formDescription, setFormDescription] = useState('');
  const [formGoal, setFormGoal] = useState('15000');
  const [formImageUrl, setFormImageUrl] = useState(PRESET_IMAGES[0].url);
  const [formUrgent, setFormUrgent] = useState(false);
  const [formError, setFormError] = useState('');

  // Categories helper
  const categories = ['All', 'Organ Transplant', 'Cancer Care', 'Accident & Trauma', 'Critical Care', 'Surgery'];

  // Apply filters
  const filteredCampaigns = activeCampaigns.filter(campaign => {
    const matchesCategory = selectedCategory === 'All' || campaign.category === selectedCategory;
    const matchesSearch = campaign.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          campaign.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          campaign.hospitalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          campaign.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUrgency = !onlyUrgent || campaign.urgent;
    return matchesCategory && matchesSearch && matchesUrgency;
  });

  const handleLaunchCampaignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!session.email) {
      setFormError('You must sign in using the dashboard portal before initiating a crowdfunding ledger.');
      return;
    }

    if (!formTitle || !formPatientName || !formDescription || !formGoal) {
      setFormError('Please populate all mandatory patient fields.');
      return;
    }

    const numericGoal = parseFloat(formGoal);
    if (isNaN(numericGoal) || numericGoal <= 0) {
      setFormError('Please enter a valid monetary target budget.');
      return;
    }

    onAddCampaign({
      title: formTitle,
      patientName: formPatientName,
      category: formCategory,
      hospitalName: formHospitalName,
      description: formDescription,
      amountGoal: numericGoal,
      imageUrl: formImageUrl,
      urgent: formUrgent,
      hospitalApproved: true, // Auto approved in review sandbox
      daysRemaining: 15
    });

    // Reset Form & Close
    setFormTitle('');
    setFormPatientName('');
    setFormDescription('');
    setFormGoal('15000');
    setFormUrgent(false);
    setIsModalOpen(false);
  };

  const handleQuickDonateTrigger = (campaignId: string, amount: number) => {
    if (!session.email) {
      setDonationSuccessMsg('Please sign in with Google before making a donation.');
      setTimeout(() => setDonationSuccessMsg(null), 4000);
      return;
    }

    onDonate(campaignId, amount);
    setDonationSuccessMsg(`Successfully pledged sandbox donation of ₹${amount.toLocaleString()}! Thank you for your support.`);
    setTimeout(() => setDonationSuccessMsg(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Top Welcome Panel / Welcome Prompt */}
      <div className="bg-gradient-to-r from-[#2D3748] via-slate-800 to-[#1A202C] rounded-3xl p-6 sm:p-10 text-white shadow-xl shadow-gray-200/50 mb-10 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-slate-700/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-slate-700/20 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-1 bg-white/10 px-3 py-1 rounded-full text-xs font-mono">
            <Activity className="w-3.5 h-3.5" />
            <span>Sandbox Registry Ledger Connected</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Urgent Crowdfunding Feeds
          </h1>
          <p className="text-sm sm:text-base text-gray-100/90 leading-relaxed font-light">
            Every dollar raised passes directly to target hospital accounts. Review patient reports, medical bills, and make sandbox donations to simulate actual life-saving transfers.
          </p>

          {userRole === 'admin' && (
            <div className="pt-2 flex flex-wrap gap-3">
              {session.email ? (
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex items-center space-x-1.5 bg-white text-slate-900 border border-[#CBD5E0] hover:bg-slate-50 px-5 py-2.5 rounded-xl text-sm font-extrabold shadow-sm cursor-pointer transition-transform"
                  id="btn-launch-campaign-trigger"
                >
                  <Plus className="w-4 h-4 text-slate-700" />
                  <span>Launch Emergency Campaign</span>
                </button>
              ) : (
                <button
                  onClick={onMockLogin}
                  className="inline-flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-600 text-gray-950 px-5 py-2.5 rounded-xl text-sm font-bold shadow-md cursor-pointer transition-transform"
                  id="btn-login-to-launch"
                >
                  <Plus className="w-4 h-4" />
                  <span>Sign in with Google</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Live Emergency Alert Map Section (Emergency Radius) */}
      <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-md mb-8" id="emergency-radius-map-section">
        {/* Map Header */}
        <div className="px-6 py-5 border-b border-gray-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-1.5">
                Emergency Radius: Live Bengaluru Alerts
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-100 text-rose-800 animate-pulse">
                  Live Response Grid
                </span>
              </h2>
              <p className="text-xs text-gray-500">
                Track active medical emergencies, response zones, and nearby donor opportunities in real time.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-400">Center: Bangalore, KA</span>
            <button
              onClick={() => {
                setMapCenter([12.9716, 77.5946]);
                setMapZoom(12);
              }}
              className="inline-flex items-center gap-1 bg-white hover:bg-gray-50 border border-gray-200 hover:border-gray-300 text-gray-700 hover:text-gray-900 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Reset Compass</span>
            </button>
          </div>
        </div>

        {/* Map Body Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
          
          {/* 1. Interactive Leaflet Map Wrapper (2/3 width) */}
          <div className="lg:col-span-2 h-[420px] relative z-10 overflow-hidden bg-slate-100">
            <div className="absolute top-3 left-3 z-[1000] bg-white/95 backdrop-blur-sm border border-rose-200 rounded-xl px-3 py-2 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-600">Response Radius</p>
                  <p className="text-[11px] font-semibold text-slate-700">12 km live coverage around Bengaluru</p>
                </div>
              </div>
            </div>
            <MapContainer 
              center={mapCenter} 
              zoom={mapZoom} 
              style={{ height: '100%', width: '100%' }}
              zoomControl={true}
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              <MapController center={mapCenter} zoom={mapZoom} />
              <Circle
                center={mapCenter}
                radius={12000}
                pathOptions={{ color: '#ef4444', fillColor: '#fda4af', fillOpacity: 0.14, weight: 1.5 }}
              />

              {/* Loop and plot all campaigns with coordinates */}
              {activeCampaigns
                .filter(c => c.latitude && c.longitude)
                .map(camp => {
                  const lat = camp.latitude!;
                  const lng = camp.longitude!;
                  const isFullyFunded = camp.amountRaised >= camp.amountGoal;
                  
                  return (
                    <Marker 
                      key={camp.id} 
                      position={[lat, lng]}
                      icon={createCustomIcon(camp.category, camp.urgent, isFullyFunded)}
                    >
                      <Popup maxWidth={280}>
                        <div className="font-sans space-y-2.5 p-0.5">
                          {/* Category Badge */}
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-gray-100 text-gray-800 px-2 py-0.5 rounded">
                              {camp.category}
                            </span>
                            {camp.urgent && !isFullyFunded && (
                              <span className="text-[9px] font-extrabold uppercase bg-red-100 text-red-700 px-2 py-0.5 rounded animate-pulse">
                                Critical
                              </span>
                            )}
                          </div>

                          {/* Patient Name & Title */}
                          <div>
                            <h4 className="font-extrabold text-xs text-gray-900 leading-tight">
                              {camp.patientName}
                            </h4>
                            <p className="text-[11px] text-gray-600 line-clamp-2 mt-0.5 font-light">
                              {camp.title}
                            </p>
                          </div>

                          {/* Hospital details */}
                          <div className="bg-gray-50 border border-gray-100 rounded-lg p-1.5 text-[10px] space-y-1">
                            <div className="text-gray-500 flex items-center">
                              <Landmark className="w-3 h-3 mr-1" />
                              <span className="font-medium truncate">{camp.hospitalName}</span>
                            </div>
                            <div className="flex justify-between font-mono">
                              <span className="text-gray-400">Raised:</span>
                              <span className="text-emerald-700 font-bold">₹{camp.amountRaised.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between font-mono">
                              <span className="text-gray-400">Target:</span>
                              <span className="text-slate-700 font-semibold">₹{camp.amountGoal.toLocaleString()}</span>
                            </div>
                          </div>

                          {/* Action Link inside Popup */}
                          <div className="flex items-center gap-1.5 pt-1">
                            <button
                              onClick={() => {
                                // Find campaign card on page and scroll to it
                                const el = document.getElementById(`campaign-card-${camp.id}`);
                                if (el) {
                                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                  el.classList.add('ring-4', 'ring-emerald-400/50');
                                  setTimeout(() => el.classList.remove('ring-4', 'ring-emerald-400/50'), 3000);
                                }
                              }}
                              className="w-full text-center bg-[#2D3748] hover:bg-slate-800 text-white rounded-md py-1.5 text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Scroll to Card</span>
                            </button>
                            {!isFullyFunded && (
                              <button
                                onClick={() => (session.email ? onDonateStart(camp) : onMockLogin())}
                                className="w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white rounded-md py-1.5 text-[10px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <IndianRupee className="w-3 h-3" />
                                <span>Pledge Donation</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
            </MapContainer>
          </div>

          {/* 2. Side Live Feed Panel (1/3 width) */}
          <div className="bg-slate-50/50 flex flex-col h-[420px] overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-white shrink-0 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-blue-500" />
                Active Incidents ({activeCampaigns.filter(c => c.latitude).length})
              </span>
              <span className="text-[10px] font-mono text-gray-400">Priority view</span>
            </div>

            {/* List with distances */}
            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              {activeCampaigns
                .filter(c => c.latitude && c.longitude)
                .map(camp => {
                  const isSelected = mapCenter[0] === camp.latitude && mapCenter[1] === camp.longitude;
                  const isFullyFunded = camp.amountRaised >= camp.amountGoal;
                  // Compute an approximate distance from Bangalore Center (12.9716, 77.5946) for visual flair
                  const dist = Math.sqrt(
                    Math.pow((camp.latitude! - 12.9716) * 111, 2) + 
                    Math.pow((camp.longitude! - 77.5946) * 111, 2)
                  ).toFixed(1);

                  return (
                    <div 
                      key={camp.id}
                      onClick={() => {
                        setMapCenter([camp.latitude!, camp.longitude!]);
                        setMapZoom(14);
                      }}
                      className={`p-3.5 text-left transition-all hover:bg-white cursor-pointer flex items-start gap-3 border-l-2 ${
                        isSelected 
                          ? 'border-emerald-500 bg-emerald-50/30' 
                          : camp.urgent && !isFullyFunded
                            ? 'border-rose-400 bg-rose-50/10' 
                            : 'border-transparent'
                      }`}
                    >
                      {/* Left category/urgency visual indicator */}
                      <div className="mt-0.5">
                        {camp.urgent && !isFullyFunded ? (
                          <span className="flex h-2.5 w-2.5 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                          </span>
                        ) : (
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        )}
                      </div>

                      {/* Info details */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-gray-900 truncate">
                            {camp.patientName}
                          </span>
                          <span className="text-[10px] font-mono text-gray-400 shrink-0">
                            ~{dist} km
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 truncate leading-snug">
                          {camp.hospitalName}
                        </p>
                        <div className="flex items-center justify-between text-[10px] pt-1">
                          <span className="font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded font-mono">
                            {camp.category}
                          </span>
                          <span className="font-mono font-bold text-emerald-800">
                            {Math.round((camp.amountRaised / camp.amountGoal) * 100)}% Funded
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

        </div>
      </div>

      {/* Success Notification Toast */}
      {donationSuccessMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-900 text-emerald-50 border border-emerald-500 px-5 py-4 rounded-2xl shadow-2xl flex items-center space-x-3 max-w-sm animate-bounce" id="donation-toast">
          <RewardBadgeIcon className="w-6 h-6 text-emerald-400 shrink-0" />
          <p className="text-xs font-medium">{donationSuccessMsg}</p>
        </div>
      )}

      {/* Filters & Search Control Station */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs mb-8 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          
          {/* Search bar */}
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient, hospital, details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:bg-white rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none transition-all"
              id="search-input"
            />
          </div>

          {/* Toggle Urgent Only */}
          <div className="flex items-center justify-between lg:justify-end w-full lg:w-auto gap-4">
            <label className="flex items-center space-x-2 text-sm text-gray-600 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={onlyUrgent}
                onChange={(e) => setOnlyUrgent(e.target.checked)}
                className="rounded-md border-gray-300 text-emerald-600 focus:ring-emerald-500 w-4.5 h-4.5 cursor-pointer"
                id="urgent-filter-checkbox"
              />
              <span className="flex items-center space-x-1">
                <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
                <span>Show critically urgent only</span>
              </span>
            </label>
            <span className="text-xs font-mono text-gray-400 bg-gray-100 px-2 py-1 rounded">
              {filteredCampaigns.length} listing{filteredCampaigns.length === 1 ? '' : 's'}
            </span>
          </div>

        </div>

        {/* Scrollable Category Bubbles */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-thin">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                selectedCategory === cat
                  ? 'bg-[#2D3748] text-white shadow-md'
                  : 'bg-[#EDF2F7] hover:bg-gray-200 text-gray-605 hover:text-[#1A202C]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of campaigns */}
      {filteredCampaigns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="campaign-grid">
          {filteredCampaigns.map((camp) => {
            const raisedPercent = Math.min(100, Math.round((camp.amountRaised / camp.amountGoal) * 100));
            const isFullyFunded = camp.amountRaised >= camp.amountGoal;

            return (
              <div 
                key={camp.id} 
                className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-md hover:shadow-xl transition-all flex flex-col group relative"
                id={`campaign-card-${camp.id}`}
              >
                {/* Image & Urgency Indicator */}
                <div className="relative h-48 sm:h-52 w-full overflow-hidden shrink-0">
                    onError={handleCampaignImageError}
                  <img
                    src={camp.imageUrl}
                    alt={camp.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {camp.urgent ? (
                      <span className="inline-flex items-center space-x-1 bg-[#FFF5F5] text-[#C53030] text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full shadow-md">
                        <Flame className="w-3 h-3 fill-[#C53030] animate-pulse" />
                        <span>Critical</span>
                      </span>
                    ) : null}
                    <span className="inline-flex items-center space-x-1 bg-white/95 backdrop-blur-xs text-[#2D3748] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs">
                      {camp.category}
                    </span>
                  </div>

                  {camp.hospitalApproved && (
                    <div className={`absolute top-3 ${userRole === 'admin' ? 'right-12' : 'right-3'} transition-all z-10`}>
                      <span 
                        className="inline-flex items-center space-x-0.5 bg-[#EBF8FF] text-[#2B6CB0] text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md"
                        title="Hospital Credentials Audited & Verified"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 fill-[#2B6CB0]" />
                        <span className={`${userRole === 'admin' ? 'hidden sm:inline' : 'inline'}`}>Verified</span>
                      </span>
                    </div>
                  )}

                  {userRole === 'admin' && (
                    <div className="absolute top-3 right-3 z-20">
                      {deletingCampaignId === camp.id ? (
                        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-xs border border-rose-200 shadow-lg rounded-full p-1 animate-in fade-in slide-in-from-right-2 duration-200">
                          <span className="text-[9px] font-black uppercase text-rose-700 px-1.5">Sure?</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCampaign(camp.id);
                              setDeletingCampaignId(null);
                            }}
                            className="bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-[9px] font-bold px-2.5 py-1 rounded-full cursor-pointer transition-all"
                            id={`btn-confirm-delete-${camp.id}`}
                          >
                            Yes, Delete
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeletingCampaignId(null);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-[9px] font-bold px-2 py-1 rounded-full cursor-pointer transition-all"
                            id={`btn-cancel-delete-${camp.id}`}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingCampaignId(camp.id);
                          }}
                          className="bg-rose-50 hover:bg-rose-100 active:bg-rose-200 text-rose-600 hover:text-rose-700 p-1.5 rounded-full border border-rose-200 transition-all cursor-pointer shadow-md flex items-center justify-center"
                          title="Delete Campaign"
                          id={`btn-delete-${camp.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {isFullyFunded && (
                    <div className="absolute inset-0 bg-emerald-950/70 backdrop-blur-xs flex flex-col items-center justify-center text-center p-4">
                      <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mb-2 animate-bounce">
                        <Award className="w-6 h-6" />
                      </div>
                      <p className="text-white font-extrabold text-sm tracking-tight">Fully Funded Sandbox Completed!</p>
                      <p className="text-emerald-300 text-xs font-mono">₹{camp.amountRaised.toLocaleString()} raised of ₹{camp.amountGoal.toLocaleString()}</p>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-semibold inline-block">
                      Patient: {camp.patientName}
                    </span>
                    <h3 className="font-bold text-gray-900 text-base leading-snug tracking-tight group-hover:text-emerald-700 transition-colors">
                      {camp.title}
                    </h3>
                    <p className="text-xs text-gray-500 font-mono tracking-tight flex items-center">
                      <Landmark className="w-3.5 h-3.5 mr-1 text-gray-400 shrink-0" />
                      <span className="truncate">{camp.hospitalName}</span>
                    </p>
                    <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed font-light font-sans">
                      {camp.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-gray-50">
                    {/* Goal Progress Slider */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono tracking-tight text-gray-500">
                        <span>Pledge Raised: <strong className="text-gray-900">₹{camp.amountRaised.toLocaleString()}</strong></span>
                        <span>{raisedPercent}%</span>
                      </div>
                      {/* Bar container */}
                      <div className="w-full bg-[#E2E8F0] rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            camp.urgent ? 'bg-[#E53E3E]' : 'bg-[#3182CE]'
                          }`}
                          style={{ width: `${raisedPercent}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span className="font-mono">Target: ₹{camp.amountGoal.toLocaleString()}</span>
                        <span className="flex items-center">
                          <Users className="w-3 h-3 mr-0.5" />
                          {camp.donorCount} backers
                        </span>
                      </div>
                    </div>

                    {/* Action Hub / Row */}
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-1 font-mono text-[11px] text-gray-500">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        <span>{isFullyFunded ? 'Goal Met! 🎉' : `${camp.daysRemaining}d left`}</span>
                      </div>

                      {isFullyFunded ? (
                        <button
                          disabled
                          className="bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-3 py-1.5 rounded-lg border border-emerald-100 flex items-center gap-1 cursor-not-allowed"
                          id={`btn-fully-funded-${camp.id}`}
                        >
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>Fully Funded</span>
                        </button>
                      ) : (
                        /* Interactive Quick Pledges row */
                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => (session.email ? onDonateStart(camp) : onMockLogin())}
                            className="bg-[#EDF2F7] hover:bg-gray-200 text-[#2D3748] text-[10px] font-bold px-2 py-1.5 rounded-lg border border-[#E2E8F0] transition-all cursor-pointer"
                            id={`btn-donate-500-${camp.id}`}
                          >
                            +₹500
                          </button>
                          <button
                            onClick={() => (session.email ? onDonateStart(camp) : onMockLogin())}
                            className="bg-[#EDF2F7] hover:bg-gray-200 text-[#2D3748] text-[10px] font-bold px-2 py-1.5 rounded-lg border border-[#E2E8F0] transition-all cursor-pointer"
                            id={`btn-donate-1000-${camp.id}`}
                          >
                            +₹1,000
                          </button>
                          <button
                            onClick={() => (session.email ? onDonateStart(camp) : onMockLogin())}
                            className="bg-[#2D3748] hover:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                            id={`btn-donate-custom-${camp.id}`}
                          >
                            Pledge Donation
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Custom Donation Overlay Form drawer per card */}
                {activeDonateCampaignId === camp.id && (
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-xs p-5 flex flex-col justify-center animate-fade-in z-20">
                    <button 
                      onClick={() => setActiveDonateCampaignId(null)}
                      className="absolute top-3 right-3 text-gray-400 hover:text-gray-900 border border-gray-100 p-1 rounded-full hover:bg-gray-50 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    
                    <div className="space-y-4 text-center max-w-xs mx-auto">
                      <div className="inline-flex w-10 h-10 rounded-full bg-emerald-50 text-emerald-700 items-center justify-center">
                        <IndianRupee className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">Enter Pledge Amount (INR)</h4>
                        <p className="text-[10px] text-gray-400">Pledge raise triggers instant sandbox simulation</p>
                      </div>

                      <div className="flex items-center justify-center space-x-1 relative">
                        <span className="text-xl font-bold text-gray-500 absolute left-4">₹</span>
                        <input
                          type="number"
                          value={customDonateAmount}
                          onChange={(e) => setCustomDonateAmount(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2 py-3 text-center text-lg font-mono font-bold text-emerald-800 outline-none focus:bg-white focus:border-emerald-500 pl-8"
                          min="1"
                          id="custom-pledge-input"
                        />
                      </div>

                      <button
                        onClick={() => {
                          const amt = parseFloat(customDonateAmount);
                          if (amt > 0) {
                            handleQuickDonateTrigger(camp.id, amt);
                            setActiveDonateCampaignId(null);
                          }
                        }}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3 text-xs font-bold transition-all cursor-pointer shadow-md"
                        id="btn-confirm-pledge-custom"
                      >
                        Confirm Sandbox Donation
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center" id="empty-campaigns">
          <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-bold text-gray-900 text-lg">No campaigns found</h3>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            Try adjusting your category sliders, resetting filters, or initiate a verified student sandbox campaign of your own.
          </p>
        </div>
      )}

      {/* MODAL: Launch Campaign Dialog */}
      {isModalOpen && userRole === 'admin' && (
        <div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-gray-100 w-full max-w-lg shadow-2xl p-6 overflow-y-auto max-h-[90vh] animate-fade-in" id="launch-campaign-modal">
            
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
              <div className="flex items-center space-x-2">
                <div className="bg-emerald-50 text-emerald-700 p-1.5 rounded-lg">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Launch Sandbox Campaign</h3>
                  <p className="text-[10px] text-gray-400 uppercase font-mono tracking-wider font-semibold">Step 1 of 2: Hospital Verified Registry</p>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-900 p-1.5 rounded-full hover:bg-gray-50 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLaunchCampaignSubmit} className="space-y-4 pt-4">
              
              {formError && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-100 p-2.5 rounded-lg font-medium">{formError}</p>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Patient Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rachel Green"
                    value={formPatientName}
                    onChange={(e) => setFormPatientName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:border-emerald-500 outline-none"
                    id="form-patient-name"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as Campaign['category'])}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:bg-white focus:border-emerald-500"
                    id="form-category"
                  >
                    <option value="Surgery">Surgery</option>
                    <option value="Cancer Care">Cancer Care</option>
                    <option value="Accident & Trauma">Accident & Trauma</option>
                    <option value="Critical Care">Critical Care</option>
                    <option value="Organ Transplant">Organ Transplant</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-gray-700">Campaign Pitch Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lifesaving heart transplant costs for Rachel"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:border-emerald-500 outline-none"
                  id="form-title"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Admitting Hospital *</label>
                  <select
                    value={formHospitalName}
                    onChange={(e) => setFormHospitalName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:bg-white"
                    id="form-hospital-select"
                  >
                    {VERIFIED_HOSPITALS.map(hosp => (
                      <option key={hosp} value={hosp}>{hosp}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-gray-700">Financial Goal Target (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formGoal}
                    onChange={(e) => setFormGoal(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:bg-white focus:border-emerald-500 outline-none font-mono"
                    min="1000"
                    id="form-goal"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-gray-700">Patient Story / Clinical Case Details *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Share a compelling description of the medical status, expected surgical date, and financial gap details so donors can read verified criteria..."
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs focus:bg-white focus:border-emerald-500 outline-none resize-none leading-relaxed"
                  id="form-story"
                />
              </div>

              {/* Presets photo selector style */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-gray-700">Select Campaign Cover Preset Image</label>
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_IMAGES.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => setFormImageUrl(img.url)}
                      className={`h-12 rounded-lg overflow-hidden border-2 relative cursor-pointer ${
                        formImageUrl === img.url ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-gray-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-6 pt-2 font-sans">
                <label className="flex items-center space-x-2 text-xs font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formUrgent}
                    onChange={(e) => setFormUrgent(e.target.checked)}
                    className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4 cursor-pointer"
                    id="form-urgent"
                  />
                  <span>Mark as critically urgent (adds visual alert flame)</span>
                </label>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-5 py-2.5 text-xs font-bold shadow-md cursor-pointer"
                  id="btn-form-submit"
                >
                  Create & List Ledger Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline helper component for Success state inside Toast
function RewardBadgeIcon({ className }: { className: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="currentColor" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 2C6.47 2 2 6.47 2 12C2 17.53 6.47 22 12 22C17.53 22 22 17.53 22 12C22 6.47 17.53 2 12 2ZM17.38 8.87L10.74 15.51C10.55 15.7 10.3 15.8 10.05 15.8C9.8 15.8 9.55 15.7 9.36 15.51L6.62 12.77C6.23 12.38 6.23 11.75 6.62 11.36C7.01 10.97 7.64 10.97 8.03 11.36L10.05 13.38L15.97 7.46C16.36 7.07 16.99 7.07 17.38 7.46C17.77 7.85 17.77 8.48 17.38 8.87Z"/>
    </svg>
  );
}
