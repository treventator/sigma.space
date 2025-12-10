const express = require('express');
const router = express.Router();
const financeController = require('../controllers/financeController');
const { authenticate } = require('../middlewares/auth');

// สร้างบันทึกการเงินใหม่
router.post('/', authenticate, financeController.createFinance);
// ดูบันทึกการเงินทั้งหมด
router.get('/', authenticate, financeController.getFinances);
// ดูบันทึกการเงินเดียว
router.get('/:financeId', authenticate, financeController.getFinanceById);
// แก้ไขบันทึกการเงิน
router.put('/:financeId', authenticate, financeController.updateFinance);
// ลบบันทึกการเงิน
router.delete('/:financeId', authenticate, financeController.deleteFinance);

module.exports = router;