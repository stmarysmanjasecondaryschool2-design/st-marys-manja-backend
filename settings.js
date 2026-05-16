// backend/settings.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'settings.json');

// Helper functions
const getSettings = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const saveSettings = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 📥 GET all settings
router.get('/', (req, res) => {
  res.json(getSettings());
});

// ✏️ UPDATE settings (School, Security, Sharing, Grading, Terms)
router.put('/', (req, res) => {
  const current = getSettings();
  const updated = { ...current, ...req.body };
  saveSettings(updated);
  res.json(updated);
});

// 📊 GET specific section (e.g., /api/settings/grading or /api/settings/terms)
router.get('/:section', (req, res) => {
  const settings = getSettings();
  const section = req.params.section;
  if (settings[section] === undefined) {
    return res.status(404).json({ error: 'Section not found' });
  }
  res.json(settings[section]);
});

// 📤 UPDATE specific section
router.put('/:section', (req, res) => {
  const settings = getSettings();
  if (settings[req.params.section] === undefined) {
    return res.status(404).json({ error: 'Section not found' });
  }
  settings[req.params.section] = req.body;
  saveSettings(settings);
  res.json(settings[req.params.section]);
});

module.exports = router;