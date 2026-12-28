const router = require('express').Router();
const crypto = require('crypto');
const QR = require('qrcode');
const { hash } = require('./config/db');
const { fail } = require('./utils/helpers');

const DEMO_SECRET = process.env.SECRET || 'smart-parking-vercel-demo-key';
const RATE = Number(process.env.RATE_PER_HOUR || 20);

const sign = d => crypto.createHmac('sha256', DEMO_SECRET).update(d).digest('base64url');
const makeToken = u => {
  const d = Buffer.from(JSON.stringify({ id: u.user_id, role: u.role, exp: Date.now() + 864e5 })).toString('base64url');
  return d + '.' + sign(d);
};
const auth = (...roles) => (req, res, next) => {
  const [d, s] = (req.headers.authorization || '').split('.');
  if (!d || s !== sign(d)) return res.status(401).json({ error: 'Please log in' });
  try {
    req.user = JSON.parse(Buffer.from(d, 'base64url'));
  } catch {
    return res.status(401).json({ error: 'Please log in' });
  }
  if (req.user.exp < Date.now()) return res.status(401).json({ error: 'Please log in again' });
  if (roles.length && !roles.includes(req.user.role)) return res.status(403).json({ error: 'Not allowed' });
  next();
};

function getStore() {
  if (!globalThis.__smartParkingDemo) {
    const adminPass = process.env.ADMIN_PASSWORD || 'Admin@123';
    const staffPass = process.env.STAFF_PASSWORD || 'Staff@123';
    globalThis.__smartParkingDemo = {
      nextId: { user: 3, vehicle: 1, slot: 11, booking: 1, payment: 1 },
      users: [
        { user_id: 1, name: 'Admin', email: 'admin@park.com', phone: null, password_hash: hash(adminPass), role: 'admin' },
        { user_id: 2, name: 'Staff', email: 'staff@park.com', phone: null, password_hash: hash(staffPass), role: 'staff' }
      ],
      vehicles: [],
      slots: Array.from({ length: 10 }, (_, i) => ({
        slot_id: i + 1,
        slot_number: 'A' + (i + 1),
        location: 'Area A',
        status: 'AVAILABLE'
      })),
      bookings: [],
      payments: []
    };
  }
  return globalThis.__smartParkingDemo;
}

function expire() {
  const store = getStore();
  const now = Date.now();
  for (const b of store.bookings) {
    if (b.status === 'RESERVED' && b.expires_at < now) {
      b.status = 'EXPIRED';
      const slot = store.slots.find(s => s.slot_id === b.slot_id);
      if (slot) slot.status = 'AVAILABLE';
    }
  }
}

function hydrate(b) {
  const store = getStore();
  const v = store.vehicles.find(x => x.vehicle_id === b.vehicle_id);
  const s = store.slots.find(x => x.slot_id === b.slot_id);
  const p = store.payments.find(x => x.booking_id === b.booking_id);
  return {
    booking_id: b.booking_id,
    status: b.status,
    qr_token: b.qr_token,
    created_at: new Date(b.created_at).toISOString(),
    start_time: b.start_time ? new Date(b.start_time).toISOString() : null,
    end_time: b.end_time ? new Date(b.end_time).toISOString() : null,
    vehicle_number: v ? v.vehicle_number : '',
    vehicle_type: v ? v.vehicle_type : '',
    slot_number: s ? s.slot_number : '',
    amount: p ? p.amount : null,
    payment_status: p ? p.payment_status : null
  };
}

router.use((req, res, next) => {
  res.setHeader('X-Demo-Mode', 'true');
  expire();
  next();
});

router.post('/register', (req, res) => {
  const store = getStore();
  const { name, email, phone, password } = req.body || {};
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || (password || '').length < 8) {
    fail('Enter name, valid email and a password of 8+ characters');
  }
  const normalized = email.toLowerCase();
  if (store.users.some(u => u.email === normalized)) {
    fail('Already exists, or this vehicle/slot has an active booking', 409);
  }
  store.users.push({
    user_id: store.nextId.user++,
    name: name.trim(),
    email: normalized,
    phone: phone || null,
    password_hash: hash(password),
    role: 'driver'
  });
  res.json({ ok: true, demo: true });
});

router.post('/login', (req, res) => {
  const store = getStore();
  const { email = '', password = '' } = req.body || {};
  const u = store.users.find(x => x.email === email.toLowerCase());
  if (!u || hash(password, u.password_hash.split(':')[0]) !== u.password_hash) {
    fail('Wrong email or password', 401);
  }
  res.json({ token: makeToken(u), role: u.role, name: u.name, demo: true });
});

router.get('/slots', auth(), (req, res) => {
  const store = getStore();
  res.json([...store.slots].sort((a, b) => a.slot_id - b.slot_id));
});

router.post('/book', auth('driver'), (req, res) => {
  const store = getStore();
  const { slotId, type } = req.body || {};
  const number = String(req.body?.vehicle || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (number.length < 6 || number.length > 12 || !['Car', 'Bike', 'SUV'].includes(type) || !slotId) {
    fail('Enter a valid vehicle number, type and slot');
  }
  const slot = store.slots.find(s => s.slot_id === Number(slotId));
  if (!slot || slot.status !== 'AVAILABLE') fail('Slot is not available', 409);

  let v = store.vehicles.find(x => x.vehicle_number === number);
  if (!v) {
    v = { vehicle_id: store.nextId.vehicle++, user_id: req.user.id, vehicle_number: number, vehicle_type: type };
    store.vehicles.push(v);
  } else if (v.user_id !== req.user.id) {
    fail('Vehicle is registered to another account', 409);
  } else {
    v.vehicle_type = type;
  }

  const hasActiveVehicle = store.bookings.some(b => b.vehicle_id === v.vehicle_id && ['RESERVED', 'ACTIVE'].includes(b.status));
  if (hasActiveVehicle) fail('Already exists, or this vehicle/slot has an active booking', 409);

  const now = Date.now();
  store.bookings.push({
    booking_id: store.nextId.booking++,
    user_id: req.user.id,
    vehicle_id: v.vehicle_id,
    slot_id: slot.slot_id,
    created_at: now,
    expires_at: now + 30 * 60 * 1000,
    start_time: null,
    end_time: null,
    status: 'RESERVED',
    qr_token: crypto.randomBytes(24).toString('hex')
  });
  slot.status = 'RESERVED';
  res.json({ ok: true });
});

router.get('/my', auth('driver'), async (req, res) => {
  const store = getStore();
  const rows = store.bookings
    .filter(b => b.user_id === req.user.id)
    .sort((a, b) => b.booking_id - a.booking_id)
    .slice(0, 20)
    .map(hydrate);
  for (const r of rows) {
    if (['RESERVED', 'ACTIVE'].includes(r.status)) {
      r.qr = await QR.toDataURL(r.qr_token, { width: 220 });
    } else {
      delete r.qr_token;
    }
  }
  res.json(rows);
});

router.post('/cancel/:id', auth('driver', 'admin'), (req, res) => {
  const store = getStore();
  const b = store.bookings.find(
    x => x.booking_id === Number(req.params.id) && x.status === 'RESERVED' && (x.user_id === req.user.id || req.user.role === 'admin')
  );
  if (!b) fail('This booking cannot be cancelled', 409);
  b.status = 'CANCELLED';
  const slot = store.slots.find(s => s.slot_id === b.slot_id);
  if (slot) slot.status = 'AVAILABLE';
  res.json({ ok: true });
});

router.post('/scan', auth('staff', 'admin'), (req, res) => {
  const store = getStore();
  const { code, action } = req.body || {};
  if (!code || !['entry', 'exit'].includes(action)) fail('Code and action are required');
  const b = store.bookings.find(x => x.qr_token === String(code).trim());
  if (!b) fail('Invalid QR code', 404);
  const slot = store.slots.find(s => s.slot_id === b.slot_id);

  if (action === 'entry') {
    if (b.status !== 'RESERVED') fail('Entry rejected: booking is ' + b.status, 409);
    b.status = 'ACTIVE';
    b.start_time = Date.now();
    if (slot) slot.status = 'OCCUPIED';
    return res.json({ message: 'Entry recorded' });
  }

  if (b.status !== 'ACTIVE') fail('Exit rejected: booking is ' + b.status, 409);
  const secs = Math.floor((Date.now() - b.start_time) / 1000);
  const fee = Math.max(1, Math.ceil(secs / 3600)) * RATE;
  b.status = 'COMPLETED';
  b.end_time = Date.now();
  if (slot) slot.status = 'AVAILABLE';
  store.payments.push({
    payment_id: store.nextId.payment++,
    booking_id: b.booking_id,
    amount: fee,
    payment_status: 'PENDING',
    paid_at: null
  });
  res.json({ message: `Exit recorded. Fee: ₹${fee}` });
});

router.post('/pay/:id', auth('staff', 'admin'), (req, res) => {
  const store = getStore();
  const p = store.payments.find(x => x.booking_id === Number(req.params.id) && x.payment_status === 'PENDING');
  if (p) {
    p.payment_status = 'PAID';
    p.paid_at = Date.now();
  }
  res.json({ ok: true });
});

router.get('/dashboard', auth('staff', 'admin'), (req, res) => {
  const store = getStore();
  const slots = [...store.slots].sort((a, b) => a.slot_id - b.slot_id);
  const bookings = [...store.bookings]
    .sort((a, b) => (b.end_time || b.start_time || b.created_at) - (a.end_time || a.start_time || a.created_at))
    .slice(0, 30)
    .map(b => {
      const h = hydrate(b);
      delete h.qr_token;
      return h;
    });
  const today = new Date().toDateString();
  const revenue = store.payments
    .filter(p => p.payment_status === 'PAID' && p.paid_at && new Date(p.paid_at).toDateString() === today)
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const typeCounts = {};
  for (const b of store.bookings) {
    if (b.status === 'ACTIVE') {
      const v = store.vehicles.find(x => x.vehicle_id === b.vehicle_id);
      if (v) typeCounts[v.vehicle_type] = (typeCounts[v.vehicle_type] || 0) + 1;
    }
  }
  const types = Object.entries(typeCounts).map(([type, n]) => ({ type, n }));
  const users = req.user.role === 'admin'
    ? store.users.map(({ name, email, phone, role }) => ({ name, email, phone, role }))
    : [];
  res.json({ slots, bookings, revenue, types, users });
});

router.post('/slots', auth('admin'), (req, res) => {
  const store = getStore();
  const number = String(req.body?.number || '').trim().toUpperCase();
  if (!/^[A-Z]\d{1,3}$/.test(number)) fail('Use a slot number like B1');
  if (store.slots.some(s => s.slot_number === number)) {
    fail('Already exists, or this vehicle/slot has an active booking', 409);
  }
  store.slots.push({
    slot_id: store.nextId.slot++,
    slot_number: number,
    location: 'Area ' + number[0],
    status: 'AVAILABLE'
  });
  res.json({ ok: true });
});

module.exports = router;
