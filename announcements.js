// backend/announcements.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'announcements.json');

const readData = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeData = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET all announcements
router.get('/', (req, res) => res.json(readData()));

// 📥 GET single announcement
router.get('/:id', (req, res) => {
  const data = readData();
  const item = data.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Announcement not found' });
  res.json(item);
});

// 📤 CREATE new announcement
router.post('/', (req, res) => {
  const data = readData();
  const newItem = {
    id: Date.now().toString(),
    datePosted: new Date().toISOString().split('T')[0],
    readBy: [],
    isActive: true,
    ...req.body
  };
  data.push(newItem);
  writeData(data);
  res.status(201).json(newItem);
});

// ️ UPDATE announcement (edit content, toggle active/archive)
router.put('/:id', (req, res) => {
  let data = readData();
  const idx = data.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Announcement not found' });
  data[idx] = { ...data[idx], ...req.body };
  writeData(data);
  res.json(data[idx]);
});

// 👁️ MARK AS READ (tracks user/role)
router.post('/:id/read', (req, res) => {
  let data = readData();
  const idx = data.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Announcement not found' });
  
  const userId = req.body.userId || 'guest';
  if (!data[idx].readBy.includes(userId)) {
    data[idx].readBy.push(userId);
  }
  writeData(data);
  res.json(data[idx]);
});

// 🗑️ DELETE announcement
router.delete('/:id', (req, res) => {
  let data = readData();
  const filtered = data.filter(i => i.id !== req.params.id);
  if (filtered.length === data.length) return res.status(404).json({ error: 'Announcement not found' });
  writeData(filtered);
  res.json({ message: 'Announcement deleted successfully' });
});

module.exports = router;