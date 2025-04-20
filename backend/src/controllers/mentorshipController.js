/**
 * Controller สำหรับการจัดการโปรไฟล์และคำขอเชื่อมต่อ (Mentorship)
 * ทุก response เป็นภาษาไทย
 */

exports.createProfile = async (req, res) => {
  const { role, name, expertise } = req.body;
  if (!role || !name) {
    return res.status(400).json({ message: 'กรุณาระบุบทบาทและชื่อ' });
  }
  // TODO: Prisma create profile (stub)
  return res.status(201).json({ message: 'สร้างโปรไฟล์สำเร็จ', profile: { id: 1, role, name, expertise } });
};

exports.getProfiles = async (req, res) => {
  // TODO: Prisma findMany profiles (stub)
  return res.status(200).json([
    { id: 1, role: 'mentor', name: 'สมชาย', expertise: 'การเงิน' },
    { id: 2, role: 'mentee', name: 'สมชาติ', expertise: 'สุขภาพ' }
  ]);
};

exports.getProfileById = async (req, res) => {
  const { profileId } = req.params;
  // TODO: Prisma findUnique profile (stub)
  if (profileId === '1') {
    return res.status(200).json({ id: 1, role: 'mentor', name: 'สมชาย', expertise: 'การเงิน' });
  } else {
    return res.status(404).json({ message: 'ไม่พบโปรไฟล์' });
  }
};

exports.updateProfile = async (req, res) => {
  const { profileId } = req.params;
  const { name, expertise } = req.body;
  // TODO: Prisma update profile (stub)
  if (profileId === '1') {
    return res.status(200).json({ message: 'แก้ไขโปรไฟล์สำเร็จ', profile: { id: 1, name, expertise } });
  } else {
    return res.status(404).json({ message: 'ไม่พบโปรไฟล์' });
  }
};

exports.deleteProfile = async (req, res) => {
  const { profileId } = req.params;
  // TODO: Prisma delete profile (stub)
  if (profileId === '1') {
    return res.status(200).json({ message: 'ลบโปรไฟล์สำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบโปรไฟล์' });
  }
};

exports.sendConnectionRequest = async (req, res) => {
  const { profileId } = req.params;
  // TODO: Prisma send connection request (stub)
  if (profileId === '1') {
    return res.status(200).json({ message: 'ส่งคำขอเชื่อมต่อสำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบโปรไฟล์' });
  }
};

exports.acceptConnectionRequest = async (req, res) => {
  const { profileId } = req.params;
  // TODO: Prisma accept connection request (stub)
  if (profileId === '1') {
    return res.status(200).json({ message: 'ยอมรับคำขอเชื่อมต่อสำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบโปรไฟล์' });
  }
};