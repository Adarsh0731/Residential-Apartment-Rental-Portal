export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'resident' | 'visitor';
  phone?: string;
  flatId?: string; // Links to Unit if they are an active resident
}

export interface Tower {
  id: string;
  name: string;
  totalFloors: number;
  description: string;
  amenities: string[];
}

export type UnitStatus = 'available' | 'rented' | 'maintenance';

export interface Unit {
  id: string;
  towerId: string;
  towerName?: string; // Derived
  flatNumber: string;
  floor: number;
  bedrooms: number;
  bathrooms: number;
  rent: number;
  sizeSqFt: number;
  status: UnitStatus;
  description: string;
  amenities: string[];
  image: string;
}

export interface Amenity {
  id: string;
  name: string;
  description: string;
  status: 'open' | 'closed' | 'maintenance';
  bookingRequired: boolean;
  image: string;
  operatingHours: string;
}

export type BookingStatus = 'pending' | 'approved' | 'declined';

export interface Booking {
  id: string;
  userId: string;
  userName?: string; // Derived
  userEmail?: string; // Derived
  unitId: string;
  flatNumber?: string; // Derived
  towerName?: string; // Derived
  status: BookingStatus;
  requestDate: string;
  moveInDate: string;
  notes?: string;
  processedBy?: string;
  processedDate?: string;
  processedNotes?: string;
}

export interface Lease {
  id: string;
  userId: string;
  userName?: string; // Derived
  unitId: string;
  flatNumber?: string; // Derived
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  status: 'active' | 'expired' | 'terminated';
}

export interface PaymentByLease {
  id: string;
  userId: string;
  userName?: string; // Derived
  leaseId: string;
  amount: number;
  type: 'rent' | 'deposit' | 'amenity_fee';
  description: string;
  status: 'paid' | 'pending' | 'overdue';
  dueDate: string;
  paidDate?: string;
  paymentMethod?: string;
}

export interface AmenityBooking {
  id: string;
  userId: string;
  userName?: string; // Derived
  amenityId: string;
  amenityName?: string; // Derived
  date: string;
  timeSlot: string;
  status: 'approved' | 'pending' | 'declined';
  attendeesCount: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'model';
  text: string;
  timestamp: string;
}
