/**
 * Controller สำหรับการจัดการเป้าหมาย (Goals)
 * ทุก response เป็นภาษาไทย
 */

exports.createGoal = async (req, res) => {
  const { type, title, description } = req.body;
  if (!type || !title) {
    return res.status(400).json({ message: 'กรุณาระบุประเภทและชื่อเป้าหมาย' });
  }
  // TODO: Prisma create goal (stub)
  // const goal = await prisma.goal.create({ data: { ... } });
  return res.status(201).json({ message: 'สร้างเป้าหมายสำเร็จ', goal: { id: 1, type, title, description } });
};

exports.getGoals = async (req, res) => {
  // TODO: Prisma findMany goals (stub)
  // const goals = await prisma.goal.findMany();
  return res.status(200).json([
    { id: 1, type: 'fitness', title: 'ออกกำลังกาย', description: 'วิ่ง 3 ครั้งต่อสัปดาห์' },
    { id: 2, type: 'finance', title: 'ออมเงิน', description: 'ออมเงิน 5,000 บาทต่อเดือน' }
  ]);
};

exports.getGoalById = async (req, res) => {
  const { goalId } = req.params;
  // TODO: Prisma findUnique goal (stub)
  // const goal = await prisma.goal.findUnique({ where: { id: Number(goalId) } });
  if (goalId === '1') {
    return res.status(200).json({ id: 1, type: 'fitness', title: 'ออกกำลังกาย', description: 'วิ่ง 3 ครั้งต่อสัปดาห์' });
  } else {
    return res.status(404).json({ message: 'ไม่พบเป้าหมาย' });
  }
};

exports.updateGoal = async (req, res) => {
  const { goalId } = req.params;
  const { title, description } = req.body;
  // TODO: Prisma update goal (stub)
  // const updated = await prisma.goal.update({ where: { id: Number(goalId) }, data: { title, description } });
  if (goalId === '1') {
    return res.status(200).json({ message: 'แก้ไขเป้าหมายสำเร็จ', goal: { id: 1, title, description } });
  } else {
    return res.status(404).json({ message: 'ไม่พบเป้าหมาย' });
  }
};

exports.deleteGoal = async (req, res) => {
  const { goalId } = req.params;
  // TODO: Prisma delete goal (stub)
  // const deleted = await prisma.goal.delete({ where: { id: Number(goalId) } });
  if (goalId === '1') {
    return res.status(200).json({ message: 'ลบเป้าหมายสำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบเป้าหมาย' });
  }
};