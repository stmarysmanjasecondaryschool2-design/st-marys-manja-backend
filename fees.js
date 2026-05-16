// backend/fees.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const dbPath = path.join(__dirname, 'fees.json');

const readFees = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'));
const writeFees = (data) => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));

// 💰 Auto-calculate Expected, Paid & Balance
const calculateTotals = (record) => {
  const { tuition, medical, laboratory, computer, entertainment, project, development, otherCharges, mockExam, UNEBRegistration } = record.feeStructure;
  let expected = (tuition || 0) + (medical || 0) + (laboratory || 0) + (computer || 0) + (entertainment || 0) + (project || 0) + (development || 0) + (otherCharges || 0);
  
  // Add candidate fees automatically if marked as candidate
  if (record.isCandidate) {
    expected += (mockExam || 0) + (UNEBRegistration || 0);
  }
  
  const paid = (record.payments || []).reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  return { totalExpected: expected, totalPaid: paid, balance: expected - paid };
};

// 📥 GET all fee records
router.get('/', (req, res) => res.json(readFees()));

// 📥 GET single record
router.get('/:id', (req, res) => {
  const fees = readFees();
  const record = fees.find(f => f.id === req.params.id);
  if (!record) return res.status(404).json({ error: 'Record not found' });
  res.json(record);
});

// 📤 CREATE new fee record
router.post('/', (req, res) => {
  const fees = readFees();
  const newRecord = { id: Date.now().toString(), payments: [], ...req.body };
  const totals = calculateTotals(newRecord);
  newRecord.totalExpected = totals.totalExpected;
  newRecord.totalPaid = totals.totalPaid;
  newRecord.balance = totals.balance;
  fees.push(newRecord);
  writeFees(fees);
  res.status(201).json(newRecord);
});

// ✏️ UPDATE fee structure (auto-recalculates totals)
router.put('/:id', (req, res) => {
  let fees = readFees();
  const index = fees.findIndex(f => f.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Record not found' });
  fees[index] = { ...fees[index], ...req.body };
  const totals = calculateTotals(fees[index]);
  fees[index].totalExpected = totals.totalExpected;
  fees[index].totalPaid = totals.totalPaid;
  fees[index].balance = totals.balance;
  writeFees(fees);
  res.json(fees[index]);
});

// 💳 ADD PAYMENT to existing record
router.post('/:id/payment', (req, res) => {
  let fees = readFees();
  const index = fees.findIndex(f => f.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Record not found' });
  
  const payment = { 
    date: req.body.date || new Date().toISOString().split('T')[0], 
    amount: Number(req.body.amount) || 0, 
    receiptNo: req.body.receiptNo || `REC-${Date.now()}` 
  };
  fees[index].payments.push(payment);
  
  const totals = calculateTotals(fees[index]);
  fees[index].totalExpected = totals.totalExpected;
  fees[index].totalPaid = totals.totalPaid;
  fees[index].balance = totals.balance;
  writeFees(fees);
  res.json(fees[index]);
});

// 🗑️ DELETE record
router.delete('/:id', (req, res) => {
  let fees = readFees();
  const filtered = fees.filter(f => f.id !== req.params.id);
  if (filtered.length === fees.length) return res.status(404).json({ error: 'Record not found' });
  writeFees(filtered);
  res.json({ message: 'Record deleted successfully' });
});

module.exports = router;