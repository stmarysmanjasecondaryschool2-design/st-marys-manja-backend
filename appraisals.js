// backend/appraisals.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'appraisals.json');
const read = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const write = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET appraisals (role-aware filtering)
router.get('/', (req, res) => {
  const data = read();
  const { teacherId, role } = req.query;
  let filtered = data;

  if (teacherId) filtered = filtered.filter(a => a.teacherId === teacherId);
  
  // Role-based visibility
  if (role === 'teacher') filtered = filtered.filter(a => a.teacherId === teacherId);
  else if (role === 'dos') filtered = filtered.filter(a => ['submitted', 'dos_reviewed', 'needs_revision'].includes(a.status));
  else if (role === 'headteacher') filtered = filtered.filter(a => ['dos_reviewed', 'needs_revision', 'approved'].includes(a.status));
  // Admin gets ALL records (no filter applied)

  res.json(filtered);
});

// 📤 CREATE new appraisal
router.post('/', (req, res) => {
  const data = read();
  const newAppraisal = {
    id: Date.now().toString(),
    dateSubmitted: new Date().toISOString().split('T')[0],
    status: 'submitted',
    ...req.body
  };
  data.push(newAppraisal);
  write(data);
  res.status(201).json(newAppraisal);
});

// ✏️ UPDATE appraisal
router.put('/:id', (req, res) => {
  let data = read();
  const idx = data.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Appraisal not found' });
  data[idx] = { ...data[idx], ...req.body };
  write(data);
  res.json(data[idx]);
});

module.exports = router;