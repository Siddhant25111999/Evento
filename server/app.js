require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const session = require('express-session');
const methodOverride = require('method-override');
const { errorHandler } = require('./app/middleware/error');

// ====== ROUTES ======
const authRoutes = require('./app/routes/auth.routes');
const eventRoutes = require('./app/routes/event.routes');
const regRoutes = require('./app/routes/registration.routes');
const adminRoutes = require('./app/routes/admin');
const paymentRoutes = require('./app/routes/payment.routes');
const blogroutes= require("./app/routes/blog")
const app = express();


// ====== MIDDLEWARE ======
// Body parsers
app.use(express.urlencoded({ extended: true })); // for form submissions
app.use(express.json()); // for JSON APIs

// Logger
app.use(morgan('dev'));

// Cookie parser
app.use(cookieParser());

// Method override (for supporting PUT/DELETE via forms)
app.use(methodOverride('_method'));

// CORS (adjust origin for production!)
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

// Sessions (only for admin panel, not API auth)
app.use(session({
  secret: process.env.SESSION_SECRET || 'supersecretkey', // 🔑 use env var in production
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // set secure: true when using https
}));

// ====== VIEW ENGINE ======
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// 👆 Put views folder inside /server/views (same level as app.js) for cleaner paths

// ====== ROUTES ======
// API routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', regRoutes);
app.use('/api', blogroutes);



app.use('/payments', paymentRoutes);
// Admin panel routes (EJS pages)
app.use('/admin', adminRoutes);

// ====== STATIC FILES ======
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ====== HEALTH CHECK ======
app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/payments', paymentRoutes);
// ====== ERROR HANDLER ======
app.use(errorHandler);

module.exports = app;
