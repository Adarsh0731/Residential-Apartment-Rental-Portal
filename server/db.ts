import fs from 'fs';
import path from 'path';
import { User, Tower, Unit, UnitStatus, Amenity, Booking, Lease, PaymentByLease, AmenityBooking } from '../src/types';

const DB_FILE = path.join(process.cwd(), 'server_database.json');

interface DatabaseStore {
  users: User[];
  towers: Tower[];
  units: Unit[];
  amenities: Amenity[];
  bookings: Booking[];
  leases: Lease[];
  payments: PaymentByLease[];
  amenityBookings: AmenityBooking[];
}

const DEFAULT_TOWERS: Tower[] = [
  {
    id: 't-1',
    name: 'Emerald Heights (Tower A)',
    totalFloors: 15,
    description: 'Ultra-premium tower characterized by smart home integrations, wrap-around terraces, and multi-layered security systems.',
    amenities: ['Smart Home Automation', 'Zen Sky Deck', 'Private Parking Lounge']
  },
  {
    id: 't-2',
    name: 'Platinum Suites (Tower B)',
    totalFloors: 20,
    description: 'Designed for ultimate luxury. High-end penthouses, personal elevator vestibules, and double-height panoramic views.',
    amenities: ['Rooftop Infinity Pool', '24/7 Concierge Portal', 'Private Health Club']
  },
  {
    id: 't-3',
    name: 'Sapphire Residences (Tower C)',
    totalFloors: 12,
    description: 'Modern architectural masterpiece offering stunning sunset skyline views, modern kitchen islands, and efficient smart HVAC.',
    amenities: ['Coworking Lounge', 'Elite Golf Simulator', 'Pet Spa & Grooming']
  }
];

const DEFAULT_AMENITIES: Amenity[] = [
  {
    id: 'a-1',
    name: 'Peak Fitness & Yoga Studio',
    description: 'State-of-the-art cardiovascular and strength machinery, paired with an elegant, natural wood-floored yoga sanctuary.',
    status: 'open',
    bookingRequired: true,
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=600',
    operatingHours: '05:00 AM - 11:00 PM'
  },
  {
    id: 'a-2',
    name: 'Rooftop Oasis Infinity Pool',
    description: 'A striking structural skyway pool on the 20th floor of Tower B. Features dynamic temperature controls and glass cabanas.',
    status: 'open',
    bookingRequired: true,
    image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&q=80&w=600',
    operatingHours: '06:00 AM - 10:00 PM'
  },
  {
    id: 'a-3',
    name: 'The Skyline Club & Cowork',
    description: 'A versatile lounge equipped with high-speed fiber-optic arrays, acoustic meeting pods, and free-flowing artisanal espresso.',
    status: 'open',
    bookingRequired: false,
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=600',
    operatingHours: '24/7 Open'
  },
  {
    id: 'a-4',
    name: 'Elite VR Golf Simulator',
    description: 'High-fidelity panoramic virtual course simulator, allowing residents to play top international golf clubs from Tower C.',
    status: 'open',
    bookingRequired: true,
    image: 'https://images.unsplash.com/photo-1594121702083-7d84e9d9d319?auto=format&fit=crop&q=80&w=600',
    operatingHours: '08:00 AM - 11:00 PM'
  },
  {
    id: 'a-5',
    name: 'Courtyard Tennis Arena',
    description: 'Professional-grade US Open style hardcourt bordered by lush perimeter conifers, featuring tournament-grade evening lights.',
    status: 'maintenance',
    bookingRequired: true,
    image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&q=80&w=600',
    operatingHours: '07:00 AM - 09:00 PM'
  }
];

const DEFAULT_UNITS: Unit[] = [
  // Tower A
  {
    id: 'u-101',
    towerId: 't-1',
    flatNumber: 'A-101',
    floor: 1,
    bedrooms: 2,
    bathrooms: 2,
    rent: 2450,
    sizeSqFt: 1180,
    status: 'available',
    description: 'Spacious ground floor layout featuring a private landscaped garden patio, floor-to-ceiling closets, and integrated smart locks.',
    amenities: ['Private Patio', 'Smart Lock', 'Walk-in Closet'],
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'u-402',
    towerId: 't-1',
    flatNumber: 'A-402',
    floor: 4,
    bedrooms: 3,
    bathrooms: 2.5,
    rent: 3200,
    sizeSqFt: 1620,
    status: 'rented',
    description: 'Stunning mid-rise family apartment featuring built-in oak shelving, kitchen islands with quartzite counters, and a private balcony.',
    amenities: ['Kitchen Island', 'Built-in Oak Shelving', 'Sunset Balcony'],
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'u-1203',
    towerId: 't-1',
    flatNumber: 'A-1203',
    floor: 12,
    bedrooms: 1,
    bathrooms: 1,
    rent: 1850,
    sizeSqFt: 850,
    status: 'available',
    description: 'Elegant high-rise premium home with a dedicated work-from-home den nook, radiant heating bathrooms, and spectacular East-side daylight.',
    amenities: ['Den Nook', 'Heated Bathroom Floors', 'Double Glazed Glass'],
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=600'
  },
  // Tower B
  {
    id: 'u-701',
    towerId: 't-2',
    flatNumber: 'B-701',
    floor: 7,
    bedrooms: 2,
    bathrooms: 2,
    rent: 2900,
    sizeSqFt: 1300,
    status: 'rented',
    description: 'Luxury flat with bespoke marble entryways, state-of-the-art acoustic soundproofing, and stunning garden courtyard views.',
    amenities: ['Marble Foyer', 'Acoustic Insulation', 'Rain Shower Suite'],
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'u-2001',
    towerId: 't-2',
    flatNumber: 'B-2001 (Penthouse)',
    floor: 20,
    bedrooms: 4,
    bathrooms: 4.5,
    rent: 6500,
    sizeSqFt: 3100,
    status: 'available',
    description: 'The crowning jewel of Platinum Suites. 360-degree skyline glass walls, private direct elevator access, customized wet bar, and wraparound skypaths.',
    amenities: ['Direct Private Elevator', 'Panoramic Skylite Glass', 'Custom Wet Bar', 'Wraparound Skypath'],
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=600'
  },
  // Tower C
  {
    id: 'u-303',
    towerId: 't-3',
    flatNumber: 'C-303',
    floor: 3,
    bedrooms: 1,
    bathrooms: 1,
    rent: 1650,
    sizeSqFt: 780,
    status: 'maintenance',
    description: 'Cozy modern studio apartment currently undergoing touch-up painters and complete luxury HVAC core unit upgrading.',
    amenities: ['Smart Air Purifier', 'USB Wall Plugs', 'Built-in Closet'],
    image: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&q=80&w=600'
  },
  {
    id: 'u-804',
    towerId: 't-3',
    flatNumber: 'C-804',
    floor: 8,
    bedrooms: 2,
    bathrooms: 1.5,
    rent: 2300,
    sizeSqFt: 1100,
    status: 'available',
    description: 'Vibrant modern high-floor space. Seamless flow from gourmet chef counters with modern matte-black hardware to living area, framing active city life.',
    amenities: ['Matte Black Fixtures', 'Induction Cooktop', 'Wine Fridge'],
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=600'
  }
];

const DEFAULT_USERS: User[] = [
  {
    id: 'usr-admin',
    email: 'admin@rental.com',
    name: 'Elara Thorne',
    role: 'admin',
    phone: '+1 (555) 019-2831'
  },
  {
    id: 'usr-demo',
    email: 'adarshnk3107@gmail.com',
    name: 'Adarsh Kumar',
    role: 'resident',
    phone: '+1 (555) 732-8411',
    flatId: 'u-701' // Prefilled as resident in unit B-701
  },
  {
    id: 'usr-sarah',
    email: 'sarah.j@example.com',
    name: 'Sarah Jenkins',
    role: 'resident',
    phone: '+1 (555) 124-9988',
    flatId: 'u-402' // Resident in unit A-402
  },
  {
    id: 'usr-visitor',
    email: 'visitor@example.com',
    name: 'Marcus Brody',
    role: 'visitor',
    phone: '+1 (555) 456-7890'
  }
];

const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 'b-1',
    userId: 'usr-visitor',
    userName: 'Marcus Brody',
    userEmail: 'visitor@example.com',
    unitId: 'u-1203',
    flatNumber: 'A-1203',
    towerName: 'Emerald Heights (Tower A)',
    status: 'pending',
    requestDate: '2026-06-08',
    moveInDate: '2026-07-01',
    notes: 'I would love to set up a viewing tour. The high-rise view and heat floors are exactly what I need for my consulting workspace.'
  },
  {
    id: 'b-2',
    userId: 'usr-sarah',
    userName: 'Sarah Jenkins',
    userEmail: 'sarah.j@example.com',
    unitId: 'u-402',
    flatNumber: 'A-402',
    towerName: 'Emerald Heights (Tower A)',
    status: 'approved',
    requestDate: '2026-05-10',
    moveInDate: '2026-06-01',
    notes: 'Requesting booking deposit validation. Looking forward to moving into Tower A.',
    processedBy: 'usr-admin',
    processedDate: '2026-05-12',
    processedNotes: 'Security deposit validated and lease signed. Welcome to Emerald Heights!'
  }
];

const DEFAULT_LEASES: Lease[] = [
  {
    id: 'l-1',
    userId: 'usr-demo',
    userName: 'Adarsh Kumar',
    unitId: 'u-701',
    flatNumber: 'B-701',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    monthlyRent: 2900,
    securityDeposit: 2900,
    status: 'active'
  },
  {
    id: 'l-2',
    userId: 'usr-sarah',
    userName: 'Sarah Jenkins',
    unitId: 'u-402',
    flatNumber: 'A-402',
    startDate: '2026-06-01',
    endDate: '2027-05-31',
    monthlyRent: 3200,
    securityDeposit: 3200,
    status: 'active'
  }
];

const DEFAULT_PAYMENTS: PaymentByLease[] = [
  // Payments for Adarsh (Leease l-1)
  {
    id: 'p-1',
    userId: 'usr-demo',
    userName: 'Adarsh Kumar',
    leaseId: 'l-1',
    amount: 2900,
    type: 'deposit',
    description: 'Initial Refundable Security Holding Deposit (Unit B-701)',
    status: 'paid',
    dueDate: '2026-01-01',
    paidDate: '2026-01-01',
    paymentMethod: 'Bank Wire Direct'
  },
  {
    id: 'p-2',
    userId: 'usr-demo',
    userName: 'Adarsh Kumar',
    leaseId: 'l-1',
    amount: 2900,
    type: 'rent',
    description: 'Monthly Rental Payment - May 2026',
    status: 'paid',
    dueDate: '2026-05-01',
    paidDate: '2026-04-30',
    paymentMethod: 'ACH Autopay'
  },
  {
    id: 'p-3',
    userId: 'usr-demo',
    userName: 'Adarsh Kumar',
    leaseId: 'l-1',
    amount: 2900,
    type: 'rent',
    description: 'Monthly Rental Payment - June 2026',
    status: 'paid',
    dueDate: '2026-06-01',
    paidDate: '2026-05-31',
    paymentMethod: 'ACH Autopay'
  },
  {
    id: 'p-4',
    userId: 'usr-demo',
    userName: 'Adarsh Kumar',
    leaseId: 'l-1',
    amount: 2900,
    type: 'rent',
    description: 'Monthly Rental Payment - July 2026',
    status: 'pending',
    dueDate: '2026-07-01'
  },
  // Sarah's Payments
  {
    id: 'p-5',
    userId: 'usr-sarah',
    userName: 'Sarah Jenkins',
    leaseId: 'l-2',
    amount: 3200,
    type: 'deposit',
    description: 'Security Holding Deposit (Unit A-402)',
    status: 'paid',
    dueDate: '2026-05-15',
    paidDate: '2026-05-15',
    paymentMethod: 'Credit Card Checkout'
  },
  {
    id: 'p-6',
    userId: 'usr-sarah',
    userName: 'Sarah Jenkins',
    leaseId: 'l-2',
    amount: 3200,
    type: 'rent',
    description: 'Monthly Rental Payment - June 2026',
    status: 'paid',
    dueDate: '2026-06-01',
    paidDate: '2026-06-01',
    paymentMethod: 'Credit Card Checkout'
  }
];

const DEFAULT_AMENITY_BOOKINGS: AmenityBooking[] = [
  {
    id: 'ab-1',
    userId: 'usr-demo',
    userName: 'Adarsh Kumar',
    amenityId: 'a-1',
    amenityName: 'Peak Fitness & Yoga Studio',
    date: '2026-06-11',
    timeSlot: '07:00 AM - 08:30 AM',
    status: 'approved',
    attendeesCount: 1
  },
  {
    id: 'ab-2',
    userId: 'usr-sarah',
    userName: 'Sarah Jenkins',
    amenityId: 'a-2',
    amenityName: 'Rooftop Oasis Infinity Pool',
    date: '2026-06-12',
    timeSlot: '04:00 PM - 06:00 PM',
    status: 'approved',
    attendeesCount: 2
  }
];

export class DB {
  private static loadStore(): DatabaseStore {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(fileContent);
      }
    } catch (e) {
      console.warn('Error reading file database, creating default seed data', e);
    }
    
    // Seed and save defaults
    const store: DatabaseStore = {
      users: DEFAULT_USERS,
      towers: DEFAULT_TOWERS,
      units: DEFAULT_UNITS,
      amenities: DEFAULT_AMENITIES,
      bookings: DEFAULT_BOOKINGS,
      leases: DEFAULT_LEASES,
      payments: DEFAULT_PAYMENTS,
      amenityBookings: DEFAULT_AMENITY_BOOKINGS
    };
    this.saveStore(store);
    return store;
  }

  private static saveStore(store: DatabaseStore): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), 'utf8');
    } catch (e) {
      console.error('Failed to write to file database', e);
    }
  }

  // --- Users Operations ---
  public static getUsers(): User[] {
    return this.loadStore().users;
  }

  public static getUserById(id: string): User | undefined {
    return this.loadStore().users.find(u => u.id === id);
  }

  public static getUserByEmail(email: string): User | undefined {
    return this.loadStore().users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public static createOrUpdateUser(user: User): User {
    const store = this.loadStore();
    const existingIndex = store.users.findIndex(u => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase());
    
    if (existingIndex >= 0) {
      // Preserve existing details if some fields are missing
      const oldUser = store.users[existingIndex];
      const updatedUser = { ...oldUser, ...user };
      store.users[existingIndex] = updatedUser;
      this.saveStore(store);
      return updatedUser;
    } else {
      store.users.push(user);
      this.saveStore(store);
      return user;
    }
  }

  // --- Towers ---
  public static getTowers(): Tower[] {
    return this.loadStore().towers;
  }

  // --- Units ---
  public static getUnits(): Unit[] {
    const store = this.loadStore();
    return store.units.map(u => ({
      ...u,
      towerName: store.towers.find(t => t.id === u.towerId)?.name || 'Unknown Tower'
    }));
  }

  public static getUnitById(id: string): Unit | undefined {
    const units = this.getUnits();
    return units.find(u => u.id === id);
  }

  public static updateUnitStatus(id: string, status: UnitStatus, renterUserId?: string): void {
    const store = this.loadStore();
    const index = store.units.findIndex(u => u.id === id);
    if (index >= 0) {
      store.units[index].status = status;
      
      // Update tenant usr mapping if rented
      if (status === 'rented' && renterUserId) {
        const uIndex = store.users.findIndex(u => u.id === renterUserId);
        if (uIndex >= 0) {
          store.users[uIndex].flatId = id;
        }
      } else if (status === 'available') {
        // Find tenant mapped to this unit and unlink
        store.users = store.users.map(u => u.flatId === id ? { ...u, flatId: undefined } : u);
      }

      this.saveStore(store);
    }
  }

  public static createOrUpdateUnit(unit: Unit): Unit {
    const store = this.loadStore();
    const index = store.units.findIndex(u => u.id === unit.id);
    if (index >= 0) {
      store.units[index] = unit;
    } else {
      store.units.push(unit);
    }
    this.saveStore(store);
    return unit;
  }

  // --- Amenities ---
  public static getAmenities(): Amenity[] {
    return this.loadStore().amenities;
  }

  public static updateAmenity(amenity: Amenity): Amenity {
    const store = this.loadStore();
    const index = store.amenities.findIndex(a => a.id === amenity.id);
    if (index >= 0) {
      store.amenities[index] = amenity;
    } else {
      store.amenities.push(amenity);
    }
    this.saveStore(store);
    return amenity;
  }

  // --- Bookings ---
  public static getBookings(): Booking[] {
    const store = this.loadStore();
    return store.bookings.map(b => {
      const user = store.users.find(u => u.id === b.userId);
      const unit = store.units.find(u => u.id === b.unitId);
      const tower = unit ? store.towers.find(t => t.id === unit.towerId) : undefined;
      return {
        ...b,
        userName: user?.name || b.userName || 'Anonymous Renter',
        userEmail: user?.email || b.userEmail || '',
        flatNumber: unit?.flatNumber || 'TBD',
        towerName: tower?.name || b.towerName || 'Unknown Tower'
      };
    });
  }

  public static createBooking(booking: Booking): Booking {
    const store = this.loadStore();
    store.bookings.unshift(booking);
    this.saveStore(store);
    return booking;
  }

  public static updateBookingStatus(id: string, status: 'approved' | 'declined', adminNotes?: string, adminUserId?: string): Booking | undefined {
    const store = this.loadStore();
    const bIndex = store.bookings.findIndex(b => b.id === id);
    if (bIndex >= 0) {
      const booking = store.bookings[bIndex];
      booking.status = status;
      booking.processedBy = adminUserId || 'usr-admin';
      booking.processedDate = new Date().toISOString().split('T')[0];
      booking.processedNotes = adminNotes || `Processed as ${status} by admin panel.`;

      if (status === 'approved') {
        // If approved, create a Lease automatically and update unit status to rented
        const newLeaseId = 'l-' + Math.random().toString(36).substr(2, 9);
        const unit = store.units.find(u => u.id === booking.unitId);
        
        if (unit) {
          // Set unit status to rented
          unit.status = 'rented';
          
          // Map resident to this flat
          const userIndex = store.users.findIndex(u => u.id === booking.userId);
          if (userIndex >= 0) {
            store.users[userIndex].role = 'resident';
            store.users[userIndex].flatId = booking.unitId;
          }

          // Create Lease
          const startDate = booking.moveInDate;
          const endYear = parseInt(startDate.split('-')[0]) + 1;
          const endDate = `${endYear}-${startDate.split('-')[1]}-${startDate.split('-')[2]}`;
          
          const newLease: Lease = {
            id: newLeaseId,
            userId: booking.userId,
            unitId: booking.unitId,
            startDate,
            endDate,
            monthlyRent: unit.rent,
            securityDeposit: unit.rent,
            status: 'active'
          };
          store.leases.push(newLease);

          // Seed primary payments for deposit and first month
          const depositPayment: PaymentByLease = {
            id: 'p-' + Math.random().toString(36).substr(2, 9),
            userId: booking.userId,
            leaseId: newLeaseId,
            amount: unit.rent,
            type: 'deposit',
            description: `Security Holding Deposit (Unit ${unit.flatNumber})`,
            status: 'pending',
            dueDate: startDate
          };
          
          const rentPayment: PaymentByLease = {
            id: 'p-' + Math.random().toString(36).substr(2, 9),
            userId: booking.userId,
            leaseId: newLeaseId,
            amount: unit.rent,
            type: 'rent',
            description: `Awaiting First Monthly Rent (Unit ${unit.flatNumber})`,
            status: 'pending',
            dueDate: startDate
          };

          store.payments.push(depositPayment);
          store.payments.push(rentPayment);
        }
      }
      
      store.bookings[bIndex] = booking;
      this.saveStore(store);
      return booking;
    }
    return undefined;
  }

  // --- Leases ---
  public static getLeases(): Lease[] {
    const store = this.loadStore();
    return store.leases.map(l => {
      const user = store.users.find(u => u.id === l.userId);
      const unit = store.units.find(u => u.id === l.unitId);
      return {
        ...l,
        userName: user?.name || 'Anonymous Resident',
        flatNumber: unit?.flatNumber || 'TBD'
      };
    });
  }

  // --- Payments ---
  public static getPayments(): PaymentByLease[] {
    const store = this.loadStore();
    return store.payments.map(p => {
      const user = store.users.find(u => u.id === p.userId);
      return {
        ...p,
        userName: user?.name || 'Anonymous'
      };
    });
  }

  public static payPayment(id: string, paymentMethod: string): PaymentByLease | undefined {
    const store = this.loadStore();
    const index = store.payments.findIndex(p => p.id === id);
    if (index >= 0) {
      const p = store.payments[index];
      p.status = 'paid';
      p.paidDate = new Date().toISOString().split('T')[0];
      p.paymentMethod = paymentMethod;
      store.payments[index] = p;
      this.saveStore(store);
      return p;
    }
    return undefined;
  }

  public static addPayment(payment: PaymentByLease): PaymentByLease {
    const store = this.loadStore();
    store.payments.unshift(payment);
    this.saveStore(store);
    return payment;
  }

  // --- Amenity Bookings ---
  public static getAmenityBookings(): AmenityBooking[] {
    const store = this.loadStore();
    return store.amenityBookings.map(ab => {
      const user = store.users.find(u => u.id === ab.userId);
      const amenity = store.amenities.find(a => a.id === ab.amenityId);
      return {
        ...ab,
        userName: user?.name || 'Anonymous Resident',
        amenityName: amenity?.name || ab.amenityName || 'Selected Amenity'
      };
    });
  }

  public static createAmenityBooking(booking: AmenityBooking) {
    const store = this.loadStore();
    store.amenityBookings.unshift(booking);
    this.saveStore(store);
    return booking;
  }

  public static processAmenityBooking(id: string, status: 'approved' | 'declined'): AmenityBooking | undefined {
    const store = this.loadStore();
    const index = store.amenityBookings.findIndex(ab => ab.id === id);
    if (index >= 0) {
      store.amenityBookings[index].status = status;
      this.saveStore(store);
      return store.amenityBookings[index];
    }
    return undefined;
  }
}
