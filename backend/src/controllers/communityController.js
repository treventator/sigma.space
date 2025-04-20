/**
 * Controller สำหรับการจัดการโพสต์ชุมชน (Community Posts)
 * ทุก response เป็นภาษาไทย
 */

exports.createPost = async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: 'กรุณาระบุหัวข้อและเนื้อหาโพสต์' });
  }
  // TODO: Prisma create post (stub)
  return res.status(201).json({ message: 'สร้างโพสต์สำเร็จ', post: { id: 1, title, content } });
};

exports.getPosts = async (req, res) => {
  // TODO: Prisma findMany posts (stub)
  return res.status(200).json([
    { id: 1, title: 'ยินดีต้อนรับ', content: 'สวัสดีสมาชิกทุกท่าน!' },
    { id: 2, title: 'แชร์เป้าหมาย', content: 'มาแบ่งปันเป้าหมายกันเถอะ' }
  ]);
};

exports.getPostById = async (req, res) => {
  const { postId } = req.params;
  // TODO: Prisma findUnique post (stub)
  if (postId === '1') {
    return res.status(200).json({ id: 1, title: 'ยินดีต้อนรับ', content: 'สวัสดีสมาชิกทุกท่าน!' });
  } else {
    return res.status(404).json({ message: 'ไม่พบโพสต์' });
  }
};

exports.updatePost = async (req, res) => {
  const { postId } = req.params;
  const { title, content } = req.body;
  // TODO: Prisma update post (stub)
  if (postId === '1') {
    return res.status(200).json({ message: 'แก้ไขโพสต์สำเร็จ', post: { id: 1, title, content } });
  } else {
    return res.status(404).json({ message: 'ไม่พบโพสต์' });
  }
};

exports.deletePost = async (req, res) => {
  const { postId } = req.params;
  // TODO: Prisma delete post (stub)
  if (postId === '1') {
    return res.status(200).json({ message: 'ลบโพสต์สำเร็จ' });
  } else {
    return res.status(404).json({ message: 'ไม่พบโพสต์' });
  }
};