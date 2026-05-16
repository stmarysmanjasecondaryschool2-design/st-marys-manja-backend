// backend/server.js
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'st-marys-manja-secret-2026';

app.use(cors());
app.use(express.json());

// Load users
const usersPath = path.join(__dirname, 'users.json');
const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));

// 🔐 Login Route
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });
  const token = jwt.sign({ id: user.email, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token, user: { email: user.email, role: user.role, name: user.name } });
});

// 📷 Badge Upload Setup
const badgeStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (req, file, cb) => cb(null, 'school-badge.png')
});
const uploadBadge = multer({ storage: badgeStorage, limits: { fileSize: 5 * 1024 * 1024 } });

app.post('/api/settings/upload-badge', uploadBadge.single('badge'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const settingsPath = path.join(__dirname, 'settings.json');
  let settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
  settings.school.logoUrl = `http://10.119.54.31:5000/uploads/school-badge.png`;
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));
  res.json({ url: settings.school.logoUrl, message: 'Badge uploaded successfully' });
});

// 📡 API Routes (Clean, No Duplicates)
app.use('/api/students', require('./students'));
app.use('/api/teachers', require('./teachers'));
app.use('/api/subjects', require('./subjects'));
app.use('/api/timetable', require('./timetable'));
app.use('/api/fees', require('./fees'));
app.use('/api/payroll', require('./payroll'));
app.use('/api/settings', require('./settings'));
app.use('/api/assessments', require('./assessments'));
app.use('/api/announcements', require('./announcements'));
app.use('/api/resources', require('./resources'));
app.use('/api/attendance', require('./attendance'));
app.use('/api/departments', require('./departments'));
app.use('/api/appraisals', require('./appraisals'));
app.use('/api/scores', require('./scores')); // 👈 Only ONE declaration

// 📁 Serve Uploaded Files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ✅ Health Check
app.get('/api/health', (req, res) => res.json({ status: 'OK', school: "St Mary's Secondary - Manja" }));

// 🚀 Start Server
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));