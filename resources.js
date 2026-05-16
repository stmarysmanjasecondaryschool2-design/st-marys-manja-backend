// backend/resources.js
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'resources.json');
const uploadDir = path.join(__dirname, 'uploads');

// 📁 Ensure upload folder exists
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// 📤 Configure Multer for direct device uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}_${file.originalname.replace(/\s+/g, '_')}`)
});

// ️ Allowed file types for learning
const allowedTypes = [
  'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'video/mp4', 'video/avi', 'video/quicktime',
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/zip', 'application/x-rar-compressed'
];

const fileFilter = (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Invalid file type. Only PDF, Docs, PPT, Excel, Videos, Images & ZIP allowed.'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB limit per file
});

// 📖 Read/Write JSON
const readData = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeData = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

//  UPLOAD Resource
router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  
  const data = readData();
  const newResource = {
    id: Date.now().toString(),
    subject: req.body.subject || 'General',
      class: req.body.class || 'All', // 👈 NEW FIELD
    title: req.body.title || req.file.originalname,
    description: req.body.description || '',
    filename: req.file.filename,
    originalName: req.file.originalname,
    fileType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: req.body.uploadedBy || 'Teacher',
    dateUploaded: new Date().toISOString().split('T')[0],
    downloads: 0
  };
  data.push(newResource);
  writeData(data);
  res.status(201).json(newResource);
});

// 📥 LIST Resources (filter by subject)
router.get('/', (req, res) => {
  const data = readData();
  const subject = req.query.subject;
  if (subject) return res.json(data.filter(r => r.subject === subject));
  res.json(data);
});

// 📥 DOWNLOAD Resource
router.get('/:id/download', (req, res) => {
  const data = readData();
  const resource = data.find(r => r.id === req.params.id);
  if (!resource) return res.status(404).json({ error: 'Resource not found' });
  
  const filePath = path.join(uploadDir, resource.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File missing on server' });

  // Track downloads
  resource.downloads = (resource.downloads || 0) + 1;
  writeData(data);

  res.download(filePath, resource.originalName);
});

// 🗑️ DELETE Resource
router.delete('/:id', (req, res) => {
  let data = readData();
  const idx = data.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Resource not found' });
  
  const filePath = path.join(uploadDir, data[idx].filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  
  data.splice(idx, 1);
  writeData(data);
  res.json({ message: 'Resource deleted successfully' });
});

module.exports = router;