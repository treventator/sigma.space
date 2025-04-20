/**
 * Controller สำหรับการจัดการนิสัย (Habits)
 * ทุก response เป็นภาษาไทย
 */

exports.createHabit = async (req, res) => {
  const { name, goal } = req.body;
  if (!name) {
    return res.status(400).json({ message: 'กรุณาระบุชื่อนิสัย' });
  }
  // TODO: Prisma create habit (stub)
  return res.status(201).json({ message: 'สร้างนิสัยสำเร็จ', habit: { id: 1, name, goal } });
};

exports.getHabits = async (req, res) => {
  // TODO: Prisma findMany habits (stub)
  return res.status(200).json([
    { id: 1, name: 'ดื่มน้ำ', goal: '8 แก้ว/วัน', streak: 5 },
    { id: 2, name: 'อ่านหนังสือ', goal: '30 นาที/วัน', streak: 2 }
  ]);
};

exports.getHabitById = async (req, res) => {
  const { habitId } = req.params;
  // TODO: Prisma findUnique habit (stub)
  if (habitId === '1') {
    return res.status(200).json({ id: 1, name: 'ดื่มน้ำ', goal: '8 แก้ว/วัน', streak: 5 });
  } else {
    return res.status(404).json({ message: 'ไม่พบนิสัย' });
  }
};

exports.updateHabit = async (req, res) => {
  const { habitId } = req.params;
  const { name, goal } = req.body;
  // TODO: Prisma update habit (stub)
  if (habitId === '1') {
    return res.status(200).json({ message: 'แก้ไขนิสัยสำเร็จ', habit: { id: 1, name, goal } });
  } else {
    return res.status(404).json({ message: 'ไม่พบนิสัย' });
  }
};

exports.deleteHabit = async (req, res) => {
  const { habitId } = req.params;
  // TODO: Prisma delete habit (stub)
  if (habitId === '1') {
    return res.status(200).json({ message: 'ลบนิสัยสำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบนิสัย' });
  }
};

exports.updateStreak = async (req, res) => {
  const { habitId } = req.params;
  // TODO: Prisma update streak (stub)
  if (habitId === '1') {
    return res.status(200).json({ message: 'อัปเดตสถิตินิสัยสำเร็จ', streak: 6 });
  } else {
    return res.status(404).json({ message: 'ไม่พบนิสัย' });
  }
};

exports.setReminder = async (req, res) => {
  const { habitId } = req.params;
  const { time } = req.body;
  if (!time) {
    return res.status(400).json({ message: 'กรุณาระบุเวลาที่ต้องการเตือน' });
  }
  // TODO: Prisma set reminder (stub)
  if (habitId === '1') {
    return res.status(200).json({ message: `ตั้งเตือนนิสัยสำเร็จ เวลา ${time}` });
  } else {
    return res.status(404).json({ message: 'ไม่พบนิสัย' });
  }
};