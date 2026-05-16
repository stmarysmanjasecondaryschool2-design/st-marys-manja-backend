// backend/payroll.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'payroll.json');

const readPayroll = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writePayroll = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 💰 Auto-calculate totals for payslip
const calculateTotals = (record) => {
  const totalAllowances = (record.allowances || []).reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
  const totalDeductions = (record.deductions || []).reduce((sum, d) => sum + (Number(d.amount) || 0), 0);
  const grossSalary = (Number(record.baseSalary) || 0) + totalAllowances;
  const netSalary = grossSalary - totalDeductions;
  return { totalAllowances, totalDeductions, grossSalary, netSalary };
};

// 📥 GET all payroll records
router.get('/', (req, res) => res.json(readPayroll()));

// 📥 GET single record
router.get('/:id', (req, res) => {
  const payroll = readPayroll();
  const record = payroll.find(p => p.id === req.params.id);
  if (!record) return res.status(404).json({ error: 'Record not found' });
  res.json(record);
});

// 📤 CREATE new payroll entry
router.post('/', (req, res) => {
  const payroll = readPayroll();
  const newRecord = { id: Date.now().toString(), status: 'Pending', ...req.body };
  const totals = calculateTotals(newRecord);
  Object.assign(newRecord, totals);
  newRecord.initiatedBy = req.body.initiatedBy || 'Bursar';
  payroll.push(newRecord);
  writePayroll(payroll);
  res.status(201).json(newRecord);
});

// ✏️ UPDATE record (re-calculates totals)
router.put('/:id', (req, res) => {
  let payroll = readPayroll();
  const index = payroll.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Record not found' });
  payroll[index] = { ...payroll[index], ...req.body };
  const totals = calculateTotals(payroll[index]);
  Object.assign(payroll[index], totals);
  writePayroll(payroll);
  res.json(payroll[index]);
});

// ✅ APPROVE by Headteacher
router.post('/:id/approve', (req, res) => {
  let payroll = readPayroll();
  const index = payroll.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Record not found' });
  payroll[index].status = 'Approved';
  payroll[index].approvedBy = req.body.approvedBy || 'Headteacher';
  payroll[index].approvedDate = new Date().toISOString().split('T')[0];
  writePayroll(payroll);
  res.json(payroll[index]);
});

// 🗑️ DELETE record
router.delete('/:id', (req, res) => {
  let payroll = readPayroll();
  const filtered = payroll.filter(p => p.id !== req.params.id);
  if (filtered.length === payroll.length) return res.status(404).json({ error: 'Record not found' });
  writePayroll(filtered);
  res.json({ message: 'Record deleted successfully' });
});

module.exports = router;