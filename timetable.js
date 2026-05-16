// backend/timetable.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'timetable.json');

const readTimetable = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeTimetable = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET all timetable entries
router.get('/', (req, res) => res.json(readTimetable()));

// 📥 GET by class & day (for viewing a specific class schedule)
router.get('/class/:className/day/:day', (req, res) => {
  const entries = readTimetable();
  const filtered = entries.filter(e => 
    e.class === req.params.className && e.day.toLowerCase() === req.params.day.toLowerCase()
  );
  res.json(filtered);
});

// 📤 CREATE new timetable entry
router.post('/', (req, res) => {
  const entries = readTimetable();
  const newEntry = { id: Date.now().toString(), ...req.body };
  entries.push(newEntry);
  writeTimetable(entries);
  res.status(201).json(newEntry);
});

// ✏️ UPDATE entry
router.put('/:id', (req, res) => {
  let entries = readTimetable();
  const index = entries.findIndex(e => e.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Entry not found' });
  entries[index] = { ...entries[index], ...req.body, id: entries[index].id };
  writeTimetable(entries);
  res.json(entries[index]);
});

// 🗑️ DELETE entry
router.delete('/:id', (req, res) => {
  let entries = readTimetable();
  const filtered = entries.filter(e => e.id !== req.params.id);
  if (filtered.length === entries.length) return res.status(404).json({ error: 'Entry not found' });
  writeTimetable(filtered);
  res.json({ message: 'Entry deleted successfully' });
});

module.exports = router;