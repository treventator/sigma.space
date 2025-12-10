const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// สร้างไอเดียใหม่
exports.createIdea = async (req, res) => {
  try {
    const { title, description, tags, paraCategory, summary } = req.body;
    const userId = req.user.id;

    if (!title || !description) {
      return res.status(400).json({ message: 'กรุณาใส่ชื่อและรายละเอียดไอเดีย' });
    }

    // ใช้ transaction เพื่อให้แน่ใจว่าทั้งการสร้างไอเดียและอัปเดตคะแนนสำเร็จไปด้วยกัน
    const [newIdea, updatedUser] = await prisma.$transaction([
      // 1. สร้างไอเดีย
      prisma.idea.create({
        data: {
          title,
          description,
          tags: tags || '',
          paraCategory: paraCategory || null,
          summary: summary || null,
          userId
        }
      }),
      // 2. อัปเดตคะแนนผู้ใช้ (+5 คะแนน)
      prisma.user.update({
        where: { id: userId },
        data: {
          points: {
            increment: 5 // เพิ่ม 5 คะแนน
          }
        },
        select: { points: true } // เลือกเฉพาะ field points ที่อัปเดตแล้ว
      })
    ]);

    // อาจจะส่งข้อมูลคะแนนล่าสุดกลับไปให้ Frontend ด้วย ถ้าต้องการ
    // res.status(201).json({ idea: newIdea, userPoints: updatedUser.points });
    res.status(201).json(newIdea); // ส่งเฉพาะข้อมูลไอเดียที่สร้างใหม่กลับไปก่อน

  } catch (error) {
    console.error('Error creating idea and updating points:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการสร้างไอเดียหรืออัปเดตคะแนน' });
  }
};

// ดึงไอเดียทั้งหมด
exports.getAllIdeas = async (req, res) => {
  try {
    const ideas = await prisma.idea.findMany({
      include: {
        user: {
          select: {
            id: true,
            thaiFirstName: true,
            thaiLastName: true,
            profileImage: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.status(200).json(ideas);
  } catch (error) {
    console.error('Error fetching ideas:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลไอเดีย' });
  }
};

// ดึงไอเดียตาม ID
exports.getIdeaById = async (req, res) => {
  try {
    const { id } = req.params;

    const idea = await prisma.idea.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            thaiFirstName: true,
            thaiLastName: true,
            profileImage: true
          }
        }
      }
    });

    if (!idea) {
      return res.status(404).json({ message: 'ไม่พบไอเดียที่ต้องการ' });
    }

    res.status(200).json(idea);
  } catch (error) {
    console.error('Error fetching idea:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลไอเดีย' });
  }
};

// อัปเดตไอเดีย
exports.updateIdea = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, tags, paraCategory, summary } = req.body;
    const userId = req.user.id;

    // ตรวจสอบว่าไอเดียมีอยู่จริงและเป็นของผู้ใช้คนนี้
    const existingIdea = await prisma.idea.findUnique({
      where: { id }
    });

    if (!existingIdea) {
      return res.status(404).json({ message: 'ไม่พบไอเดียที่ต้องการอัปเดต' });
    }

    // ตรวจสอบ ownership
    if (existingIdea.userId !== userId) {
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์แก้ไขไอเดียนี้' });
    }

    const updatedIdea = await prisma.idea.update({
      where: { id },
      data: {
        title: title !== undefined ? title : existingIdea.title,
        description: description !== undefined ? description : existingIdea.description,
        tags: tags !== undefined ? tags : existingIdea.tags,
        paraCategory: paraCategory !== undefined ? paraCategory : existingIdea.paraCategory,
        summary: summary !== undefined ? summary : existingIdea.summary
      }
    });

    res.status(200).json(updatedIdea);
  } catch (error) {
    console.error('Error updating idea:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการอัปเดตไอเดีย' });
  }
};

// ลบไอเดีย
exports.deleteIdea = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existingIdea = await prisma.idea.findUnique({
      where: { id }
    });

    if (!existingIdea) {
      return res.status(404).json({ message: 'ไม่พบไอเดียที่ต้องการลบ' });
    }

    // ตรวจสอบ ownership
    if (existingIdea.userId !== userId) {
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์ลบไอเดียนี้' });
    }

    await prisma.idea.delete({
      where: { id }
    });

    res.status(200).json({ message: 'ลบไอเดียสำเร็จ' });
  } catch (error) {
    console.error('Error deleting idea:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการลบไอเดีย' });
  }
};

// แชร์ไอเดียไปยัง Community
exports.shareIdea = async (req, res) => {
  const { id: ideaId } = req.params;
  const userId = req.user.id;
  const pointsForSharing = 10; // กำหนดคะแนนสำหรับการแชร์

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. ค้นหาไอเดียและตรวจสอบสถานะ
      const idea = await tx.idea.findUnique({
        where: { id: ideaId },
        select: {
          id: true,
          title: true,
          sharedAt: true,
          userId: true // เพื่อตรวจสอบว่าเป็นเจ้าของหรือไม่ (ถ้าต้องการ)
        }
      });

      if (!idea) {
        throw new Error('ไม่พบไอเดียที่ต้องการแชร์');
      }

      // Optional: ตรวจสอบว่าเป็นเจ้าของไอเดียหรือไม่ ถ้าต้องการจำกัด
      // if (idea.userId !== userId) {
      //   throw new Error('คุณไม่ใช่เจ้าของไอเดียนี้');
      // }

      if (idea.sharedAt) {
        throw new Error('ไอเดียนี้ถูกแชร์ไปแล้ว');
      }

      // 2. อัปเดตสถานะการแชร์ของไอเดีย
      const updatedIdea = await tx.idea.update({
        where: { id: ideaId },
        data: { sharedAt: new Date() }
      });

      // 3. เพิ่มคะแนนให้กับผู้ใช้
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { points: { increment: pointsForSharing } },
        select: { points: true } // ดึงคะแนนล่าสุดกลับมา
      });

      // 4. สร้างโพสต์ใน Community
      const postContent = `แชร์ไอเดีย: "${idea.title}"\n\nดูรายละเอียดไอเดียได้ที่: /ideas/${idea.id}`; // สร้างเนื้อหาโพสต์ (อาจจะต้องปรับปรุง URL)
      const newPost = await tx.communityPost.create({
        data: {
          userId: userId,
          content: postContent,
          sourceIdeaId: ideaId // เชื่อมโพสต์กับไอเดีย
        }
      });

      return { updatedUser, newPost };
    });

    res.status(200).json({
      message: 'แชร์ไอเดียสำเร็จและได้รับคะแนน!',
      points: result.updatedUser.points, // ส่งคะแนนล่าสุดกลับไป
      postId: result.newPost.id
    });

  } catch (error) {
    console.error('Error sharing idea:', error);
    // ตรวจสอบว่าเป็น Error ที่เรา throw เองหรือไม่
    if (error.message === 'ไม่พบไอเดียที่ต้องการแชร์' || error.message === 'ไอเดียนี้ถูกแชร์ไปแล้ว' || error.message === 'คุณไม่ใช่เจ้าของไอเดียนี้') {
      return res.status(400).json({ message: error.message });
    }
    // Error อื่นๆ
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการแชร์ไอเดีย' });
  }
}; 