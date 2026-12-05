const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// Serve Frontend Static Files (HTML, CSS, JS, Assets)
app.use(express.static(path.join(__dirname, '../frontend')));

// Database File Path (Automatically switches to /tmp on Vercel)
const isVercel = Boolean(process.env.VERCEL);
const DB_FILE = isVercel
  ? path.join('/tmp', 'local-db.json')
  : path.join(__dirname, 'local-db.json');

// Initialize JSON Database if it doesn't exist
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ notices: [], admissions: [] }, null, 2));
}

const readDB = () => {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (err) {
    return { notices: [], admissions: [] };
  }
};

const writeDB = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// ==========================================
// 1. ADMIN LOGIN API
// ==========================================
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    return res.json({
      message: 'Login successful',
      token: 'js-admin-token-2026'
    });
  }
  res.status(401).json({ message: 'Invalid username or password' });
});

// ==========================================
// 2. DIGITAL NOTICE BOARD APIs
// ==========================================
app.get('/api/notices', (req, res) => {
  const db = readDB();
  res.json(db.notices);
});

app.post('/api/notices', (req, res) => {
  const { title, fileUrl } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Notice title is required' });
  }
  const db = readDB();
  const newNotice = {
    _id: Date.now().toString(),
    title,
    fileUrl: fileUrl || '#',
    date: new Date().toISOString()
  };
  db.notices.unshift(newNotice);
  writeDB(db);
  res.status(201).json(newNotice);
});

app.delete('/api/notices/:id', (req, res) => {
  const db = readDB();
  db.notices = db.notices.filter((n) => n._id !== req.params.id);
  writeDB(db);
  res.json({ message: 'Notice deleted successfully' });
});

// ==========================================
// 3. ADMISSIONS & TOKEN TRACKING APIs
// ==========================================
app.post('/api/admissions', (req, res) => {
  const db = readDB();
  const registrationId = `JS2026-${101 + db.admissions.length}`;
  const newApp = {
    _id: Date.now().toString(),
    registrationId,
    studentName: req.body.studentName,
    dob: req.body.dob,
    grade: req.body.grade,
    parentName: req.body.parentName,
    phone: req.body.phone,
    email: req.body.email,
    prevSchool: req.body.prevSchool || 'N/A',
    status: 'Submitted',
    appliedAt: new Date().toISOString()
  };
  db.admissions.unshift(newApp);
  writeDB(db);
  res.status(201).json({
    message: 'Application submitted successfully',
    registrationId
  });
});

app.get('/api/admissions/track/:regId', (req, res) => {
  const db = readDB();
  const appData = db.admissions.find(
    (a) => a.registrationId.toUpperCase() === req.params.regId.toUpperCase()
  );
  if (!appData) {
    return res.status(404).json({ message: 'Application not found' });
  }
  res.json(appData);
});

app.get('/api/admissions', (req, res) => {
  const db = readDB();
  res.json(db.admissions);
});

app.put('/api/admissions/:id', (req, res) => {
  const db = readDB();
  const index = db.admissions.findIndex((a) => a._id === req.params.id);
  if (index !== -1) {
    db.admissions[index].status = req.body.status;
    writeDB(db);
    return res.json(db.admissions[index]);
  }
  res.status(404).json({ message: 'Application not found' });
});

// Fallback route for frontend index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ==========================================
// 4. SERVER START (LOCAL) & EXPORT (VERCEL)
// ==========================================
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
