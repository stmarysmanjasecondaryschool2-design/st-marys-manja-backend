// backend/teachers.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'teachers.json');

const readTeachers = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeTeachers = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET all teachers
router.get('/', (req, res) => res.json(readTeachers()));

// 📥 GET single teacher
router.get('/:id', (req, res) => {
  const teachers = readTeachers();
  const teacher = teachers.find(t => t.id === req.params.id);
  if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
  res.json(teacher);
});

// 📤 CREATE new teacher
router.post('/', (req, res) => {
  const teachers = readTeachers();
  const newTeacher = { id: Date.now().toString(), ...req.body };
  teachers.push(newTeacher);
  writeTeachers(teachers);
  res.status(201).json(newTeacher);
});

// ✏️ UPDATE teacher
router.put('/:id', (req, res) => {
  let teachers = readTeachers();
  const index = teachers.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Teacher not found' });
  teachers[index] = { ...teachers[index], ...req.body, id: teachers[index].id };
  writeTeachers(teachers);
  res.json(teachers[index]);
});

// 🗑️ DELETE teacher
router.delete('/:id', (req, res) => {
  let teachers = readTeachers();
  const filtered = teachers.filter(t => t.id !== req.params.id);
  if (filtered.length === teachers.length) return res.status(404).json({ error: 'Teacher not found' });
  writeTeachers(filtered);
  res.json({ message: 'Teacher deleted successfully' });
});

module.exports = router;