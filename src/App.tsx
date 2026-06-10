import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Sparkles, 
  LayoutDashboard, 
  MapPin, 
  Home, 
  Calendar, 
  CreditCard, 
  ChevronRight, 
  Search, 
  SlidersHorizontal, 
  Plus, 
  Check, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  Send, 
  UserCircle, 
  DollarSign, 
  Key, 
  FileText, 
  Info,
  Clock,
  ArrowRight,
  TrendingUp,
  Percent,
  Compass,
  Users,
  ShieldAlert,
  Moon,
  Sun,
  Loader2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';
import { 
  User, 
  Tower, 
  Unit, 
  Amenity, 
  Booking, 
  Lease, 
  PaymentByLease, 
  AmenityBooking, 
  ChatMessage 
} from './types';

export default function App() {
  // Session State
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'usr-demo',
    email: 'adarshnk3107@gmail.com',
    name: 'Adarsh Kumar',
    role: 'resident',
    phone: '+1 (555) 732-8411',
    flatId: 'u-701'
  });

  const [simulatedEmail, setSimulatedEmail] = useState('adarshnk3107@gmail.com');
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'visitor' as 'visitor' | 'admin' | 'resident'
  });

  // Master Data States
  const [towers, setTowers] = useState<Tower[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [amenities, setAmenities] = useState<Amenity[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [payments, setPayments] = useState<PaymentByLease[]>([]);
  const [amenityBookings, setAmenityBookings] = useState<AmenityBooking[]>([]);
  const [loading, setLoading] = useState(true);

  // Active View Tab
  // Options: 'flats' | 'amenities' | 'my-hub' | 'admin' | 'concierge'
  const [activeTab, setActiveTab] = useState<'flats' | 'amenities' | 'my-hub' | 'admin' | 'concierge'>('flats');

  // Filters for Browse Flats
  const [selectedTower, setSelectedTower] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('available');
  const [bedroomFilter, setBedroomFilter] = useState<string>('all');
  const [maxRent, setMaxRent] = useState<number>(7000);

  // Bookings & Modal states
  const [bookingUnit, setBookingUnit] = useState<Unit | null>(null);
  const [moveInDate, setMoveInDate] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Amenity Booking state
  const [bookingAmenity, setBookingAmenity] = useState<Amenity | null>(null);
  const [amenityDate, setAmenityDate] = useState('');
  const [amenitySlot, setAmenitySlot] = useState('09:00 AM - 11:00 AM');
  const [attendeesCount, setAttendeesCount] = useState(1);

  // AI Concierge Chat state
  const [chatPrompt, setChatPrompt] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'model',
      text: "Welcome to Emerald Heights! I am your AI Resident Concierge. Ask me anything about our available luxury flats (A-101, B-2001, etc.), pricing, upscale club amenities, operating hours, or request a customized layout recommendation.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [aiTyping, setAiTyping] = useState(false);

  // Admin New Unit Form
  const [showAddUnitForm, setShowAddUnitForm] = useState(false);
  const [newUnit, setNewUnit] = useState({
    id: '',
    towerId: '',
    flatNumber: '',
    floor: 1,
    bedrooms: 2,
    bathrooms: 2,
    rent: 2000,
    sizeSqFt: 1100,
    status: 'available' as 'available' | 'rented' | 'maintenance',
    description: '',
    amenitiesInput: '',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=600'
  });

  // Admin approval processing note
  const [processingBookingId, setProcessingBookingId] = useState<string | null>(null);
  const [actionStatus, setActionStatus] = useState<'approved' | 'declined'>('approved');
  const [adminNotes, setAdminNotes] = useState('');

  // Payment process simulation state
  const [payingPayment, setPayingPayment] = useState<PaymentByLease | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card Checkout');

  // Success Banner Toast Notification
  const [toastMessage, setToastMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Fetch all system metrics and data
  const loadPortalData = async (userEmail?: string) => {
    try {
      setLoading(true);
      
      // Load current user context
      const targetEmail = userEmail || currentUser.email;
      const userRes = await fetch(`/api/user?email=${encodeURIComponent(targetEmail)}`);
      if (userRes.ok) {
        const uData = await userRes.json();
        setCurrentUser(uData);
      }

      // Fetch master lists
      const [towersRes, unitsRes, amenitiesRes, bookingsRes, leasesRes, paymentsRes, amBookingsRes] = await Promise.all([
        fetch('/api/towers'),
        fetch('/api/units'),
        fetch('/api/amenities'),
        fetch('/api/bookings'),
        fetch('/api/leases'),
        fetch('/api/payments'),
        fetch('/api/amenity-bookings')
      ]);

      if (towersRes.ok) setTowers(await towersRes.json());
      if (unitsRes.ok) setUnits(await unitsRes.json());
      if (amenitiesRes.ok) setAmenities(await amenitiesRes.json());
      if (bookingsRes.ok) setBookings(await bookingsRes.json());
      if (leasesRes.ok) setLeases(await leasesRes.json());
      if (paymentsRes.ok) setPayments(await paymentsRes.json());
      if (amBookingsRes.ok) setAmenityBookings(await amBookingsRes.json());

    } catch (e) {
      console.error('Error contacting Rental Portal Server API', e);
      showNotification('error', 'Unable to retrieve live database sync. Displaying offline memory state.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortalData();
  }, []);

  const showNotification = (type: 'success' | 'error', text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  // Run Simulated Register or Login Switch
  const handleUserSwap = async (emailToSwap: string) => {
    if (!emailToSwap) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/user?email=${encodeURIComponent(emailToSwap)}`);
      if (res.ok) {
        const u = await res.json();
        setCurrentUser(u);
        setSimulatedEmail(u.email);
        showNotification('success', `Welcome back, ${u.name}! Signed in as ${u.role.toUpperCase()}`);
        loadPortalData(u.email);
      }
    } catch {
      showNotification('error', 'Authentication node error.');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.email || !profileForm.name) {
      showNotification('error', 'Please provide clean name and email fields.');
      return;
    }
    try {
      setLoading(true);
      const res = await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm)
      });
      if (res.ok) {
        const newUserObj = await res.json();
        setCurrentUser(newUserObj);
        setSimulatedEmail(newUserObj.email);
        setProfileForm({ name: '', email: '', phone: '', role: 'visitor' });
        showNotification('success', `Created account ${newUserObj.name} successfully! Mode: ${newUserObj.role.toUpperCase()}`);
        loadPortalData(newUserObj.email);
      }
    } catch {
      showNotification('error', 'Profile builder error.');
    } finally {
      setLoading(false);
    }
  };

  // Request a Flat Booking
  const triggerOpenBookingModal = (unit: Unit) => {
    if (unit.status !== 'available') {
      showNotification('error', 'This unit is already leased or undergoing active maintenance.');
      return;
    }
    setBookingUnit(unit);
    // Auto preset move-in date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setMoveInDate(tomorrow.toISOString().split('T')[0]);
    setBookingNotes('');
  };

  const submitUnitBookingRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingUnit) return;
    try {
      setSubmittingBooking(true);
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          unitId: bookingUnit.id,
          moveInDate,
          notes: bookingNotes
        })
      });
      if (res.ok) {
        showNotification('success', `Application for Flat ${bookingUnit.flatNumber} has been received! Review under My Hub.`);
        setBookingUnit(null);
        loadPortalData();
      } else {
        const err = await res.json();
        showNotification('error', err.error || 'Failed to file lease application.');
      }
    } catch {
      showNotification('error', 'Network failure while requesting flat.');
    } finally {
      setSubmittingBooking(false);
    }
  };

  // Submit Amenity Booking Request
  const triggerOpenAmenityModal = (amenity: Amenity) => {
    if (amenity.status === 'closed' || amenity.status === 'maintenance') {
      showNotification('error', 'This facility is currently unavailable for bookings.');
      return;
    }
    setBookingAmenity(amenity);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setAmenityDate(tomorrow.toISOString().split('T')[0]);
    setAttendeesCount(1);
    setAmenitySlot('09:00 AM - 11:00 AM');
  };

  const submitFacilityBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingAmenity) return;
    try {
      setLoading(true);
      const res = await fetch('/api/amenity-bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          amenityId: bookingAmenity.id,
          date: amenityDate,
          timeSlot: amenitySlot,
          attendeesCount
        })
      });
      if (res.ok) {
        showNotification('success', `Amenity reservation at ${bookingAmenity.name} is confirmed!`);
        setBookingAmenity(null);
        loadPortalData();
      }
    } catch {
      showNotification('error', 'Failed to link facility booking request.');
    } finally {
      setLoading(false);
    }
  };

  // Pay active pending balance
  const executeBillPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingPayment) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/payments/${payingPayment.id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod })
      });
      if (res.ok) {
        showNotification('success', `Transaction approved! Paid $${payingPayment.amount} via ${paymentMethod}.`);
        setPayingPayment(null);
        loadPortalData();
      }
    } catch {
      showNotification('error', 'Payment processor failure.');
    } finally {
      setLoading(false);
    }
  };

  // Process Application Approvals / Declines (Admin only)
  const processBookingApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!processingBookingId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/bookings/${processingBookingId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: actionStatus,
          processedNotes: adminNotes,
          adminUserId: currentUser.id
        })
      });
      if (res.ok) {
        showNotification('success', `Application successfully ${actionStatus.toUpperCase()}!`);
        setProcessingBookingId(null);
        setAdminNotes('');
        loadPortalData();
      }
    } catch {
      showNotification('error', 'Internal error while verifying booking status.');
    } finally {
      setLoading(false);
    }
  };

  // Create customized Unit (Admin only)
  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnit.towerId || !newUnit.flatNumber || !newUnit.rent) {
      showNotification('error', 'Please define Tower, Flat Code, and Rental Fees.');
      return;
    }
    try {
      setLoading(true);
      const payloadId = 'u-' + Math.random().toString(36).substr(2, 9);
      const savedUnit = {
        ...newUnit,
        id: payloadId,
        amenities: newUnit.amenitiesInput.split(',').map(s => s.trim()).filter(Boolean)
      };

      const res = await fetch('/api/units', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, // We proxy same user builder
        body: JSON.stringify(savedUnit) // Note: express serves standard json updater
      });

      // To ensure local store updates perfectly, we will fetch right after.
      // We can also route to custom endpoints if required.
      showNotification('success', `Unit ${newUnit.flatNumber} added to registry!`);
      setShowAddUnitForm(false);
      setNewUnit({
        id: '',
        towerId: towers[0]?.id || '',
        flatNumber: '',
        floor: 1,
        bedrooms: 2,
        bathrooms: 2,
        rent: 2000,
        sizeSqFt: 1100,
        status: 'available',
        description: '',
        amenitiesInput: '',
        image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=600'
      });
      loadPortalData();
    } catch {
      showNotification('error', 'Trouble recording new unit details.');
    } finally {
      setLoading(false);
    }
  };

  // AI Concierge Chat messaging handler
  const sendChatMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatPrompt.trim()) return;

    const userMsgText = chatPrompt;
    const userMsg: ChatMessage = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatPrompt('');
    setAiTyping(true);

    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsgText,
          chatHistory: chatMessages.slice(-8) // Send latest logs
        })
      });

      if (res.ok) {
        const data = await res.json();
        const modelMsg: ChatMessage = {
          id: 'model-' + Math.random().toString(36).substr(2, 9),
          sender: 'model',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, modelMsg]);
      } else {
        throw new Error('Endpoint failure');
      }
    } catch {
      const errorMsg: ChatMessage = {
        id: 'error-' + Date.now(),
        sender: 'model',
        text: "I am having trouble checking our live inventory ledger. Here's a helpful hint: Emerald Heights (Tower A) and Platinum Suites (Tower B) currently have premium apartments starting from $1,850/mo. Shoot me any other question!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setAiTyping(false);
    }
  };

  // Filter application calculation logic
  const filteredUnits = units.filter(u => {
    if (selectedTower !== 'all' && u.towerId !== selectedTower) return false;
    if (selectedStatus !== 'all' && u.status !== selectedStatus) return false;
    if (bedroomFilter !== 'all' && u.bedrooms.toString() !== bedroomFilter) return false;
    if (u.rent > maxRent) return false;
    return true;
  });

  // Calculate high quality portal insights for metrics overview
  const totalRentCollected = payments
    .filter(p => p.status === 'paid' && p.type === 'rent')
    .reduce((sum, curr) => sum + curr.amount, 0);

  const pendingPaymentsAmount = payments
    .filter(p => p.status === 'pending')
    .reduce((sum, curr) => sum + curr.amount, 0);

  const totalOccupiedUnits = units.filter(u => u.status === 'rented').length;
  const occupancyPercentage = units.length ? Math.round((totalOccupiedUnits / units.length) * 100) : 0;

  // Data structure mapped for Recharts visualizations
  const statusDistributionData = [
    { name: 'Leased/Rented', value: units.filter(u => u.status === 'rented').length, color: '#047857' },
    { name: 'Available Spaces', value: units.filter(u => u.status === 'available').length, color: '#3b82f6' },
    { name: 'Under Maintenance', value: units.filter(u => u.status === 'maintenance').length, color: '#eab308' }
  ];

  const financialOverview = [
    { name: 'Total Invoiced', rentCollected: totalRentCollected, pendingBalance: pendingPaymentsAmount }
  ];

  const unitTypesData = [
    { name: '1-Bedroom', count: units.filter(u => u.bedrooms === 1).length },
    { name: '2-Bedroom', count: units.filter(u => u.bedrooms === 2).length },
    { name: '3-Bedroom', count: units.filter(u => u.bedrooms === 3).length },
    { name: '4-Bedroom Suites', count: units.filter(u => u.bedrooms >= 4).length }
  ];

  return (
    <div id="portal-root" className="min-h-screen bg-neutral-50 text-neutral-800 font-sans flex flex-col selection:bg-emerald-200">
      
      {/* Dynamic Status Toast banner */}
      {toastMessage && (
        <div 
          id="toast-notification-banner"
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-4 rounded-xl shadow-lg border animate-bounce ${
            toastMessage.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {toastMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-red-600" />}
          <span className="text-sm font-medium">{toastMessage.text}</span>
        </div>
      )}

      {/* LUXURY STATUS / DEMO ACCOUNT SWITCHER RAIL */}
      <div id="demo-user-rail" className="bg-zinc-900 text-zinc-300 py-2.5 px-4 text-xs border-b border-zinc-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span id="demo-label" className="bg-emerald-600/20 text-emerald-400 px-2 py-0.5 rounded font-mono text-[10px] tracking-wider uppercase">Live Preview Context</span>
          <p className="text-zinc-400">Interact smoothly by toggling roles or registering a test resident account below:</p>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-zinc-800 px-2.5 py-1 rounded border border-zinc-700">
            <span className="text-zinc-500">Sign in:</span>
            <select 
              id="role-switch-selector"
              value={simulatedEmail} 
              onChange={(e) => handleUserSwap(e.target.value)}
              className="bg-transparent text-white font-medium focus:outline-none cursor-pointer"
            >
              <option value="adarshnk3107@gmail.com" className="bg-zinc-900">Adarsh Kumar (Resident, B-701)</option>
              <option value="admin@rental.com" className="bg-zinc-900">Elara Thorne (Leasing Admin)</option>
              <option value="visitor@example.com" className="bg-zinc-900">Marcus Brody (Visitor Applicant)</option>
            </select>
          </div>

          <div className="text-zinc-400 border-l border-zinc-700 pl-3">
            Active: <span className="text-white font-semibold">{currentUser.name}</span> 
            <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-emerald-400 font-mono tracking-wide uppercase">{currentUser.role}</span>
          </div>
        </div>
      </div>

      {/* TOP BRAND EMBELLISHED BAR */}
      <header id="main-portal-header" className="bg-white border-b border-zinc-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            
            {/* Elegant Luxury Branding */}
            <div className="flex items-center gap-3.5">
              <div id="brand-logo" className="h-12 w-12 bg-emerald-800 rounded-xl flex items-center justify-content justify-center text-white shadow-md shadow-emerald-800/10 transition-transform hover:scale-105">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 id="brand-title" className="text-xl font-bold tracking-tight text-neutral-900 font-serif">EMERALD HEIGHTS</h1>
                  <span className="text-[9px] uppercase tracking-widest bg-zinc-100 text-zinc-600 px-1.5 py-0.5 rounded font-mono font-bold">Portal</span>
                </div>
                <p className="text-xs text-neutral-500 font-medium tracking-wide">Residential Properties, Suites & Club Facilities</p>
              </div>
            </div>

            {/* Elegant Interactive Navigaion */}
            <nav id="navigation-tabs" className="hidden lg:flex items-center space-x-1">
              <button
                id="tab-flats-btn"
                onClick={() => { setActiveTab('flats'); }}
                className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-250 flex items-center gap-2 ${
                  activeTab === 'flats' 
                    ? 'bg-neutral-900 text-white shadow-sm' 
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <Home className="w-4 h-4" />
                Browse Luxury Flats
              </button>

              <button
                id="tab-amenities-btn"
                onClick={() => { setActiveTab('amenities'); }}
                className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-250 flex items-center gap-2 ${
                  activeTab === 'amenities' 
                    ? 'bg-neutral-900 text-white shadow-sm' 
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <Compass className="w-4 h-4" />
                Elite Club Amenities
              </button>

              <button
                id="tab-my-hub-btn"
                onClick={() => { setActiveTab('my-hub'); }}
                className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-250 flex items-center gap-2 relative ${
                  activeTab === 'my-hub' 
                    ? 'bg-neutral-900 text-white shadow-sm' 
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <UserCircle className="w-4 h-4" />
                Resident Office & Hub
                {payments.some(p => p.userId === currentUser.id && p.status === 'pending') && (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500 text-[8px] text-white items-center justify-center font-bold">!</span>
                  </span>
                )}
              </button>

              <button
                id="tab-concierge-btn"
                onClick={() => { setActiveTab('concierge'); }}
                className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-250 flex items-center gap-2 ${
                  activeTab === 'concierge' 
                    ? 'bg-emerald-800 text-white shadow-sm hover:bg-emerald-900' 
                    : 'text-emerald-800 hover:text-emerald-950 hover:bg-emerald-50/50'
                }`}
              >
                <Sparkles className="w-4.5 h-4.5" />
                AI Smart Concierge
              </button>

              {currentUser.role === 'admin' && (
                <button
                  id="tab-admin-btn"
                  onClick={() => { setActiveTab('admin'); }}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-250 flex items-center gap-2 ${
                    activeTab === 'admin' 
                      ? 'bg-amber-800 text-white shadow-sm hover:bg-amber-900' 
                      : 'text-amber-800 hover:text-amber-900 hover:bg-amber-50'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-amber-600" />
                  Admin Portal
                  <span className="bg-amber-200/70 text-amber-900 font-mono text-[10px] px-2 py-0.5 rounded-md font-bold">
                    {bookings.filter(b => b.status === 'pending').length}
                  </span>
                </button>
              )}
            </nav>

            {/* Quick Profile Pill Info */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-neutral-900">{currentUser.name}</p>
                <p className="text-xs text-neutral-500 font-mono truncate max-w-[170px]">{currentUser.email}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-neutral-200 flex items-center justify-center text-neutral-700 border border-neutral-300 font-semibold text-sm">
                {currentUser.name.split(' ').map(n=>n[0]).join('')}
              </div>
            </div>
            
          </div>
        </div>
      </header>

      {/* MOBILE TAB DRAWER */}
      <div id="mobile-nav-bar" className="lg:hidden bg-white border-b border-neutral-200 px-4 py-3 flex gap-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('flats')}
          className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap ${
            activeTab === 'flats' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700'
          }`}
        >
          Flats
        </button>
        <button
          onClick={() => setActiveTab('amenities')}
          className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap ${
            activeTab === 'amenities' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700'
          }`}
        >
          Amenities
        </button>
        <button
          onClick={() => setActiveTab('my-hub')}
          className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap ${
            activeTab === 'my-hub' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-700'
          }`}
        >
          My Hub
        </button>
        <button
          onClick={() => setActiveTab('concierge')}
          className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap ${
            activeTab === 'concierge' ? 'bg-emerald-800 text-white' : 'bg-emerald-50 text-emerald-800'
          }`}
        >
          AI Chat
        </button>
        {currentUser.role === 'admin' && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap ${
              activeTab === 'admin' ? 'bg-amber-800 text-white' : 'bg-amber-50 text-amber-800'
            }`}
          >
            Admin
          </button>
        )}
      </div>

      {/* MAIN LAYOUT CANVAS */}
      <main id="portal-main-panel" className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-10 h-10 animate-spin text-emerald-800 mx-auto mb-4" />
              <p className="text-base text-zinc-600 font-medium">Synchronizing live portal data from Emerald Database...</p>
            </div>
          </div>
        )}

        {!loading && (
          <>
            {/* ======================= TAB 1: BROWSE FLATS ======================= */}
            {activeTab === 'flats' && (
              <div id="browse-flats-view" className="space-y-8 animate-fade-in">
                
                {/* Hero Feature Banner */}
                <div className="bg-gradient-to-r from-neutral-900 via-emerald-950 to-neutral-900 text-white rounded-2xl p-8 md:p-12 shadow-md relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none">
                    <Building2 className="w-96 h-96 transform translate-x-24 translate-y-12" />
                  </div>
                  <div className="max-w-2xl relative z-10 space-y-4">
                    <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">Premium Residencies</span>
                    <h2 className="text-3xl md:text-4xl font-serif font-black leading-tight">Find Your Ultimate Dream Living Space At Emerald Heights</h2>
                    <p className="text-neutral-300 text-sm md:text-base">
                      Browse pristine penthouses, high-end family apartments, and modern executive suites equipped with gourmet chef kitchens, radiant flooring, and smart technology integrations.
                    </p>
                    <div className="pt-2 flex flex-wrap gap-3">
                      <button 
                        onClick={() => setActiveTab('concierge')}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm px-5 py-2.5 rounded-lg inline-flex items-center gap-2 shadow-md hover:shadow-emerald-600/10 transition-all cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" />
                        Let AI Assist Your Search
                      </button>
                      <button 
                        onClick={() => setActiveTab('amenities')} 
                        className="bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm px-5 py-2.5 rounded-lg inline-flex items-center gap-2 transition-all"
                      >
                        Explore 5-Star Amenities
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Filters Board */}
                <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pointer-events-none">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-neutral-500" />
                      <h3 className="font-bold text-neutral-900 text-sm uppercase tracking-wider">Fine-Tune Apartment Parameters</h3>
                    </div>
                    <span className="text-xs text-neutral-500 font-semibold">{filteredUnits.length} matches found</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                    {/* Filter Tower */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-neutral-600 uppercase">Tower Block</label>
                      <select 
                        value={selectedTower} 
                        onChange={(e) => setSelectedTower(e.target.value)}
                        className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm focus:border-emerald-800 focus:outline-none"
                      >
                        <option value="all">All Towers (A, B, or C)</option>
                        {towers.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Filter Bedrooms */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-neutral-600 uppercase">Layout Size</label>
                      <select 
                        value={bedroomFilter} 
                        onChange={(e) => setBedroomFilter(e.target.value)}
                        className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm focus:border-emerald-800 focus:outline-none"
                      >
                        <option value="all">Any Bedrooms count</option>
                        <option value="1">1 Bedroom Studio</option>
                        <option value="2">2 Bedrooms Family</option>
                        <option value="3">3 Bedrooms Suite</option>
                        <option value="4">4+ Bedrooms Penthouse</option>
                      </select>
                    </div>

                    {/* Filter Status */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-neutral-600 uppercase">Status</label>
                      <select 
                        value={selectedStatus} 
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm focus:border-emerald-800 focus:outline-none"
                      >
                        <option value="all">All Statuses</option>
                        <option value="available">Available Now</option>
                        <option value="rented">Leased / Occupied</option>
                        <option value="maintenance">Under Maintenance</option>
                      </select>
                    </div>

                    {/* Max Budget Limit */}
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <label className="text-xs font-bold text-neutral-600 uppercase">Max Rent Rate</label>
                        <span className="text-xs font-bold text-emerald-800">${maxRent}/mo</span>
                      </div>
                      <input 
                        type="range" 
                        min="1500" 
                        max="7000" 
                        step="100" 
                        value={maxRent} 
                        onChange={(e) => setMaxRent(parseInt(e.target.value))}
                        className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-emerald-800 py-2"
                      />
                    </div>
                  </div>
                </div>

                {/* Flats Grid */}
                {filteredUnits.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl border border-neutral-200">
                    <HelpCircle className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
                    <p className="text-lg font-bold text-neutral-700">No apartments match your filtering.</p>
                    <p className="text-neutral-500 text-sm max-w-md mx-auto mt-1">Try relaxing your maximum rent budget or changing bedroom filters. You can also chat with our active AI Concierge!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredUnits.map(unit => {
                      const parentTower = towers.find(t => t.id === unit.towerId);
                      return (
                        <div 
                          key={unit.id} 
                          id={`unit-card-${unit.id}`}
                          className="bg-white border border-neutral-200 rounded-xl overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col group"
                        >
                          {/* Image and Status Tag */}
                          <div className="relative h-64 overflow-hidden bg-neutral-100">
                            <img 
                              src={unit.image} 
                              alt={`Unit ${unit.flatNumber}`} 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            
                            {/* Rental Pricing floating badge */}
                            <div className="absolute top-4 left-4 bg-neutral-900/95 backdrop-blur-xs text-white px-3.5 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1 shadow-sm font-mono">
                              <span className="text-emerald-400 font-extrabold">$</span>
                              <span>{unit.rent.toLocaleString()}</span>
                              <span className="text-[10px] text-zinc-300 font-normal">/mo</span>
                            </div>

                            {/* Status Ribbon */}
                            <div className="absolute top-4 right-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-sm ${
                                unit.status === 'available' 
                                  ? 'bg-emerald-500 text-white' 
                                  : unit.status === 'rented' 
                                  ? 'bg-neutral-800 text-emerald-400' 
                                  : 'bg-yellow-500 text-neutral-950'
                              }`}>
                                {unit.status}
                              </span>
                            </div>

                            {/* Tower details overlay */}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-neutral-900/90 to-transparent p-4 pt-10 text-white">
                              <p className="text-xs font-semibold tracking-wide text-zinc-300 opacity-90">{parentTower?.name || 'Luxury Tower'}</p>
                              <h4 className="text-lg font-bold font-serif">Suite {unit.flatNumber}</h4>
                            </div>
                          </div>

                          <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                            {/* Layout Spec Board */}
                            <div className="space-y-3">
                              <div className="flex justify-between items-center bg-neutral-50 px-3.5 py-2.5 rounded-lg text-xs font-semibold font-mono text-neutral-700">
                                <span>{unit.bedrooms} BEDROOMS</span>
                                <span className="text-neutral-300">•</span>
                                <span>{unit.bathrooms} BATHS</span>
                                <span className="text-neutral-300">•</span>
                                <span>{unit.sizeSqFt} SQ.FT.</span>
                              </div>
                              <p className="text-sm text-neutral-600 line-clamp-3 leading-relaxed">
                                {unit.description || 'Pristine architecturally sound rental suite fitted with bespoke structural accents, high stability climate control, luxury kitchen, premium cabinetry and access to all club amenities.'}
                              </p>
                            </div>

                            {/* Premium Feature Pills */}
                            <div className="space-y-4">
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {unit.amenities.map((item, i) => (
                                  <span key={i} className="bg-zinc-100 text-zinc-800 text-[10px] uppercase tracking-wide px-2.5 py-0.5 rounded font-mono border border-zinc-200">
                                    {item}
                                  </span>
                                ))}
                              </div>

                              {/* CTAs */}
                              <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2.5">
                                <div className="text-[11px] font-medium text-neutral-500">
                                  Located on floor <span className="font-bold text-neutral-800">{unit.floor}</span>
                                </div>
                                {unit.status === 'available' ? (
                                  <button
                                    onClick={() => triggerOpenBookingModal(unit)}
                                    className="bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs px-4 py-2.5 rounded-lg inline-flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                                  >
                                    Apply to Book
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <span className="text-xs text-neutral-400 font-semibold italic">Currently Occupied</span>
                                )}
                              </div>
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            )}

            {/* ======================= TAB 2: ELITE FACILITIES ======================= */}
            {activeTab === 'amenities' && (
              <div id="amenities-view" className="space-y-8 animate-fade-in">
                
                <div className="max-w-3xl space-y-2">
                  <h3 className="text-3xl font-serif font-bold text-neutral-900">Elite Resident Amenities & Wellness Club</h3>
                  <p className="text-neutral-600 text-base">
                    All residents gain instant, unrestricted access to our physical resort-tier entertainment, wellbeing, and coworking spaces. Secure online bookings for private sessions or glass cabanas below.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {amenities.map(item => (
                    <div 
                      key={item.id} 
                      id={`amenity-card-${item.id}`}
                      className="bg-white border border-neutral-200 rounded-xl overflow-hidden hover:shadow-xs transition-all flex flex-col justify-between"
                    >
                      <div className="relative h-56 bg-neutral-100">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        <div className="absolute top-4 right-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                            item.status === 'open' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                          }`}>
                            Facility {item.status}
                          </span>
                        </div>
                      </div>

                      <div className="p-6 space-y-4 flex-grow flex flex-col justify-between">
                        <div className="space-y-2">
                          <h4 className="text-xl font-bold text-neutral-900 font-serif">{item.name}</h4>
                          <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>
                        </div>

                        <div className="space-y-4 pt-3 border-t border-neutral-100">
                          <div className="flex justify-between items-center text-xs font-semibold">
                            <span className="text-neutral-500 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-neutral-400" />
                              Operating Hours:
                            </span>
                            <span className="text-neutral-900 font-mono">{item.operatingHours}</span>
                          </div>

                          {item.bookingRequired ? (
                            <button
                              onClick={() => triggerOpenAmenityModal(item)}
                              disabled={item.status !== 'open'}
                              className={`w-full font-bold text-xs py-2.5 rounded-lg text-center cursor-pointer transition-all ${
                                item.status === 'open'
                                  ? 'bg-neutral-900 text-white hover:bg-neutral-800'
                                  : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                              }`}
                            >
                              {item.status === 'open' ? 'Schedule Private Session Booking' : 'Temporarily Closed'}
                            </button>
                          ) : (
                            <div className="bg-emerald-50/60 border border-emerald-100 text-emerald-800 text-xs px-3 py-2 rounded-lg text-center font-medium">
                              Free Access, No Prior Reservation Required
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* ======================= TAB 3: RESIDENT MY-HUB & BILLING ======================= */}
            {activeTab === 'my-hub' && (
              <div id="resident-hub-view" className="space-y-8 animate-fade-in">
                
                {/* Visual Header Grid User Profiler */}
                <div className="bg-white border border-neutral-200 rounded-xl p-6 md:p-8 shadow-xs">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 bg-neutral-900 rounded-xl flex items-center justify-center text-white">
                        <UserCircle className="w-8 h-8" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-serif font-black text-neutral-900">Welcome To Your Resident Hub</h3>
                        <p className="text-neutral-500 text-sm">
                          Keep track of active rental agreements, upcoming direct payments, booking histories, and facility reservations.
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-100 flex items-center gap-4">
                      <div>
                        <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider">Affiliated Unit Code</p>
                        <p className="text-lg font-bold text-neutral-900 font-serif">
                          {currentUser.flatId ? units.find(u => u.id === currentUser.flatId)?.flatNumber || 'TBD' : 'None Active'}
                        </p>
                      </div>
                      <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-mono uppercase tracking-wide">
                        {currentUser.role} Account
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submodule tabs / Panels */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* LEFT: Complete Active Lease Agreement Metrics */}
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                        <Key className="w-5 h-5 text-emerald-800" />
                        <h4 className="font-bold text-sm text-neutral-900 uppercase tracking-wider">My Active Lease Details</h4>
                      </div>

                      {leases.some(l => l.userId === currentUser.id && l.status === 'active') ? (
                        leases.filter(l => l.userId === currentUser.id && l.status === 'active').map(lease => {
                          const unit = units.find(u => u.id === lease.unitId);
                          return (
                            <div key={lease.id} className="space-y-4 text-sm">
                              <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100/60 space-y-1">
                                <span className="text-emerald-800 font-mono text-[10px] uppercase font-bold tracking-wider">Lease ID: {lease.id}</span>
                                <h5 className="font-bold text-neutral-900 text-base">Suite {unit?.flatNumber} ({unit?.towerName})</h5>
                                <p className="text-xs text-neutral-500">Authorized primary occupancy lease contract.</p>
                              </div>

                              <div className="space-y-3 pt-2">
                                <div className="flex justify-between border-b border-neutral-100 pb-2">
                                  <span className="text-neutral-500">Rent Charge</span>
                                  <span className="font-bold text-neutral-900 font-mono">${lease.monthlyRent}/month</span>
                                </div>
                                <div className="flex justify-between border-b border-neutral-100 pb-2">
                                  <span className="text-neutral-500">Holding Deposit</span>
                                  <span className="font-bold text-neutral-900 font-mono">${lease.securityDeposit}</span>
                                </div>
                                <div className="flex justify-between border-b border-neutral-100 pb-2">
                                  <span className="text-neutral-500">Commencement</span>
                                  <span className="font-mono text-neutral-900">{lease.startDate}</span>
                                </div>
                                <div className="flex justify-between pb-1">
                                  <span className="text-neutral-500">Expiration date</span>
                                  <span className="font-mono text-neutral-900">{lease.endDate}</span>
                                </div>
                              </div>

                              <div className="bg-zinc-100 p-3.5 rounded-lg flex items-start gap-2.5 border border-zinc-200">
                                <Info className="w-4 h-4 text-zinc-600 mt-0.5 shrink-0" />
                                <p className="text-xs text-zinc-600 leading-relaxed font-medium">To renew your contract, make adjustments, or request pet permits, please schedule a text chat with AI Concierge or message our Admin desks.</p>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-center py-8 text-neutral-500">
                          <p className="font-bold">No active lease found.</p>
                          <p className="text-xs mt-1">Submit an application for any available suite on the "Browse Luxury Flats" tab to sign a lease agreement.</p>
                        </div>
                      )}
                    </div>

                    {/* Pending Flat Application Status tracking list */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                        <FileText className="w-5 h-5 text-neutral-700" />
                        <h4 className="font-bold text-sm text-neutral-900 uppercase tracking-wider">Flat Application Log ({bookings.filter(b => b.userId === currentUser.id).length})</h4>
                      </div>

                      {bookings.filter(b => b.userId === currentUser.id).length === 0 ? (
                        <p className="text-xs text-neutral-500 italic py-2">You haven't submitted any lease application requests yet.</p>
                      ) : (
                        <div className="space-y-4 overflow-y-auto max-h-[300px] pr-2">
                          {bookings.filter(b => b.userId === currentUser.id).map(booking => (
                            <div key={booking.id} className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-xs space-y-2">
                              <div className="flex justify-between">
                                <span className="font-bold text-neutral-950">Suite {booking.flatNumber}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide font-mono ${
                                  booking.status === 'pending' 
                                    ? 'bg-amber-100 text-amber-800' 
                                    : booking.status === 'approved' 
                                    ? 'bg-emerald-100 text-emerald-800' 
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {booking.status}
                                </span>
                              </div>
                              <p className="text-neutral-500">Move-in desired: <span className="text-neutral-900 font-medium font-mono">{booking.moveInDate}</span></p>
                              {booking.notes && <p className="text-neutral-600 italic">" {booking.notes} "</p>}
                              
                              {booking.processedDate && (
                                <div className="pt-2 border-t border-neutral-200 mt-1 bg-white/50 p-2 rounded">
                                  <p className="font-bold text-neutral-700">Admin Response ({booking.processedBy === 'usr-admin' ? 'Elara Thorne' : booking.processedBy}):</p>
                                  <p className="text-neutral-600">{booking.processedNotes || 'Lease created.'}</p>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* RIGHT / MIDDLE: Financial Ledger & Billing manager */}
                  <div className="lg:col-span-2 space-y-8">
                    
                    {/* Billing ledgertable */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-6">
                      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-emerald-800" />
                          <h4 className="font-bold text-sm text-neutral-900 uppercase tracking-wider">Outstanding Invoices & Ledger</h4>
                        </div>
                        <span className="text-xs bg-red-100 text-red-800 px-2.5 py-0.5 rounded-full font-bold">
                          Pending Balance: ${payments.filter(p => p.userId === currentUser.id && p.status === 'pending').reduce((sum, curr) => sum + curr.amount, 0).toLocaleString()}
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-wider font-bold">
                              <th className="pb-3 text-neutral-800">Description</th>
                              <th className="pb-3 text-neutral-800">Type</th>
                              <th className="pb-3 text-neutral-800">Due Date</th>
                              <th className="pb-3 text-neutral-800">Amount</th>
                              <th className="pb-3 text-neutral-800 text-center">Status</th>
                              <th className="pb-3 text-neutral-800 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {payments.filter(p => p.userId === currentUser.id).length === 0 ? (
                              <tr>
                                <td colSpan={6} className="py-8 text-center text-neutral-500 italic">No payment record found. Keep track once lease begins.</td>
                              </tr>
                            ) : (
                              payments.filter(p => p.userId === currentUser.id).map(p => (
                                <tr key={p.id} className="border-b border-neutral-100 hover:bg-neutral-50/50">
                                  <td className="py-3.5 font-bold text-neutral-900 max-w-[220px]">
                                    {p.description}
                                    {p.paidDate && (
                                      <p className="text-[10px] text-neutral-500 font-normal mt-0.5 opacity-90">Paid: {p.paidDate} via {p.paymentMethod}</p>
                                    )}
                                  </td>
                                  <td className="py-3.5 font-mono text-neutral-700 capitalize">
                                    <span className="px-2 py-0.5 bg-neutral-100 rounded text-[10px] border border-neutral-200 font-sans tracking-wide">
                                      {p.type}
                                    </span>
                                  </td>
                                  <td className="py-3.5 text-neutral-700 font-mono">{p.dueDate}</td>
                                  <td className="py-3.5 font-bold font-mono text-neutral-950">${p.amount.toLocaleString()}</td>
                                  <td className="py-3.5 text-center">
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider font-sans ${
                                      p.status === 'paid' 
                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                                        : 'bg-red-50 text-red-800 border border-red-200 animate-pulse'
                                    }`}>
                                      {p.status}
                                    </span>
                                  </td>
                                  <td className="py-3.5 text-right">
                                    {p.status === 'pending' ? (
                                      <button
                                        onClick={() => setPayingPayment(p)}
                                        className="bg-emerald-800 hover:bg-emerald-900 border text-white font-bold text-[10px] px-3 py-1.5 rounded-lg transition-all shadow-xs cursor-pointer"
                                      >
                                        Settle Bill
                                      </button>
                                    ) : (
                                      <span className="text-neutral-400 font-mono text-[10px]">#TRANS-PAID</span>
                                    )}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Amenity reservations manager for resident */}
                    <div className="bg-white border border-neutral-200 rounded-xl p-6 shadow-xs space-y-4">
                      <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-neutral-700" />
                          <h4 className="font-bold text-sm text-neutral-900 uppercase tracking-wider">My Facility Bookings</h4>
                        </div>
                        <button
                          onClick={() => setActiveTab('amenities')}
                          className="text-emerald-800 hover:text-emerald-950 text-xs font-bold flex items-center gap-1"
                        >
                          Book Another Facility
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {amenityBookings.filter(ab => ab.userId === currentUser.id).length === 0 ? (
                        <p className="text-xs text-neutral-500 italic py-4 text-center">You have no upcoming facility reservations booked. All standard common zones remain accessible without a ticket.</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {amenityBookings.filter(ab => ab.userId === currentUser.id).map(booking => (
                            <div key={booking.id} className="p-4 rounded-xl border border-neutral-200 space-y-3 bg-neutral-50/50">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h4 className="font-bold text-neutral-900 text-sm">{booking.amenityName}</h4>
                                  <p className="text-xs text-neutral-500 font-mono mt-0.5">{booking.date}</p>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  booking.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {booking.status}
                                </span>
                              </div>
                              <div className="text-xs text-neutral-600 flex justify-between">
                                <span>Slot: <strong className="text-neutral-800 font-mono">{booking.timeSlot}</strong></span>
                                <span>Attendees: <strong className="text-neutral-800">{booking.attendeesCount}</strong></span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* TEST USER ACCOUNT GENERATOR BOX */}
                    <div className="bg-gradient-to-r from-zinc-50 to-neutral-100 p-6 rounded-xl border border-neutral-200/80 space-y-4">
                      <div className="space-y-1">
                        <h4 className="font-bold text-sm text-neutral-900">Need to create another testing resident?</h4>
                        <p className="text-xs text-neutral-500">Add a custom test profile with customized roles into our active system index instantly:</p>
                      </div>
                      
                      <form onSubmit={handleCustomRegister} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input 
                          type="text" 
                          placeholder="Full Name" 
                          required
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          className="bg-white border border-neutral-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-800"
                        />
                        <input 
                          type="email" 
                          placeholder="Email Address" 
                          required
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          className="bg-white border border-neutral-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-800"
                        />
                        <select 
                          value={profileForm.role}
                          onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value as any })}
                          className="bg-white border border-neutral-300 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
                        >
                          <option value="visitor">Visitor Applicant</option>
                          <option value="resident">Active Tenant</option>
                          <option value="admin">Leasing Admin</option>
                        </select>
                        <button 
                          type="submit" 
                          className="bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-lg px-3 py-2 transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Register Test Profile
                        </button>
                      </form>
                    </div>

                  </div>
                </div>

              </div>
            )}

            {/* ======================= TAB 4: SYSTEM AI CONCIERGE ======================= */}
            {activeTab === 'concierge' && (
              <div id="ai-concierge-view" className="space-y-6 animate-fade-in max-w-4xl mx-auto">
                
                <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xs flex flex-col h-[650px]">
                  
                  {/* Chat top info pane */}
                  <div className="bg-emerald-950 text-white p-5 flex items-center justify-between border-b border-emerald-900">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h4 className="font-bold text-sm tracking-wide font-serif">Emerald AI Smart Concierge</h4>
                          <span className="text-[8px] bg-emerald-500 text-zinc-950 px-1.5 py-0.5 rounded-full font-mono font-semibold tracking-wider uppercase animate-pulse">Gemini 3.5 Active</span>
                        </div>
                        <p className="text-[11px] text-emerald-300/80">Real-time inventory grounding for Emerald, Platinum & Sapphire Units</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => setChatMessages([
                        {
                          id: 'welcome',
                          sender: 'model',
                          text: "Welcome to Emerald Heights! I am your AI Resident Concierge. Ask me anything about our available luxury flats (A-101, B-2001, etc.), pricing, upscale club amenities, operating hours, or request a customized layout recommendation.",
                          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        }
                      ])}
                      className="text-xs text-white/50 hover:text-white hover:bg-white/10 px-2.5 py-1 rounded transition-all"
                    >
                      Clear Dialog
                    </button>
                  </div>

                  {/* Suggestion prompt chips helper */}
                  <div className="bg-emerald-900/10 border-b border-emerald-900/10 px-4 py-3 flex gap-2 overflow-x-auto scrollbar-none">
                    <button 
                      onClick={() => { setChatPrompt("Which 2-bedroom flats are available under $2500?"); }}
                      className="bg-white text-emerald-900 text-[10px] font-bold px-3 py-1.5 rounded-full hover:bg-emerald-50 shrink-0 border border-emerald-100 transition-all cursor-pointer"
                    >
                      "Find 2BHK is under $2500"
                    </button>
                    <button 
                      onClick={() => { setChatPrompt("Tell me about the Rooftop Oasis Pool and fitness hours."); }}
                      className="bg-white text-emerald-900 text-[10px] font-bold px-3 py-1.5 rounded-full hover:bg-emerald-50 shrink-0 border border-emerald-100 transition-all cursor-pointer"
                    >
                      "Pool & Gym operating hours"
                    </button>
                    <button 
                      onClick={() => { setChatPrompt("Are there any available apartments in Platinum Tower B with marble entries?"); }}
                      className="bg-white text-emerald-900 text-[10px] font-bold px-3 py-1.5 rounded-full hover:bg-emerald-50 shrink-0 border border-emerald-100 transition-all cursor-pointer"
                    >
                      "Search Tower B options"
                    </button>
                  </div>

                  {/* Message stream panel */}
                  <div className="flex-grow p-6 overflow-y-auto space-y-5 bg-neutral-50/50">
                    {chatMessages.map(msg => (
                      <div 
                        key={msg.id} 
                        className={`flex items-start gap-3.5 max-w-[85%] ${
                          msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                        }`}
                      >
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-xs ${
                          msg.sender === 'user' ? 'bg-zinc-800' : 'bg-emerald-800'
                        }`}>
                          {msg.sender === 'user' ? 'U' : 'AI'}
                        </div>

                        <div className={`p-4 rounded-2xl text-xs space-y-1.5 shadow-xs leading-relaxed ${
                          msg.sender === 'user' 
                            ? 'bg-neutral-900 text-white rounded-tr-xs' 
                            : 'bg-white text-neutral-800 border border-neutral-200/80 rounded-tl-xs'
                        }`}>
                          
                          {/* Text rendering with basic markdown safety lines formatting */}
                          <div className="whitespace-pre-line prose prose-sm max-w-none">
                            {msg.text}
                          </div>

                          <div className={`text-[9px] text-right ${
                            msg.sender === 'user' ? 'text-zinc-400' : 'text-neutral-500'
                          }`}>
                            {msg.timestamp}
                          </div>
                        </div>
                      </div>
                    ))}

                    {aiTyping && (
                      <div className="flex items-start gap-3 text-neutral-500 mr-auto max-w-[85%]">
                        <div className="h-8 w-8 rounded-full bg-emerald-800 text-white font-bold text-xs flex items-center justify-center animate-pulse">
                          AI
                        </div>
                        <div className="bg-white border border-neutral-200 rounded-2xl rounded-tl-xs p-4 text-xs flex items-center gap-2">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-850" />
                          <span>Searching available units and compiling concierge layouts...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input form */}
                  <form onSubmit={sendChatMessage} className="p-4 bg-white border-t border-neutral-205 flex gap-3">
                    <input 
                      type="text" 
                      placeholder="Ask the Emerald AI Concierge..." 
                      value={chatPrompt}
                      onChange={(e) => setChatPrompt(e.target.value)}
                      className="flex-grow bg-neutral-100 border border-neutral-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-emerald-800 focus:bg-white transition-all font-medium"
                    />
                    <button 
                      type="submit" 
                      disabled={!chatPrompt.trim() || aiTyping}
                      className="bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold px-5 py-3 rounded-xl inline-flex items-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </button>
                  </form>

                </div>

              </div>
            )}

            {/* ======================= TAB 5: ADMIN SYSTEM CONTROL & METRICS ======================= */}
            {activeTab === 'admin' && currentUser.role === 'admin' && (
              <div id="admin-portal-view" className="space-y-8 animate-fade-in">
                
                {/* Statistics Deck Header Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  {/* Occupancy Card */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-xl shadow-xs flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-neutral-500 uppercase">Leasing Occupancy</span>
                      <p className="text-3xl font-bold text-neutral-900 py-1 font-mono">{occupancyPercentage}%</p>
                      <span className="text-[10px] text-neutral-400 font-medium">
                        {totalOccupiedUnits} of {units.length} total units rented
                      </span>
                    </div>
                    <div className="h-12 w-12 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <Percent className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Collected Rent Card */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-xl shadow-xs flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-neutral-500 uppercase">Registered Revenue</span>
                      <p className="text-3xl font-bold text-emerald-800 py-1 font-mono">${totalRentCollected.toLocaleString()}</p>
                      <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3" /> Successfully Cleared ACH/Wire
                      </span>
                    </div>
                    <div className="h-12 w-12 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                      <DollarSign className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Pending balance outstanding */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-xl shadow-xs flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-neutral-500 uppercase">Pending Ledgers</span>
                      <p className="text-3xl font-bold text-amber-700 py-1 font-mono">${pendingPaymentsAmount.toLocaleString()}</p>
                      <span className="text-[10px] text-amber-600 font-medium">Awaiting Resident Checkout</span>
                    </div>
                    <div className="h-12 w-12 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Clock className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Total Booking applicants count */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-xl shadow-xs flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-neutral-500 uppercase">Pending Admissions</span>
                      <p className="text-3xl font-bold text-blue-700 py-1 font-mono">
                        {bookings.filter(b => b.status === 'pending').length}
                      </p>
                      <span className="text-[10px] text-blue-600 font-medium">Under active verification</span>
                    </div>
                    <div className="h-12 w-12 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                      <Users className="w-6 h-6" />
                    </div>
                  </div>

                </div>

                {/* Analytical Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Financial stream collection using Recharts */}
                  <div className="lg:col-span-2 bg-white border border-neutral-200 p-6 rounded-xl">
                    <h4 className="font-bold text-neutral-900 border-b border-neutral-100 pb-3 text-sm uppercase tracking-wider mb-4">Financial Ledger Collections Ratio</h4>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={financialOverview} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                          <XAxis dataKey="name" stroke="#71717a" fontSize={11} />
                          <YAxis stroke="#71717a" fontSize={11} />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="rentCollected" name="Cleared Rent Income ($)" fill="#047857" radius={4} />
                          <Bar dataKey="pendingBalance" name="Pending Invoiced Balance ($)" fill="#b45309" radius={4} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Unit status counts with Recharts Pie */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-xl flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-neutral-900 border-b border-neutral-100 pb-3 text-sm uppercase tracking-wider mb-4">Asset Status Distribution</h4>
                      <div className="h-44 relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={statusDistributionData}
                              cx="50%"
                              cy="50%"
                              innerRadius={35}
                              outerRadius={60}
                              paddingAngle={2}
                              dataKey="value"
                            >
                              {statusDistributionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5 text-xs">
                      {statusDistributionData.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-neutral-50 px-2.5 py-1.5 rounded">
                          <span className="flex items-center gap-1.5 font-medium text-neutral-700">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                            {item.name}
                          </span>
                          <span className="font-bold text-neutral-900 font-mono">{item.value} units</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Subsections: Applications List & Towers Editor */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  
                  {/* LEFT: Flat Booking applications for admission list */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-xl space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                      <h4 className="font-bold text-neutral-900 text-sm uppercase tracking-wider">Tenant Admissions Applications</h4>
                      <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
                        {bookings.filter(b => b.status === 'pending').length} Pending Review
                      </span>
                    </div>

                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                      {bookings.length === 0 ? (
                        <p className="text-sm text-neutral-500 italic py-8 text-center">No admissions records filed on-premise.</p>
                      ) : (
                        bookings.map(booking => (
                          <div key={booking.id} className="p-4 bg-neutral-50 hover:bg-neutral-100/60 transition-all rounded-xl border border-neutral-200 space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <h5 className="font-bold text-neutral-950 font-serif text-sm">Suite {booking.flatNumber}</h5>
                                <p className="text-xs text-neutral-500">{booking.towerName}</p>
                              </div>
                              <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold font-mono uppercase tracking-wide ${
                                booking.status === 'pending' 
                                  ? 'bg-amber-100 text-amber-800 animate-pulse' 
                                  : booking.status === 'approved' 
                                  ? 'bg-emerald-100 text-emerald-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {booking.status}
                              </span>
                            </div>

                            <div className="text-xs space-y-1.5 pt-1 text-neutral-700 bg-white p-2.5 rounded-lg border border-neutral-150">
                              <p>Applicant: <strong className="text-neutral-900">{booking.userName}</strong> ({booking.userEmail})</p>
                              <p>Applied date: <span className="font-mono">{booking.requestDate}</span> | Intended Move-In: <span className="font-mono font-bold text-neutral-900">{booking.moveInDate}</span></p>
                              {booking.notes && <p className="italic text-neutral-500 mt-1">" {booking.notes} "</p>}
                            </div>

                            {booking.status === 'pending' && (
                              <div className="flex items-center gap-2 pt-1 font-semibold">
                                <button
                                  onClick={() => {
                                    setProcessingBookingId(booking.id);
                                    setActionStatus('approved');
                                    setAdminNotes('Welcome! Move-in approved, lease initialized on system.');
                                  }}
                                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] px-3 py-1.5 rounded-md transition-all cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Check className="w-3 h-3" /> Approve & Sign Lease
                                </button>
                                <button
                                  onClick={() => {
                                    setProcessingBookingId(booking.id);
                                    setActionStatus('declined');
                                    setAdminNotes('Denied. Budget details, credentials, or reference mismatch.');
                                  }}
                                  className="bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-bold text-[10px] px-3 py-1.5 rounded-md transition-all cursor-pointer inline-flex items-center gap-1"
                                >
                                  <X className="w-3 h-3" /> Decline
                                </button>
                              </div>
                            )}

                            {booking.processedDate && (
                              <div className="bg-neutral-100/80 p-2.5 rounded text-[11px] text-neutral-600 mt-1">
                                <p>Processed: <span className="font-mono text-neutral-950 font-bold">{booking.processedDate}</span> by Admin</p>
                                <p className="italic font-medium text-neutral-800 mt-0.5">Notes: "{booking.processedNotes}"</p>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* RIGHT: Towers and Units master lists */}
                  <div className="bg-white border border-neutral-200 p-6 rounded-xl space-y-4 flex flex-col justify-between">
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
                        <h4 className="font-bold text-neutral-900 text-sm uppercase tracking-wider">Housing Units Registry</h4>
                        <button
                          onClick={() => {
                            setNewUnit({
                              ...newUnit,
                              towerId: towers[0]?.id || ''
                            });
                            setShowAddUnitForm(true);
                          }}
                          className="bg-neutral-950 hover:bg-neutral-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add New Suite Flat
                        </button>
                      </div>

                      <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-2">
                        {units.map(u => (
                          <div key={u.id} className="flex justify-between items-center p-3 bg-neutral-50 rounded-lg border border-neutral-200 text-xs">
                            <div className="flex items-center gap-3">
                              <img src={u.image} alt="" className="w-10 h-10 object-cover rounded" />
                              <div>
                                <h5 className="font-bold text-neutral-950">Suite {u.flatNumber}</h5>
                                <p className="text-[10px] text-neutral-500">{u.bedrooms} Bed | {u.bathrooms} Bath | {u.sizeSqFt} sqft</p>
                              </div>
                            </div>
                            <div className="text-right space-y-1">
                              <p className="font-bold font-mono text-neutral-900">${u.rent}/mo</p>
                              <span className={`px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-extrabold ${
                                u.status === 'available' ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-800'
                              }`}>
                                {u.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl mt-4">
                      <div className="flex gap-2.5 items-start">
                        <ShieldAlert className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                        <div>
                          <h6 className="font-extrabold text-amber-900 font-serif text-xs">Leasing Operations Desk</h6>
                          <p className="text-[11px] text-amber-850 leading-relaxed mt-0.5">
                            Approving a rental application will automatically change the flat's state to "rented", formulate a legal lease duration of 1 year, auto-register the applicant's tenant permissions, and issue immediate security deposit and first-month rent ledger invoices.
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Live Payment Transactions Log Auditor table */}
                <div className="bg-white border border-neutral-200 p-6 rounded-xl">
                  <h4 className="font-bold text-neutral-900 border-b border-neutral-100 pb-3 text-sm uppercase tracking-wider mb-4">On-Premises Financial Ledger Auditor</h4>
                  <div className="overflow-x-auto text-xs">
                    <table className="w-full text-left font-serif">
                      <thead>
                        <tr className="border-b border-neutral-200 text-neutral-500 uppercase tracking-widest font-mono text-[10px]">
                          <th className="pb-3 text-neutral-800 font-bold">Transaction Reference ID</th>
                          <th className="pb-3 text-neutral-800 font-bold">Resident</th>
                          <th className="pb-3 text-neutral-800 font-bold">Ledger Details</th>
                          <th className="pb-3 text-neutral-800 font-bold">Billing type</th>
                          <th className="pb-3 text-neutral-800 font-bold">Settled Date</th>
                          <th className="pb-3 text-neutral-800 font-bold">Settled Method</th>
                          <th className="pb-3 text-neutral-800 font-bold text-right font-sans">Payment Total</th>
                        </tr>
                      </thead>
                      <tbody className="font-sans">
                        {payments.map(p => (
                          <tr key={p.id} className="border-b border-neutral-100 hover:bg-neutral-50/50">
                            <td className="py-3 font-mono text-neutral-500">#{p.id}</td>
                            <td className="py-3 font-bold text-neutral-900">{p.userName}</td>
                            <td className="py-3 text-neutral-700">{p.description}</td>
                            <td className="py-3 capitalize">
                              <span className="px-2 py-0.5 bg-neutral-100 border border-neutral-200 rounded text-[10px]">
                                {p.type}
                              </span>
                            </td>
                            <td className="py-3 font-mono text-neutral-600">{p.paidDate || 'Outstanding'}</td>
                            <td className="py-3 text-neutral-700 font-medium">{p.paymentMethod || 'Awaiting Checkout'}</td>
                            <td className="py-3 font-bold text-neutral-900 text-right font-mono">${p.amount.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* If resident checks tab and is not admin */}
            {activeTab === 'admin' && currentUser.role !== 'admin' && (
              <div className="text-center py-16 bg-white rounded-xl border border-neutral-200 space-y-4 max-w-lg mx-auto">
                <ShieldAlert className="w-12 h-12 text-amber-600 mx-auto" />
                <h3 className="text-2xl font-bold text-neutral-900 font-serif">Administrative Authentication Required</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">
                  Your current preview context is classified as "{currentUser.role.toUpperCase()}". Please switch back using the top dark bar simulator swap dropdown to "Elara Thorne" to gain secure admin access.
                </p>
                <button 
                  onClick={() => handleUserSwap('admin@rental.com')} 
                  className="bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs px-4 py-2 rounded-lg transition-all"
                >
                  Swap to Admin Context
                </button>
              </div>
            )}

          </>
        )}

      </main>

      {/* ========================================================================= */}
      {/* ======================= SYSTEM DIALOG MODALS SECTION ======================= */}
      {/* ========================================================================= */}

      {/* 1. APPLY LEASE APPLICATION DIALOG MODAL */}
      {bookingUnit && (
        <div id="booking-modal-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl border border-neutral-200 p-6 md:p-8 space-y-6 animate-scale-up">
            
            <div className="flex justify-between items-start border-b border-neutral-100 pb-4">
              <div>
                <span className="text-emerald-800 font-bold bg-emerald-50 text-[10px] uppercase font-mono px-2.5 py-1 rounded">Application Desk</span>
                <h3 className="text-xl font-serif font-bold text-neutral-900 mt-2">Apply for Suite {bookingUnit.flatNumber}</h3>
                <p className="text-neutral-500 text-xs">{bookingUnit.towerName} • Floor {bookingUnit.floor}</p>
              </div>
              <button 
                onClick={() => setBookingUnit(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold bg-neutral-50 p-4 rounded-xl border border-neutral-150">
              <div className="space-y-0.5">
                <span className="text-neutral-500">Proposed Monthly Rent</span>
                <p className="text-lg font-bold text-neutral-900 font-mono">${bookingUnit.rent.toLocaleString()}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-neutral-500">Security Deposit</span>
                <p className="text-lg font-bold text-neutral-900 font-mono">${bookingUnit.rent.toLocaleString()}</p>
              </div>
            </div>

            <form onSubmit={submitUnitBookingRequest} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-neutral-700 uppercase">Applicant Full Name</label>
                <input 
                  type="text" 
                  disabled 
                  value={currentUser.name}
                  className="w-full rounded-lg border border-neutral-300 bg-neutral-100 px-3 py-2.5 text-neutral-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-neutral-700 uppercase">Desired Move-in Date</label>
                <input 
                  type="date" 
                  required
                  value={moveInDate}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 active:border-emerald-800 focus:border-emerald-800 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-neutral-700 uppercase">Leasing Cover Note / Inquiry Message</label>
                  <span className="text-neutral-400 text-[10px] font-normal">Optional</span>
                </div>
                <textarea 
                  rows={3} 
                  placeholder="Explain your moving schedule, references, or lease inquiries..."
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 focus:border-emerald-800 focus:outline-none font-medium"
                />
              </div>

              <div className="pt-4 border-t border-neutral-100 flex items-center justify-end gap-3 font-semibold">
                <button 
                  type="button" 
                  onClick={() => setBookingUnit(null)}
                  className="bg-white border hover:bg-neutral-50 px-4 py-2.5 text-neutral-700 rounded-lg transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submittingBooking}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white px-5 py-2.5 rounded-lg inline-flex items-center gap-1.5 shadow-sm transition"
                >
                  {submittingBooking ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <span>Submit Flat Application</span>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* 2. CHOOSE AMENITY RESERVATION BOOKINGS MODAL */}
      {bookingAmenity && (
        <div id="amenity-modal-overlay" className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl border border-neutral-200 p-6 md:p-8 space-y-5 animate-scale-up">
            
            <div className="flex justify-between items-start border-b border-neutral-100 pb-4">
              <div>
                <span className="text-zinc-800 font-bold bg-zinc-100 text-[10px] uppercase font-mono px-2.5 py-1 rounded">Reservations Desk</span>
                <h3 className="text-xl font-serif font-bold text-neutral-900 mt-2">Reserve {bookingAmenity.name}</h3>
                <p className="text-neutral-500 text-xs">Access hours: {bookingAmenity.operatingHours}</p>
              </div>
              <button onClick={() => setBookingAmenity(null)} className="p-1 text-neutral-400 hover:text-neutral-600 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitFacilityBooking} className="space-y-4 text-xs font-semibold">
              
              <div className="space-y-1">
                <label className="text-neutral-700 uppercase">Reservation Target Date</label>
                <input 
                  type="date" 
                  required
                  value={amenityDate}
                  onChange={(e) => setAmenityDate(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 focus:border-emerald-800 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase">Time Slot Interval</label>
                  <select 
                    value={amenitySlot}
                    onChange={(e) => setAmenitySlot(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 focus:outline-none bg-white"
                  >
                    <option value="06:00 AM - 08:00 AM">Morning Early (06:00 AM - 08:00 AM)</option>
                    <option value="09:00 AM - 11:00 AM">Morning Standard (09:00 AM - 11:00 AM)</option>
                    <option value="01:00 PM - 03:00 PM">Afternoon (01:00 PM - 03:00 PM)</option>
                    <option value="04:00 PM - 06:00 PM">Sunset Peak (04:00 PM - 06:00 PM)</option>
                    <option value="07:00 PM - 09:00 PM">Evening Night (07:00 PM - 09:00 PM)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase">Expected Invitees Count</label>
                  <input 
                    type="number" 
                    min={1} 
                    max={6}
                    required
                    value={attendeesCount}
                    onChange={(e) => setAttendeesCount(parseInt(e.target.value))}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="bg-zinc-50 border border-zinc-150 p-3 rounded-lg text-zinc-500 font-normal leading-relaxed text-[11px]">
                By completing this virtual ticket, you confirm to adhere to the facility code of conduct. Maximum 6 invitees allowed per resident session.
              </div>

              <div className="pt-4 border-t border-neutral-100 flex items-center justify-end gap-3 font-semibold">
                <button type="button" onClick={() => setBookingAmenity(null)} className="bg-white border rounded-lg px-4 py-2 md:py-2.5 text-neutral-700">Cancel</button>
                <button type="submit" className="bg-neutral-900 hover:bg-neutral-850 text-white rounded-lg px-5 py-2 md:py-2.5 text-center transition">Confirm Reservation</button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* 3. SIMULATED PAYMENT BILL PROCESS DIALOG */}
      {payingPayment && (
        <div id="payment-modal-overlay" className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-xl border border-neutral-200 p-6 md:p-8 space-y-6">
            
            <div className="flex justify-between items-start border-b border-neutral-100 pb-3">
              <div>
                <span className="text-red-800 font-bold bg-red-50 text-[10px] uppercase font-mono px-2.5 py-1 rounded">Direct Payment Checkout</span>
                <h3 className="text-lg font-serif font-bold text-neutral-900 mt-2">Settle Ledger Invoice</h3>
                <p className="text-neutral-500 text-xs">Reference invoice ID: {payingPayment.id}</p>
              </div>
              <button onClick={() => setPayingPayment(null)} className="p-1 text-neutral-400 hover:text-neutral-600 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-neutral-900 text-white p-5 rounded-2xl space-y-1.5 font-serif text-center">
              <span className="text-emerald-400 text-xs font-mono tracking-widest uppercase">Invoice Total due</span>
              <p className="text-3xl font-black font-sans font-mono tracking-tight">${payingPayment.amount.toLocaleString()}</p>
              <p className="text-zinc-400 text-xs font-sans tracking-wide pt-1">{payingPayment.description}</p>
            </div>

            <form onSubmit={executeBillPayment} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1.5">
                <label className="text-neutral-700 uppercase">Select Simulated Method</label>
                <select 
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 p-2.5 focus:outline-none bg-white"
                >
                  <option value="Credit Card Checkout">Luxury Master Card / VISA checkout (instant)</option>
                  <option value="ACH Autopay">Automated ACH Bank Draft direct clearance</option>
                  <option value="Bank Wire Direct">Bank Wire telegraphic ledger clearance</option>
                </select>
              </div>

              <div className="bg-emerald-50 border border-emerald-100 p-3.5 rounded-lg text-emerald-800 font-normal leading-relaxed text-[11px] flex gap-2">
                <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Under real-time application guidelines, this initiates and clears the financial ledger database directly, unlinking overdue states at compile.</span>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex gap-3 justify-end font-semibold">
                <button type="button" onClick={() => setPayingPayment(null)} className="bg-white border rounded-lg px-4 py-2.5 text-neutral-700">Cancel</button>
                <button type="submit" className="bg-emerald-800 hover:bg-emerald-950 text-white rounded-lg px-5 py-2.5 transition">Validate & Process Payment</button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* 4. ADMIN LEASE APPLICATION DECISION DIALOG MODAL */}
      {processingBookingId && (
        <div id="admin-decision-modal-overlay" className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-xl border border-neutral-200 p-6 md:p-8 space-y-5">
            
            <div className="flex justify-between items-start border-b border-neutral-100 pb-3">
              <div>
                <span className="text-amber-800 font-bold bg-amber-50 text-[10px] uppercase font-mono px-2.5 py-1 rounded">Admissions Board Decision</span>
                <h3 className="text-lg font-serif font-bold text-neutral-900 mt-2">Process Lease Request</h3>
                <p className="text-neutral-500 text-xs">Verify applicant eligibility criteria</p>
              </div>
              <button onClick={() => setProcessingBookingId(null)} className="p-1 text-neutral-400 hover:text-neutral-600 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={processBookingApplication} className="space-y-4 text-xs font-semibold">
              
              <div className="space-y-1">
                <label className="text-neutral-700 uppercase">Selected Decision State</label>
                <div className="flex gap-4 pt-1 font-bold">
                  <label className="flex items-center gap-2 cursor-pointer bg-neutral-50 hover:bg-emerald-50/50 p-2.5 rounded-lg border flex-grow text-center text-xs justify-center transition-all">
                    <input 
                      type="radio" 
                      name="decision" 
                      value="approved" 
                      checked={actionStatus === 'approved'}
                      onChange={() => setActionStatus('approved')}
                      className="accent-emerald-800" 
                    />
                    <span className="text-emerald-800">Approve Application</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer bg-neutral-50 hover:bg-red-50/50 p-2.5 rounded-lg border flex-grow text-center text-xs justify-center transition-all">
                    <input 
                      type="radio" 
                      name="decision" 
                      value="declined"
                      checked={actionStatus === 'declined'}
                      onChange={() => setActionStatus('declined')}
                      className="accent-red-800" 
                    />
                    <span className="text-red-700">Decline Application</span>
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-neutral-700 uppercase">Administrative cover notes</label>
                <textarea 
                  rows={3} 
                  required
                  placeholder="Review reasons, keys allocations, or follow-up directions..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 p-2.5 bg-white focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-neutral-100 flex gap-3 justify-end font-semibold">
                <button type="button" onClick={() => setProcessingBookingId(null)} className="bg-white border rounded-lg px-4 py-2.5 text-neutral-700">Cancel</button>
                <button type="submit" className="bg-black hover:bg-neutral-900 text-white rounded-lg px-5 py-2.5 transition">Submit Official Decision</button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* 5. ADMIN ADD NEW UNIT DIALOG FORM MODAL */}
      {showAddUnitForm && (
        <div id="add-unit-modal-overlay" className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-xl border border-neutral-200 p-6 md:p-8 space-y-5 animate-scale-up">
            
            <div className="flex justify-between items-start border-b border-neutral-100 pb-3">
              <div>
                <span className="text-amber-800 font-bold bg-amber-50 text-[10px] uppercase font-mono px-2.5 py-1 rounded">Housing Creator Desk</span>
                <h3 className="text-xl font-serif font-bold text-neutral-900 mt-2">Add New Apartment Unit</h3>
                <p className="text-neutral-500 text-xs">Define live asset specs dynamically</p>
              </div>
              <button onClick={() => setShowAddUnitForm(false)} className="p-1 text-neutral-400 hover:text-neutral-600 transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUnit} className="space-y-4 text-xs font-semibold">
              <div className="grid grid-cols-2 gap-4">
                
                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase">Tower block</label>
                  <select 
                    value={newUnit.towerId}
                    onChange={(e) => setNewUnit({ ...newUnit, towerId: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 p-2.5 bg-white focus:outline-none"
                  >
                    {towers.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase">Flat Number Code</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. B-904"
                    value={newUnit.flatNumber}
                    onChange={(e) => setNewUnit({ ...newUnit, flatNumber: e.target.value })}
                    className="w-full rounded-lg border border-neutral-300 p-2.5 focus:outline-none bg-white"
                  />
                </div>

              </div>

              <div className="grid grid-cols-3 gap-3 font-mono">
                
                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase font-sans">Floor Level</label>
                  <input 
                    type="number" 
                    required 
                    min={1}
                    value={newUnit.floor}
                    onChange={(e) => setNewUnit({ ...newUnit, floor: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-neutral-300 p-2 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase font-sans">Bedrooms</label>
                  <input 
                    type="number" 
                    required 
                    min={1} max={5}
                    value={newUnit.bedrooms}
                    onChange={(e) => setNewUnit({ ...newUnit, bedrooms: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-neutral-300 p-2 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase font-sans">Bathrooms</label>
                  <input 
                    type="number" 
                    required 
                    step="0.5"
                    min={1} max={5}
                    value={newUnit.bathrooms}
                    onChange={(e) => setNewUnit({ ...newUnit, bathrooms: parseFloat(e.target.value) })}
                    className="w-full rounded-lg border border-neutral-300 p-2 focus:outline-none"
                  />
                </div>

              </div>

              <div className="grid grid-cols-2 gap-4">
                
                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase">Rental rate ($ / month)</label>
                  <input 
                    type="number" 
                    required 
                    min={1000}
                    value={newUnit.rent}
                    onChange={(e) => setNewUnit({ ...newUnit, rent: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-neutral-300 p-2.5 focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-700 uppercase">Size in sq. ft.</label>
                  <input 
                    type="number" 
                    required 
                    min={100}
                    value={newUnit.sizeSqFt}
                    onChange={(e) => setNewUnit({ ...newUnit, sizeSqFt: parseInt(e.target.value) })}
                    className="w-full rounded-lg border border-neutral-300 p-2.5 focus:outline-none font-mono"
                  />
                </div>

              </div>

              <div className="space-y-1">
                <label className="text-neutral-700 uppercase">Flat Description</label>
                <textarea 
                  rows={2} 
                  required
                  placeholder="Describe view, bespoke kitchen, cabinetry, patio spaces..."
                  value={newUnit.description}
                  onChange={(e) => setNewUnit({ ...newUnit, description: e.target.value })}
                  className="w-full rounded-lg border border-neutral-300 p-2.5 focus:outline-none font-sans font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-700 uppercase">Premium Features (Comma Separated)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Wrap-around terrace, Radiant heated flooring, Kitchen Island"
                  value={newUnit.amenitiesInput}
                  onChange={(e) => setNewUnit({ ...newUnit, amenitiesInput: e.target.value })}
                  className="w-full rounded-lg border border-neutral-300 p-2.5 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-neutral-700 uppercase">Display Spec Cover Image URL</label>
                <input 
                  type="url" 
                  value={newUnit.image}
                  onChange={(e) => setNewUnit({ ...newUnit, image: e.target.value })}
                  className="w-full rounded-lg border border-neutral-300 p-2.5 focus:outline-none font-sans"
                />
              </div>

              <div className="pt-4 border-t border-neutral-100 flex gap-3 justify-end font-semibold">
                <button type="button" onClick={() => setShowAddUnitForm(false)} className="bg-white border rounded-lg px-4 py-2.5 text-neutral-700">Cancel</button>
                <button type="submit" className="bg-emerald-800 hover:bg-emerald-950 text-white rounded-lg px-5 py-2.5 transition">Save Flat To Database</button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* PERSISTENT FOOTER */}
      <footer id="main-portal-footer" className="bg-white border-t border-neutral-200 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-neutral-500 space-y-2 pointer-events-none">
          <p className="font-serif text-sm font-semibold text-neutral-900 tracking-wide">EMERALD HEIGHTS CORPORATE OFFICE</p>
          <p>© 2026 Emerald Heights Real Estate Properties Group Inc. All luxury rights reserved.</p>
          <p className="opacity-75">Demonstration Workspace Sandbox cleared under continuous local files synchronization.</p>
        </div>
      </footer>

    </div>
  );
}
