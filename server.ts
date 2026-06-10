import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { DB } from './server/db';
import { User, Booking, AmenityBooking } from './src/types';

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize server-side Gemini client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
} else {
  console.warn('GEMINI_API_KEY environment variable is not set. AI Concierge will run in offline fallback mode.');
}

// Global Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- API ROUTES ---

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', datetime: new Date().toISOString() });
});

// 2. User profiling / Simulated sign-in
app.get('/api/user', (req, res) => {
  const email = req.query.email as string;
  if (!email) {
    return res.status(400).json({ error: 'Email parameter is required.' });
  }

  let user = DB.getUserByEmail(email);
  if (!user) {
    // Auto-register as visitor for testing purposes
    user = {
      id: 'usr-' + Math.random().toString(36).substr(2, 9),
      email: email.toLowerCase(),
      name: email.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' '),
      role: 'visitor'
    };
    DB.createOrUpdateUser(user);
  }
  res.json(user);
});

app.post('/api/user', (req, res) => {
  const { id, email, name, role, phone, flatId } = req.body;
  if (!email || !name || !role) {
    return res.status(400).json({ error: 'email, name, and role are required.' });
  }

  const userPayload: User = {
    id: id || 'usr-' + Math.random().toString(36).substr(2, 9),
    email: email.toLowerCase(),
    name,
    role,
    phone,
    flatId
  };

  const saved = DB.createOrUpdateUser(userPayload);
  res.status(200).json(saved);
});

// 3. Get towers
app.get('/api/towers', (req, res) => {
  const towers = DB.getTowers();
  res.json(towers);
});

// 4. Get active units / flats
app.get('/api/units', (req, res) => {
  const units = DB.getUnits();
  res.json(units);
});

// 5. Get amenities list
app.get('/api/amenities', (req, res) => {
  const amenities = DB.getAmenities();
  res.json(amenities);
});

// 6. Request a booking for a flat
app.get('/api/bookings', (req, res) => {
  const userId = req.query.userId as string;
  let bookings = DB.getBookings();
  if (userId) {
    bookings = bookings.filter(b => b.userId === userId);
  }
  res.json(bookings);
});

app.post('/api/bookings', (req, res) => {
  const { userId, unitId, moveInDate, notes } = req.body;
  if (!userId || !unitId || !moveInDate) {
    return res.status(400).json({ error: 'userId, unitId, and moveInDate are required.' });
  }

  const unit = DB.getUnitById(unitId);
  if (!unit) {
    return res.status(404).json({ error: 'Target apartment unit not found.' });
  }
  if (unit.status !== 'available') {
    return res.status(400).json({ error: 'This apartment unit is not currently available for booking.' });
  }

  const bookingPayload: Booking = {
    id: 'b-' + Math.random().toString(36).substr(2, 9),
    userId,
    unitId,
    status: 'pending',
    requestDate: new Date().toISOString().split('T')[0],
    moveInDate,
    notes
  };

  const saved = DB.createBooking(bookingPayload);
  res.json(saved);
});

// Handle admin action: approve/decline flat booking
app.post('/api/bookings/:id/status', (req, res) => {
  const bookingId = req.params.id;
  const { status, processedNotes, adminUserId } = req.body;
  if (!status || (status !== 'approved' && status !== 'declined')) {
    return res.status(400).json({ error: 'A valid status (approved/declined) is required.' });
  }

  const updated = DB.updateBookingStatus(bookingId, status, processedNotes, adminUserId);
  if (!updated) {
    return res.status(404).json({ error: 'Booking application records not found.' });
  }
  res.json(updated);
});

// 7. Get leases
app.get('/api/leases', (req, res) => {
  const leases = DB.getLeases();
  res.json(leases);
});

// 8. Get payments
app.get('/api/payments', (req, res) => {
  const userId = req.query.userId as string;
  let payments = DB.getPayments();
  if (userId) {
    payments = payments.filter(p => p.userId === userId);
  }
  res.json(payments);
});

// Checkout simulated payment
app.post('/api/payments/:id/pay', (req, res) => {
  const paymentId = req.params.id;
  const { paymentMethod } = req.body;
  if (!paymentMethod) {
    return res.status(400).json({ error: 'paymentMethod selection is required.' });
  }

  const paid = DB.payPayment(paymentId, paymentMethod);
  if (!paid) {
    return res.status(404).json({ error: 'Payment invoice not found.' });
  }
  res.json(paid);
});

// 9. Amenity Bookings
app.get('/api/amenity-bookings', (req, res) => {
  const userId = req.query.userId as string;
  let bookings = DB.getAmenityBookings();
  if (userId) {
    bookings = bookings.filter(ab => ab.userId === userId);
  }
  res.json(bookings);
});

app.post('/api/amenity-bookings', (req, res) => {
  const { userId, amenityId, date, timeSlot, attendeesCount } = req.body;
  if (!userId || !amenityId || !date || !timeSlot) {
    return res.status(400).json({ error: 'userId, amenityId, date, and timeSlot are required.' });
  }

  const amenityBookingPayload: AmenityBooking = {
    id: 'ab-' + Math.random().toString(36).substr(2, 9),
    userId,
    amenityId,
    date,
    timeSlot,
    status: 'approved', // Amenity spaces auto-confirm instantly for luxury experience
    attendeesCount: attendeesCount ? parseInt(attendeesCount) : 1
  };

  const saved = DB.createAmenityBooking(amenityBookingPayload);
  res.json(saved);
});

app.post('/api/amenity-bookings/:id/status', (req, res) => {
  const id = req.params.id;
  const { status } = req.body;
  if (!status || (status !== 'approved' && status !== 'declined')) {
    return res.status(400).json({ error: 'Valid status required.' });
  }

  const updated = DB.processAmenityBooking(id, status);
  if (!updated) {
    return res.status(404).json({ error: 'Amenity booking reference not found.' });
  }
  res.json(updated);
});

// 10. AI Concierge Smart Assistant with Search & Recommendation Grounding
app.post('/api/ai/recommend', async (req, res) => {
  const { prompt, chatHistory } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'A user prompt or query is required.' });
  }

  // Gather actual units, towers, and amenities as dynamic context
  const units = DB.getUnits();
  const towers = DB.getTowers();
  const amenities = DB.getAmenities();

  // Create highly structured context
  const unitContext = units.map(u => 
    `- Flat ${u.flatNumber} (Tower: ${u.towerName}, Floor: ${u.floor}): ${u.bedrooms} Bed, ${u.bathrooms} Bath, ${u.sizeSqFt} sqft, Rental Rate: $${u.rent}/month. Status: ${u.status}. Description: ${u.description}`
  ).join('\n');

  const amenityContext = amenities.map(a => 
    `- ${a.name}: Status is ${a.status}. Hours: ${a.operatingHours}. Detail: ${a.description} (Requires booking: ${a.bookingRequired})`
  ).join('\n');

  const systemPrompt = `You are the elite "Emerald AI Concierge" for the modern Residential Apartment Rental Portal of Emerald, Platinum & Sapphire Heights.
You help prospective residents with flat selection, matching rental queries, explaining premium amenities, and answering general building questions.

Here is the exact real-time live data of our building assets:
============================
AVAILABLE TOWERS:
${towers.map(t => `- ${t.name}: ${t.description}`).join('\n')}

APARTMENT FLATS (UNITS):
${unitContext}

PREMIUM BUILDING AMENITIES:
${amenityContext}
============================

RULES OF ENGAGEMENT:
1. ONLY recommend apartments that are marked as "available". Never recommend rented or maintenance units unless explicitly asked about them.
2. Be extremely polite, professional, and sophisticated, acting as a 5-star concierge.
3. Suggest specific flats with rates and sizes.
4. Keep the responses concise, visual (using bullet points and markdown tables if helpful), and scannable.
5. If no flats match the exact budget or criteria, suggest the closest available option and politely explain the features.
6. Address the user directly and warmly. Set the local context as premium luxury rental living.`;

  try {
    if (!ai) {
      // Offline high-quality fallback if API key is missing
      return res.json({
        text: `### Emerald AI Concierge (Offline Mode)

Thank you for your inquiry! My live connection is currently running in offline demonstration mode.

Here is an immediate breakdown of our available properties matching your criteria:
${units.filter(u => u.status === 'available').slice(0, 2).map(u => `* **${u.flatNumber}** (${u.bedrooms} Bed / ${u.bathrooms} Bath - ${u.sizeSqFt} sqft): Renting at **$${u.rent}/mo** with high-end design inclusions.`).join('\n')}

Please let me know if you would like me to compile a viewing schedule or connect you to our Admin leasing office!`
      });
    }

    // Format historical messages for Gemini chat
    const formattedHistory = (chatHistory || []).map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    // Generate output utilizing the correct modern SDK method
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        ...formattedHistory,
        { text: prompt }
      ],
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7
      }
    });

    res.json({ text: response.text || 'My apologies, I could not process your request at this moment.' });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: 'AI processing failed', details: error.message });
  }
});

// Middleware for Vite in development, serve compiled assets in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    console.log('Starting server in DEVELOPMENT mode with Vite integration...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    console.log('Starting server in PRODUCTION mode...');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server successfully started. Listening on http://localhost:${PORT}`);
  });
}

startServer();
