// backend/subjects.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'subjects.json');

const readSubjects = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeSubjects = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET all subjects
router.get('/', (req, res) => res.json(readSubjects()));

// 📥 GET subjects by level (O-Level or A-Level)
router.get('/level/:level', (req, res) => {
  const subjects = readSubjects();
  const filtered = subjects.filter(s => s.level.toLowerCase() === req.params.level.toLowerCase());
  res.json(filtered);
});

// 📤 CREATE new subject
router.post('/', (req, res) => {
  const subjects = readSubjects();
  const newSubject = { id: Date.now().toString(), ...req.body };
  subjects.push(newSubject);
  writeSubjects(subjects);
  res.status(201).json(newSubject);
});

// ✏️ UPDATE subject
router.put('/:id', (req, res) => {
  let subjects = readSubjects();
  const index = subjects.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Subject not found' });
  subjects[index] = { ...subjects[index], ...req.body, id: subjects[index].id };
  writeSubjects(subjects);
  res.json(subjects[index]);
});

// 🗑️ DELETE subject
router.delete('/:id', (req, res) => {
  let subjects = readSubjects();
  const filtered = subjects.filter(s => s.id !== req.params.id);
  if (filtered.length === subjects.length) return res.status(404).json({ error: 'Subject not found' });
  writeSubjects(filtered);
  res.json({ message: 'Subject deleted successfully' });
});

module.exports = router;