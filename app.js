const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const leaveRoutes = require('./routes/leaveRoutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'leave-mgmt-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use(flash());

app.use((req, res, next) => {
  res.locals.user = req.session.employeeId ? {
    id: req.session.employeeId,
    username: req.session.username,
    role: req.session.role,
    fullName: req.session.fullName
  } : null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

app.use('/', authRoutes);
app.use('/', leaveRoutes);

app.get('/', (req, res) => {
  if (req.session.employeeId) return res.redirect('/dashboard');
  res.redirect('/login');
});

app.use((req, res) => {
  res.status(404).render('pages/404', { title: 'Not Found' });
});

const PORT = process.env.PORT || 3004;
app.listen(PORT, () => {
  console.log(`Leave Management App running on http://localhost:${PORT}`);
});
