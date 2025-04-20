const express = require('express');
const router = express.Router();
const financeController = require('../controllers/financeController');

// สร้างบันทึกการเงินใหม่
router.post('/', financeController.createFinance);
// ดูบันทึกการเงินทั้งหมด
router.get('/', financeController.getFinances);
// ดูบันทึกการเงินเดียว
router.get('/:financeId', financeController.getFinanceById);
// แก้ไขบันทึกการเงิน
router.put('/:financeId', financeController.updateFinance);
// ลบบันทึกการเงิน
router.delete('/:financeId', financeController.deleteFinance);

module.exports = router;