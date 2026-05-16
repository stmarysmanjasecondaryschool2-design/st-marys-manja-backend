// backend/assessments.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'assessments.json');

const readData = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeData = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 🔢 Auto-calculate average from AOI scores
const calcAverage = (aoiArray) => {
  if (!aoiArray || aoiArray.length === 0) return 0;
  const sum = aoiArray.reduce((acc, curr) => acc + (Number(curr.score) || 0), 0);
  return parseFloat((sum / aoiArray.length).toFixed(2));
};

// 🔄 Process & auto-update averages for all periods
const processRecord = (record) => {
  if (record.beginning) record.beginning.average = calcAverage(record.beginning.aoi);
  if (record.mid) record.mid.average = calcAverage(record.mid.aoi);
  if (record.endOfCycle) record.endOfCycle.average = calcAverage(record.endOfCycle.aoi);
  return record;
};

// 📥 GET all assessments
router.get('/', (req, res) => res.json(readData()));

// 📥 GET single assessment
router.get('/:id', (req, res) => {
  const data = readData();
  const item = data.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Assessment not found' });
  res.json(item);
});

// 📤 CREATE new assessment
router.post('/', (req, res) => {
  const data = readData();
  const newItem = { id: Date.now().toString(), ...req.body };
  processRecord(newItem);
  data.push(newItem);
  writeData(data);
  res.status(201).json(newItem);
});

// ✏️ UPDATE assessment (auto-recalculates averages)
router.put('/:id', (req, res) => {
  let data = readData();
  const idx = data.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Assessment not found' });
  data[idx] = { ...data[idx], ...req.body };
  processRecord(data[idx]);
  writeData(data);
  res.json(data[idx]);
});

// 🗑️ DELETE assessment
router.delete('/:id', (req, res) => {
  let data = readData();
  const filtered = data.filter(i => i.id !== req.params.id);
  if (filtered.length === data.length) return res.status(404).json({ error: 'Assessment not found' });
  writeData(filtered);
  res.json({ message: 'Assessment deleted successfully' });
});

module.exports = router;