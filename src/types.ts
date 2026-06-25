export interface Campaign {
  id: string;
  title: string;
  patientName: string;
  category: 'Surgery' | 'Cancer Care' | 'Accident & Trauma' | 'Critical Care' | 'Organ Transplant';
  description: string;
  hospitalName: string;
  amountGoal: number;
  amountRaised: number;
  imageUrl: string;
  urgent: boolean;
  hospitalApproved: boolean;
  donorCount: number;
  daysRemaining: number;
  creatorEmail: string;
  createdAt: string;
  latitude?: number;
  longitude?: number;
}

export interface OrganPledge {
  fullName: string;
  bloodType: string;
  email: string;
  phoneNumber: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  pledgedOrgans: {
    kidney: boolean;
    liver: boolean;
    heart: boolean;
    lungs: boolean;
    corneas: boolean;
    pancreas: boolean;
    tissues: boolean;
  };
  customNotes?: string;
  pledgedAt?: string;
  donorCardId?: string;
}

export interface UserSession {
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
  role?: 'donor' | 'admin';
}

export interface Donation {
  id: string;
  donorName: string;
  donorEmail?: string;
  amount: number;
  campaignId: string;
  campaignTitle: string;
  patientName: string;
  createdAt: string; // ISO 8601
}
