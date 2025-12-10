/**
 * Controller สำหรับการจัดการการเงิน (Finance)
 * ทุก response เป็นภาษาไทย
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.createFinance = async (req, res) => {
  const { type, amount, metric, note } = req.body;
  const userId = req.user.id;

  if (!type || !amount) {
    return res.status(400).json({ message: 'กรุณาระบุประเภทและจำนวนเงิน' });
  }

  try {
    const newFinance = await prisma.financeEntry.create({
      data: {
        userId,
        type,
        amount: parseFloat(amount),
        metric: metric || 'THB',
        note: note || null
      }
    });
    return res.status(201).json({
      success: true,
      message: 'บันทึกการเงินสำเร็จ',
      data: newFinance
    });
  } catch (error) {
    console.error('Error creating finance entry:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการบันทึกการเงิน' });
  }
};

exports.getFinances = async (req, res) => {
  const userId = req.user.id;

  try {
    const finances = await prisma.financeEntry.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({
      success: true,
      data: finances
    });
  } catch (error) {
    console.error('Error fetching finance entries:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการเงิน' });
  }
};

exports.getFinanceById = async (req, res) => {
  const { financeId } = req.params;
  const userId = req.user.id;

  try {
    const finance = await prisma.financeEntry.findUnique({
      where: { id: financeId }
    });

    if (!finance) {
      return res.status(404).json({ message: 'ไม่พบข้อมูลการเงิน' });
    }

    if (finance.userId !== userId) {
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้' });
    }

    return res.status(200).json({
      success: true,
      data: finance
    });
  } catch (error) {
    console.error('Error fetching finance entry:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการเงิน' });
  }
};

exports.updateFinance = async (req, res) => {
  const { financeId } = req.params;
  const { type, amount, metric, note } = req.body;
  const userId = req.user.id;

  try {
    const existingFinance = await prisma.financeEntry.findUnique({
      where: { id: financeId }
    });

    if (!existingFinance) {
      return res.status(404).json({ message: 'ไม่พบข้อมูลการเงิน' });
    }

    if (existingFinance.userId !== userId) {
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์แก้ไขข้อมูลนี้' });
    }

    const updatedFinance = await prisma.financeEntry.update({
      where: { id: financeId },
      data: {
        type: type !== undefined ? type : existingFinance.type,
        amount: amount !== undefined ? parseFloat(amount) : existingFinance.amount,
        metric: metric !== undefined ? metric : existingFinance.metric,
        note: note !== undefined ? note : existingFinance.note
      }
    });

    return res.status(200).json({
      success: true,
      message: 'แก้ไขข้อมูลการเงินสำเร็จ',
      data: updatedFinance
    });
  } catch (error) {
    console.error('Error updating finance entry:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการแก้ไขข้อมูลการเงิน' });
  }
};

exports.deleteFinance = async (req, res) => {
  const { financeId } = req.params;
  const userId = req.user.id;

  try {
    const existingFinance = await prisma.financeEntry.findUnique({
      where: { id: financeId }
    });

    if (!existingFinance) {
      return res.status(404).json({ message: 'ไม่พบข้อมูลการเงิน' });
    }

    if (existingFinance.userId !== userId) {
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์ลบข้อมูลนี้' });
    }

    await prisma.financeEntry.delete({
      where: { id: financeId }
    });

    return res.status(200).json({
      success: true,
      message: 'ลบข้อมูลการเงินสำเร็จ'
    });
  } catch (error) {
    console.error('Error deleting finance entry:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการลบข้อมูลการเงิน' });
  }
};