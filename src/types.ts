export interface MedicalService {
  id: string;
  category: 'General' | 'Dermatology' | 'Dental' | 'Diagnostics' | 'Specialist';
  name: string;
  description: string;
  duration: number; // in minutes
  priceRange: string;
  iconName: string;
}

export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialization: string;
  qualifications: string[];
  image: string;
  bio: string;
  certifications: string[];
  areasOfExpertise: string[];
  availabilityDays: string[]; // e.g. ["Monday", "Wednesday", "Friday"]
  hoursRange: string; // e.g. "09:00 - 17:00"
}

export interface Appointment {
  id: string;
  serviceId: string;
  doctorId: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  patientName: string;
  patientAge: number;
  patientEmail: string;
  patientPhone: string;
  reason: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
  status: 'New' | 'Replied' | 'Archived';
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  snippet: string;
  content: string; // markdown content
  author: string;
  date: string;
  readTime: string;
  image: string;
}
