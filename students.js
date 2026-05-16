// backend/students.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'students.json');

// Helper functions to read/write JSON
const readStudents = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeStudents = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET all students
router.get('/', (req, res) => {
  res.json(readStudents());
});

// 📥 GET single student
router.get('/:id', (req, res) => {
  const students = readStudents();
  const student = students.find(s => s.id === req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
});

// 📤 CREATE new student
router.post('/', (req, res) => {
  const students = readStudents();
  const newStudent = {
    id: Date.now().toString(),
    ...req.body
  };
  students.push(newStudent);
  writeStudents(students);
  res.status(201).json(newStudent);
});

// ✏️ UPDATE student
router.put('/:id', (req, res) => {
  let students = readStudents();
  const index = students.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Student not found' });
  students[index] = { ...students[index], ...req.body, id: students[index].id };
  writeStudents(students);
  res.json(students[index]);
});

// 🗑️ DELETE student
router.delete('/:id', (req, res) => {
  let students = readStudents();
  const filtered = students.filter(s => s.id !== req.params.id);
  if (filtered.length === students.length) return res.status(404).json({ error: 'Student not found' });
  writeStudents(filtered);
  res.json({ message: 'Student deleted successfully' });
});

module.exports = router;