const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static assets
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Default relays configuration passed to views
const DEFAULT_RELAYS = [
  'wss://relay.damus.io',
  'wss://nos.lol',
  'wss://relay.nostr.band',
  'wss://nostr.mom',
  'wss://purplepag.es',
  'wss://relay.snort.social',
  'wss://offchain.pub'
];

// Default community channels
const DEFAULT_CHANNELS = [
  '#global',
  '#indonesia',
  '#crypto',
  '#dev',
  '#nostr',
  '#bitcoin',
  '#technology',
  '#art',
  '#gaming',
  '#music'
];

// Security Headers middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

// Routes
app.get('/', (req, res) => {
  res.render('index', {
    pageTitle: 'NOSTR Community E2E Chat',
    relays: DEFAULT_RELAYS,
    channels: DEFAULT_CHANNELS
  });
});

app.get('/login', (req, res) => {
  res.render('login', {
    pageTitle: 'Identitas & Akses Nostr',
    relays: DEFAULT_RELAYS
  });
});

app.get('/maps', (req, res) => {
  res.render('maps', {
    pageTitle: 'Peta Komunitas & SOS Nostr',
    relays: DEFAULT_RELAYS,
    channels: DEFAULT_CHANNELS
  });
});

app.get('/terms', (req, res) => {
  res.render('terms', {
    pageTitle: 'Terms of Service - Syarat & Ketentuan',
    relays: DEFAULT_RELAYS
  });
});

app.get('/privacy', (req, res) => {
  res.render('privacy', {
    pageTitle: 'Privacy Policy - Kebijakan Privasi',
    relays: DEFAULT_RELAYS
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`  NOSTR E2E Chat System Server Running!`);
  console.log(`  URL: http://localhost:${PORT}`);
  console.log(`  Mode: Decoupled / Community-Driven (No Admin)`);
  console.log(`==================================================`);
});
