import React, { useState, useEffect } from 'react';
import { Campaign } from '../types';
import { 
  ArrowLeft, 
  CreditCard, 
  Shield, 
  IndianRupee, 
  QrCode, 
  Smartphone, 
  Building, 
  Lock, 
  CheckCircle2, 
  Loader2, 
  Award,
  Sparkles,
  Info
} from 'lucide-react';

interface PaymentCheckoutProps {
  campaign: Campaign;
  isAuthenticated: boolean;
  onRequireLogin: () => void;
  onDonate: (id: string, amount: number) => Promise<void> | void;
  onCancel: () => void;
}

type PaymentMethod = 'upi' | 'card' | 'netbanking';

export default function PaymentCheckout({ campaign, isAuthenticated, onRequireLogin, onDonate, onCancel }: PaymentCheckoutProps) {
  // Amount state
  const [pledgeAmount, setPledgeAmount] = useState<number>(1000);
  const [customAmountInput, setCustomAmountInput] = useState<string>('1000');
  
  // Payment Method
  const [activeMethod, setActiveMethod] = useState<PaymentMethod>('upi');
  
  // Form fields
  const [upiId, setUpiId] = useState('user@upi');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('123');
  const [cardName, setCardName] = useState('Sahaara Supporter');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Checkout states
  // 'idle' | 'processing' | 'success'
  const [status, setStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [processingStep, setProcessingStep] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(6);
  const [transactionId, setTransactionId] = useState<string>('');

  const raisedPercent = Math.min(
    100,
    Math.round((campaign.amountRaised / campaign.amountGoal) * 100)
  );

  const remainingGoal = Math.max(0, campaign.amountGoal - campaign.amountRaised);

  // Sync custom input with quick options
  const handleQuickSelect = (amt: number) => {
    setPledgeAmount(amt);
    setCustomAmountInput(amt.toString());
  };

  const handleCustomInputChange = (val: string) => {
    setCustomAmountInput(val);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 0) {
      setPledgeAmount(num);
    } else {
      setPledgeAmount(0);
    }
  };

  // Auto-redirect timer on success
  useEffect(() => {
    let timer: any;
    if (status === 'success') {
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            onCancel(); // triggers returning back to Dashboard
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [status, onCancel]);

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireLogin();
      return;
    }

    if (pledgeAmount <= 0) return;

    setStatus('processing');
    
    // Simulate Razorpay gateway handshakes
    const steps = [
      'Initializing secure connection to gate.razorpay.com...',
      'Opening bank authorization modal...',
      'Verifying sandbox token credentials...',
      'Processing microtransfer and updating registry...'
    ];

    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(steps[i]);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    // Trigger global update (adds to Firestore realtime records)
    try {
      await onDonate(campaign.id, pledgeAmount);
    } catch (err) {
      console.error("Error triggering donation update:", err);
    }

    // Generate simulated tx receipt
    setTransactionId(`pay_${Math.random().toString(36).substring(2, 10).toUpperCase()}`);
    setStatus('success');
  };

  if (status === 'success') {
    const updatedRaised = campaign.amountRaised + pledgeAmount;
    const isGoalMetNow = updatedRaised >= campaign.amountGoal;
    const newPercent = Math.min(100, Math.round((updatedRaised / campaign.amountGoal) * 100));

    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-8" id="payment-success-screen">
        <div className="relative inline-flex">
          {/* Pulsing Backlight */}
          <div className="absolute inset-0 rounded-full bg-emerald-100 blur-2xl animate-pulse scale-125" />
          
          <div className="relative w-20 h-20 bg-emerald-600 text-white rounded-full flex items-center justify-center shadow-xl shadow-emerald-200">
            <CheckCircle2 className="w-10 h-10 animate-bounce" />
          </div>
          
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-400 text-slate-900 rounded-full flex items-center justify-center animate-bounce">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight">
            Transaction Successful!
          </h2>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            Thank you for your generous pledge. Your support directly enables medical action for {campaign.patientName}.
          </p>
        </div>

        {/* Receipt Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-6 text-left space-y-4 max-w-md mx-auto relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
          
          <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-50">
            <span className="text-slate-400">Pledge Reference</span>
            <span className="font-mono font-bold text-slate-700">{transactionId}</span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Beneficiary</span>
              <span className="font-bold text-slate-800">{campaign.patientName}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Hospital Facility</span>
              <span className="font-semibold text-slate-600">{campaign.hospitalName}</span>
            </div>
            <div className="flex justify-between text-base pt-2 border-t border-dashed border-slate-100">
              <span className="font-bold text-slate-900">Total Pledged</span>
              <span className="font-extrabold text-emerald-600 text-lg">₹{pledgeAmount.toLocaleString()}</span>
            </div>
          </div>

          {/* Goal update preview */}
          <div className="bg-slate-50/50 rounded-2xl p-4 space-y-2.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-emerald-700">New Campaign Goal Progress</span>
              <span className="text-slate-500">{newPercent}%</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-emerald-600" 
                style={{ width: `${newPercent}%` }} 
              />
            </div>
            {isGoalMetNow ? (
              <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                <span>🎉 Dynamic checkmark unlocked! The hospital map pin will now display solid green.</span>
              </div>
            ) : (
              <div className="text-[10px] text-slate-400">
                ₹{(campaign.amountGoal - updatedRaised).toLocaleString()} remaining to fully fund this patient campaign.
              </div>
            )}
          </div>
        </div>

        {/* Action Button & Timer */}
        <div className="space-y-4 pt-4">
          <button
            onClick={onCancel}
            className="inline-flex items-center space-x-2 bg-slate-900 hover:bg-slate-950 text-white rounded-2xl px-6 py-3.5 text-sm font-bold tracking-wide transition shadow-lg cursor-pointer"
            id="success-return-now-btn"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard Now</span>
          </button>
          
          <p className="text-xs text-slate-400">
            Automatically redirecting to Map Directory in <span className="font-bold text-slate-600">{countdown}s</span>...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="payment-checkout-container">
      {/* Back Header Link */}
      <button
        onClick={onCancel}
        className="inline-flex items-center space-x-2 text-sm font-bold text-slate-400 hover:text-slate-800 transition cursor-pointer mb-6"
        id="btn-checkout-cancel-back"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Cancel & Back to Directory</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Campaign Summary card & details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm relative overflow-hidden">
            {/* Background glowing blob */}
            <div className="absolute top-0 right-0 w-36 h-36 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

            <div className="relative space-y-5">
              <div className="flex justify-between items-center">
                <span className="inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800">
                  {campaign.category}
                </span>
                {campaign.urgent && (
                  <span className="inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-800 animate-pulse">
                    Urgent Need
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                  {campaign.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-3">
                  {campaign.description}
                </p>
              </div>

              {/* Progress Panel */}
              <div className="space-y-2 pt-2 border-t border-slate-50">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-emerald-700">₹{campaign.amountRaised.toLocaleString()} raised</span>
                  <span className="text-slate-400">Target ₹{campaign.amountGoal.toLocaleString()}</span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500"
                    style={{ width: `${raisedPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                  <span>{raisedPercent}% Completed</span>
                  <span>{campaign.donorCount} Generous Backers</span>
                </div>
              </div>

              {/* Patient details & Hospital table */}
              <div className="bg-slate-50/75 rounded-2xl p-4 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Patient Name</span>
                  <span className="font-bold text-slate-800">{campaign.patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">Verified Hospital</span>
                  <span className="font-bold text-slate-800 text-right max-w-[180px] truncate">{campaign.hospitalName}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100/70 pt-2.5">
                  <span className="text-slate-400 font-semibold">Remaining Target</span>
                  <span className="font-extrabold text-slate-900">₹{remainingGoal.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Secure transaction disclaimer */}
          <div className="bg-emerald-50/50 border border-emerald-100/50 rounded-2xl p-4 flex items-start gap-3">
            <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-emerald-950">Razorpay Sandbox Gateway</h4>
              <p className="text-[11px] text-emerald-800 leading-relaxed">
                Your sandbox payment instantly routes support to the global campaign ledger, triggering updates across the live map. No actual card charges are incurred.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Razorpay Checkout Portal UI */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900 text-slate-100 rounded-3xl shadow-xl border border-slate-800 overflow-hidden relative" id="razorpay-portal">
            
            {/* Processing Overlay Modal */}
            {status === 'processing' && (
              <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-50 flex flex-col items-center justify-center text-center p-8 space-y-5">
                <div className="relative">
                  <Loader2 className="w-14 h-14 text-emerald-400 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>
                <div className="space-y-2 max-w-sm">
                  <h3 className="text-lg font-extrabold text-white">Razorpay Secure Sandbox</h3>
                  <p className="text-xs text-emerald-400 font-mono animate-pulse">{processingStep}</p>
                  <p className="text-[10px] text-slate-500 pt-2">Verifying gateway handshake. Do not refresh this page.</p>
                </div>
              </div>
            )}

            {/* Razorpay Brand Header bar */}
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center font-black text-white text-sm">
                  R
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-white tracking-wide uppercase">Razorpay <span className="text-emerald-400 text-[10px] lowercase font-normal">sandbox</span></h4>
                  <p className="text-[9px] text-slate-400 font-mono">Sahaara Crowdfunding Platform</p>
                </div>
              </div>
              <div className="flex items-center space-x-1 bg-slate-900 border border-slate-800 rounded-full px-2.5 py-1 text-[10px] text-slate-400">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>Secure 256-Bit SSL</span>
              </div>
            </div>

            <form onSubmit={handlePaySubmit} className="p-6 sm:p-8 space-y-6">
              
              {/* Amount Selection Panel */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Select Pledge Amount (₹)
                </label>
                
                {/* Quick Select Buttons Row */}
                <div className="grid grid-cols-3 gap-2.5">
                  {[500, 1000, 5000].map((amt) => {
                    const isSelected = pledgeAmount === amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleQuickSelect(amt)}
                        className={`py-3 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-1 cursor-pointer border ${
                          isSelected 
                            ? 'bg-emerald-500 text-white border-emerald-400 shadow-md shadow-emerald-950/50' 
                            : 'bg-slate-850 hover:bg-slate-800 text-slate-200 border-slate-800'
                        }`}
                        id={`checkout-btn-quick-${amt}`}
                      >
                        <span>₹{amt.toLocaleString()}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Amount Text Input */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 font-bold">
                    ₹
                  </div>
                  <input
                    type="number"
                    min="1"
                    required
                    value={customAmountInput}
                    onChange={(e) => handleCustomInputChange(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-8 pr-4 text-white font-extrabold text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition placeholder-slate-600"
                    placeholder="Enter Custom Amount"
                    id="checkout-custom-amt-input"
                  />
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-[10px] text-slate-500">
                    INR Pledge
                  </div>
                </div>
              </div>

              {/* Razorpay payment methods tabs */}
              <div className="space-y-4">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Choose Payment Method
                </label>

                {/* Method selector tabs */}
                <div className="grid grid-cols-3 bg-slate-950 border border-slate-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setActiveMethod('upi')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                      activeMethod === 'upi' ? 'bg-slate-850 text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">UPI / QR</span>
                    <span className="sm:hidden">UPI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMethod('card')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                      activeMethod === 'card' ? 'bg-slate-850 text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveMethod('netbanking')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                      activeMethod === 'netbanking' ? 'bg-slate-850 text-emerald-400' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Building className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Netbanking</span>
                    <span className="sm:hidden">Net</span>
                  </button>
                </div>

                {/* Method Details Form Area */}
                <div className="bg-slate-950 border border-slate-850 rounded-xl p-5 min-h-[170px] flex flex-col justify-center">
                  
                  {activeMethod === 'upi' && (
                    <div className="space-y-4" id="upi-method-panel">
                      <div className="flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-20 h-20 bg-white p-1 rounded-lg flex items-center justify-center shrink-0 shadow-sm border border-slate-800">
                          {/* Simulated QR Code representation using Lucide */}
                          <QrCode className="w-16 h-16 text-slate-900" />
                        </div>
                        <div className="space-y-1 text-center sm:text-left">
                          <h4 className="text-xs font-bold text-white">Scan QR with BHIM, GooglePay, PhonePe, or Paytm</h4>
                          <p className="text-[10px] text-slate-400">Ready for scanning. Simulated checkouts will automatically confirm instantly upon pressing Pay below.</p>
                        </div>
                      </div>

                      <div className="space-y-1 pt-1">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">Or Enter UPI ID</label>
                        <input
                          type="text"
                          required
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                          placeholder="username@upi"
                        />
                      </div>
                    </div>
                  )}

                  {activeMethod === 'card' && (
                    <div className="space-y-3.5" id="card-method-panel">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">Card Number</label>
                        <input
                          type="text"
                          required
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                          placeholder="4111 2222 3333 4444"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">Expiry (MM/YY)</label>
                          <input
                            type="text"
                            required
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-center"
                            placeholder="MM/YY"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-slate-400 uppercase">CVV</label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-center"
                            placeholder="***"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">Cardholder Name</label>
                        <input
                          type="text"
                          required
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          placeholder="Cardholder Name"
                        />
                      </div>
                    </div>
                  )}

                  {activeMethod === 'netbanking' && (
                    <div className="space-y-3" id="netbanking-method-panel">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-400 uppercase">Select Bank</label>
                        <select
                          value={selectedBank}
                          onChange={(e) => setSelectedBank(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                        >
                          <option value="SBI">State Bank of India (SBI)</option>
                          <option value="HDFC Bank">HDFC Bank</option>
                          <option value="ICICI Bank">ICICI Bank</option>
                          <option value="Axis Bank">Axis Bank</option>
                          <option value="Kotak Mahindra">Kotak Mahindra Bank</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank'].map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setSelectedBank(b)}
                            className={`py-1.5 px-2 rounded text-[10px] font-bold border transition ${
                              selectedBank === b 
                                ? 'bg-slate-800 text-emerald-400 border-emerald-500' 
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850'
                            }`}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>

              {/* Secure transaction disclaimer */}
              <div className="pt-2 flex items-center justify-center space-x-2 text-[10px] text-slate-400 border-t border-slate-850">
                <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>By continuing, you agree to secure simulated sandbox terms.</span>
              </div>

              {/* Submit Pay button */}
              <div>
                <button
                  type="submit"
                  disabled={pledgeAmount <= 0}
                  className={`w-full py-4 px-6 rounded-2xl font-extrabold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center space-x-2 cursor-pointer ${
                    pledgeAmount > 0
                      ? 'bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white shadow-emerald-950/20'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-850'
                  }`}
                  id="checkout-pay-submit-btn"
                >
                  <Lock className="w-4 h-4" />
                  <span>Pay Securely ₹{pledgeAmount.toLocaleString()}</span>
                </button>
              </div>

            </form>

          </div>
        </div>

      </div>
    </div>
  );
}
