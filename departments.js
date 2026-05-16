// backend/departments.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'departments.json');

const readData = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeData = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET all departments
router.get('/', (req, res) => res.json(readData()));

// 📥 GET single department
router.get('/:id', (req, res) => {
  const data = readData();
  const dept = data.find(d => d.id === req.params.id);
  if (!dept) return res.status(404).json({ error: 'Department not found' });
  res.json(dept);
});

// 📤 CREATE department
router.post('/', (req, res) => {
  const data = readData();
  const newDept = {
    id: Date.now().toString(),
    name: req.body.name,
    head: req.body.head || '',
    assistants: req.body.assistants || [],
    goals: req.body.goals || '',
    isActive: true
  };
  data.push(newDept);
  writeData(data);
  res.status(201).json(newDept);
});

// ✏️ UPDATE department
router.put('/:id', (req, res) => {
  let data = readData();
  const idx = data.findIndex(d => d.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Department not found' });
  data[idx] = { ...data[idx], ...req.body };
  writeData(data);
  res.json(data[idx]);
});

// 🗑️ DELETE department
router.delete('/:id', (req, res) => {
  let data = readData();
  const filtered = data.filter(d => d.id !== req.params.id);
  if (filtered.length === data.length) return res.status(404).json({ error: 'Department not found' });
  writeData(filtered);
  res.json({ message: 'Department deleted successfully' });
});

// 🎯 GET all available roles (for Teachers dropdown)
router.get('/roles', (req, res) => {
  const data = readData();
  const roles = [];
  data.forEach(d => {
    if (d.name) {
      roles.push(`Head of ${d.name}`);
      roles.push(`Assistant - ${d.name}`);
    }
  });
  // Add standard system roles
  roles.push('Class Teacher', 'Sports Coordinator', 'Discipline Master', 'Exam Coordinator', 'Librarian', 'ICT Coordinator');
  res.json([...new Set(roles)]); // Remove duplicates
});

module.exports = router;