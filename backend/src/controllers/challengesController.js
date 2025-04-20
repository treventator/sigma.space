/**
 * Controller สำหรับการจัดการชาเลนจ์ (Challenges)
 * ทุก response เป็นภาษาไทย
 */

exports.createChallenge = async (req, res) => {
  const { title, description } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'กรุณาระบุชื่อชาเลนจ์' });
  }
  // TODO: Prisma create challenge (stub)
  return res.status(201).json({ message: 'สร้างชาเลนจ์สำเร็จ', challenge: { id: 1, title, description } });
};

exports.getChallenges = async (req, res) => {
  // TODO: Prisma findMany challenges (stub)
  return res.status(200).json({
    challenges: [
      { id: 1, title: 'วิ่ง 5K', description: 'วิ่งให้ครบ 5 กิโลเมตรใน 1 สัปดาห์' },
      { id: 2, title: 'ออมเงิน 1,000', description: 'ออมเงิน 1,000 บาทใน 1 เดือน' }
    ]
  });
};

exports.getChallengeById = async (req, res) => {
  const { challengeId } = req.params;
  // TODO: Prisma findUnique challenge (stub)
  if (challengeId === '1') {
    return res.status(200).json({ id: 1, title: 'วิ่ง 5K', description: 'วิ่งให้ครบ 5 กิโลเมตรใน 1 สัปดาห์' });
  } else {
    return res.status(404).json({ message: 'ไม่พบชาเลนจ์' });
  }
};

exports.updateChallenge = async (req, res) => {
  const { challengeId } = req.params;
  const { title, description } = req.body;
  // TODO: Prisma update challenge (stub)
  if (challengeId === '1') {
    return res.status(200).json({ message: 'แก้ไขชาเลนจ์สำเร็จ', challenge: { id: 1, title, description } });
  } else {
    return res.status(404).json({ message: 'ไม่พบชาเลนจ์' });
  }
};

exports.deleteChallenge = async (req, res) => {
  const { challengeId } = req.params;
  // TODO: Prisma delete challenge (stub)
  if (challengeId === '1') {
    return res.status(200).json({ message: 'ลบชาเลนจ์สำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบชาเลนจ์' });
  }
};

exports.joinChallenge = async (req, res) => {
  const { challengeId } = req.params;
  // TODO: Prisma join challenge (stub)
  if (challengeId === '1') {
    return res.status(200).json({ message: 'เข้าร่วมชาเลนจ์สำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบชาเลนจ์' });
  }
};

exports.completeChallenge = async (req, res) => {
  const { challengeId } = req.params;
  // TODO: Prisma complete challenge (stub)
  if (challengeId === '1') {
    return res.status(200).json({ message: 'ทำชาเลนจ์สำเร็จ รับ badge แล้ว!' });
  } else {
    return res.status(404).json({ message: 'ไม่พบชาเลนจ์' });
  }
};

exports.getBadgeProgress = async (req, res) => {
  const { challengeId } = req.params;
  // TODO: Prisma get badge progress (stub)
  if (challengeId === '1') {
    return res.status(200).json({ badge: 'นักวิ่ง 5K', progress: '100%' });
  } else {
    return res.status(404).json({ message: 'ไม่พบชาเลนจ์' });
  }
};