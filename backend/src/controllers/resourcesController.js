/**
 * Controller สำหรับการจัดการคลังความรู้ (Resource Library)
 * ทุก response เป็นภาษาไทย
 */

exports.createResource = async (req, res) => {
  const { type, title, url } = req.body;
  if (!type || !title || !url) {
    return res.status(400).json({ message: 'กรุณาระบุประเภท ชื่อ และลิงก์ resource' });
  }
  // TODO: Prisma create resource (stub)
  return res.status(201).json({ message: 'เพิ่ม resource สำเร็จ', resource: { id: 1, type, title, url } });
};

exports.getResources = async (req, res) => {
  // TODO: Prisma findMany resources (stub)
  return res.status(200).json([
    { id: 1, type: 'ebook', title: 'คู่มือพัฒนาตนเอง', url: 'https://example.com/ebook.pdf' },
    { id: 2, type: 'video', title: 'แรงบันดาลใจ', url: 'https://example.com/video.mp4' }
  ]);
};

exports.getResourceById = async (req, res) => {
  const { resourceId } = req.params;
  // TODO: Prisma findUnique resource (stub)
  if (resourceId === '1') {
    return res.status(200).json({ id: 1, type: 'ebook', title: 'คู่มือพัฒนาตนเอง', url: 'https://example.com/ebook.pdf' });
  } else {
    return res.status(404).json({ message: 'ไม่พบ resource' });
  }
};

exports.updateResource = async (req, res) => {
  const { resourceId } = req.params;
  const { type, title, url } = req.body;
  // TODO: Prisma update resource (stub)
  if (resourceId === '1') {
    return res.status(200).json({ message: 'แก้ไข resource สำเร็จ', resource: { id: 1, type, title, url } });
  } else {
    return res.status(404).json({ message: 'ไม่พบ resource' });
  }
};

exports.deleteResource = async (req, res) => {
  const { resourceId } = req.params;
  // TODO: Prisma delete resource (stub)
  if (resourceId === '1') {
    return res.status(200).json({ message: 'ลบ resource สำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบ resource' });
  }
};