/**
 * Controller สำหรับการจัดการการเงิน (Finance)
 * ทุก response เป็นภาษาไทย
 */

exports.createFinance = async (req, res) => {
  const { type, amount, note } = req.body;
  if (!type || !amount) {
    return res.status(400).json({ message: 'กรุณาระบุประเภทและจำนวนเงิน' });
  }
  // TODO: Prisma create finance (stub)
  return res.status(201).json({ message: 'บันทึกการเงินสำเร็จ', finance: { id: 1, type, amount, note } });
};

exports.getFinances = async (req, res) => {
  // TODO: Prisma findMany finances (stub)
  return res.status(200).json([
    { id: 1, type: 'saving', amount: 5000, note: 'ออมเงินเดือนเมษายน' },
    { id: 2, type: 'investment', amount: 10000, note: 'ลงทุนกองทุนรวม' }
  ]);
};

exports.getFinanceById = async (req, res) => {
  const { financeId } = req.params;
  // TODO: Prisma findUnique finance (stub)
  if (financeId === '1') {
    return res.status(200).json({ id: 1, type: 'saving', amount: 5000, note: 'ออมเงินเดือนเมษายน' });
  } else {
    return res.status(404).json({ message: 'ไม่พบข้อมูลการเงิน' });
  }
};

exports.updateFinance = async (req, res) => {
  const { financeId } = req.params;
  const { type, amount, note } = req.body;
  // TODO: Prisma update finance (stub)
  if (financeId === '1') {
    return res.status(200).json({ message: 'แก้ไขข้อมูลการเงินสำเร็จ', finance: { id: 1, type, amount, note } });
  } else {
    return res.status(404).json({ message: 'ไม่พบข้อมูลการเงิน' });
  }
};

exports.deleteFinance = async (req, res) => {
  const { financeId } = req.params;
  // TODO: Prisma delete finance (stub)
  if (financeId === '1') {
    return res.status(200).json({ message: 'ลบข้อมูลการเงินสำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบข้อมูลการเงิน' });
  }
};