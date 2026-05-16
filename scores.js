const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'scores.json');
const read = () => { try { return JSON.parse(fs.readFileSync(dbPath, 'utf8')); } catch { return []; } };
const write = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

const SCORE_LIMITS = { 'AOI 1':3, 'AOI 2':3, 'AOI 3':3, 'AOI 4':3, 'AOI 5':3, 'Project':10, 'Generic Skills':10, 'End of Cycle':100 };

router.get('/', (req, res) => {
  const data = read();
  const { class: cls, subject, term, assessmentType, year } = req.query;
  let filtered = data;
  if (cls) filtered = filtered.filter(d => d.class === cls);
  if (subject) filtered = filtered.filter(d => d.subject === subject);
  if (term) filtered = filtered.filter(d => d.term == term);
  if (assessmentType) filtered = filtered.filter(d => d.assessmentType === assessmentType);
  if (year) filtered = filtered.filter(d => d.year == year);
  res.json(filtered);
});

router.post('/', (req, res) => {
  const data = read();
  const { class: cls, subject, term, year, assessmentType, teacher, entries } = req.body;
  const max = SCORE_LIMITS[assessmentType] || 100;
  const validEntries = entries.map(e => ({ ...e, score: Math.min(Math.max(Number(e.score) || 0, 0), max) }));
  const idx = data.findIndex(d => d.class === cls && d.subject === subject && d.term == term && d.assessmentType === assessmentType && d.year == year);
  const record = { id: idx >= 0 ? data[idx].id : Date.now().toString(), class: cls, subject, term, year, assessmentType, teacher, entries: validEntries, updatedAt: new Date().toISOString() };
  if (idx >= 0) data[idx] = record; else data.push(record);
  write(data);
  res.status(idx >= 0 ? 200 : 201).json(record);
});

router.delete('/:id', (req, res) => {
  let data = read();
  const filtered = data.filter(d => d.id !== req.params.id);
  if (filtered.length === data.length) return res.status(404).json({ error: 'Not found' });
  write(filtered);
  res.json({ message: 'Deleted' });
});

module.exports = router;