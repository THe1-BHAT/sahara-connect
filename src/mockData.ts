import { Campaign } from './types';

export const INITIAL_CAMPAIGNS: Campaign[] = [
  {
    id: 'camp_1',
    title: 'Emergency Liver Transplant Fund for Baby Aarav',
    patientName: 'Aarav Sharma',
    category: 'Organ Transplant',
    description: '10-month-old Aarav has been diagnosed with Biliary Atresia, a rare liver disease, and urgently needs a partial liver transplant. His mother is a matching donor, but the surgical costs at Manipal Hospital are beyond their reach. Every contribution helps give Aarav a life.',
    hospitalName: 'Manipal Hospital, HAL Road',
    amountGoal: 45000,
    amountRaised: 31200,
    imageUrl: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80&w=600',
    urgent: true,
    hospitalApproved: true,
    donorCount: 142,
    daysRemaining: 5,
    creatorEmail: 'mother.aarav@gmail.com',
    createdAt: '2026-06-15',
    latitude: 12.9592,
    longitude: 77.6444
  },
  {
    id: 'camp_2',
    title: 'Urgent Chemotherapy Cycles for Susan’s Lymphoma',
    patientName: 'Susan Parker',
    category: 'Cancer Care',
    description: 'Susan, a college senior, has been diagnosed with Stage III Hodgkin Lymphoma. Funds are urgently needed to complete her remaining 4 rounds of chemotherapy and subsequent PET scans at Apollo Hospitals.',
    hospitalName: 'Apollo Hospitals, Jayanagar',
    amountGoal: 18000,
    amountRaised: 7500,
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=600',
    urgent: false,
    hospitalApproved: true,
    donorCount: 48,
    daysRemaining: 18,
    creatorEmail: 'susan.parker99@gmail.com',
    createdAt: '2026-06-18',
    latitude: 12.9250,
    longitude: 77.5938
  },
  {
    id: 'camp_3',
    title: 'Reconstructive Spine Surgery Post Road Accident',
    patientName: 'John Cooper',
    category: 'Accident & Trauma',
    description: 'John met with a severe highway accident causing multiple vertebral fractures. He needs urgent titanium stabilization hardware placement to prevent permanent lower-limb paralysis. Let us help this young breadwinner walk again.',
    hospitalName: 'Fortis Hospital, Bannerghatta',
    amountGoal: 32000,
    amountRaised: 28400,
    imageUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=600',
    urgent: true,
    hospitalApproved: true,
    donorCount: 198,
    daysRemaining: 2,
    creatorEmail: 'cooper.family@yahoo.com',
    createdAt: '2026-06-20',
    latitude: 12.8943,
    longitude: 77.5980
  },
  {
    id: 'camp_4',
    title: 'Neonatal Incubator & ICU Support for Premature Triplets',
    patientName: 'Triplets of Amara',
    category: 'Critical Care',
    description: 'Amara’s triplets were born pre-term at just 28 weeks. They are currently in intensive high-frequency ventilator support. The daily costs of the NICU incubators are extremely high, and the family has exhausted all savings.',
    hospitalName: 'Aster CMI, Hebbal',
    amountGoal: 25000,
    amountRaised: 12100,
    imageUrl: 'https://images.unsplash.com/photo-1502740479091-6398b19d99f6?auto=format&fit=crop&q=80&w=600',
    urgent: false,
    hospitalApproved: true,
    donorCount: 63,
    daysRemaining: 12,
    creatorEmail: 'amara.triplets@gmail.com',
    createdAt: '2026-06-21',
    latitude: 13.0416,
    longitude: 77.5942
  }
];

export const BLOOD_TYPES = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export const VERIFIED_HOSPITALS = [
  'Manipal Hospital, HAL Road',
  'Apollo Hospitals, Jayanagar',
  'Fortis Hospital, Bannerghatta',
  'Aster CMI, Hebbal'
];
