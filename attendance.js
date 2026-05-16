// backend/attendance.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'attendance.json');

const readData = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeData = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET attendance records (filter by class & date)
router.get('/', (req, res) => {
  const data = readData();
  const { class: cls, date } = req.query;
  if (cls && date) {
    return res.json(data.find(r => r.class === cls && r.date === date) || null);
  }
  if (cls) return res.json(data.filter(r => r.class === cls));
  res.json(data);
});

// 📤 CREATE or UPDATE daily attendance (Upsert)
router.post('/', (req, res) => {
  let data = readData();
  const { class: cls, date, records } = req.body;
  
  const existingIdx = data.findIndex(r => r.class === cls && r.date === date);
  const newRecord = { 
    id: existingIdx >= 0 ? data[existingIdx].id : Date.now().toString(),
    class: cls,
    date,
    records
  };

  if (existingIdx >= 0) {
    data[existingIdx] = newRecord;
  } else {
    data.push(newRecord);
  }

  writeData(data);
  res.status(existingIdx >= 0 ? 200 : 201).json(newRecord);
});

// 🗑️ DELETE attendance record
router.delete('/:id', (req, res) => {
  let data = readData();
  const filtered = data.filter(r => r.id !== req.params.id);
  if (filtered.length === data.length) return res.status(404).json({ error: 'Record not found' });
  writeData(filtered);
  res.json({ message: 'Attendance record deleted' });
});

module.exports = router;