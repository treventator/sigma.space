/**
 * Controller สำหรับการจัดการโพสต์ชุมชน (Community Posts)
 * ทุก response เป็นภาษาไทย
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.createPost = async (req, res) => {
  const { title, content } = req.body;
  const userId = req.user?.id; // Get user ID from authenticated request

  if (!userId) {
    // This case should ideally be handled by the auth middleware, 
    // but added as a safeguard.
    return res.status(401).json({ message: 'ไม่ได้รับอนุญาต: กรุณาเข้าสู่ระบบ' });
  }

  if (!content) {
    return res.status(400).json({ message: 'กรุณาระบุเนื้อหาโพสต์' });
  }

  try {
    const newPost = await prisma.communityPost.create({
      data: {
        content,
        userId // Associate post with the user
      },
      // Optionally include user data in the response if needed
      // include: { user: { select: { id: true, thaiFirstName: true, email: true } } }
    });

    // Return the newly created post
    return res.status(201).json(newPost);

  } catch (error) {
    console.error("Error creating community post:", error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการสร้างโพสต์' });
  }
};

exports.getPosts = async (req, res) => {
  try {
    const posts = await prisma.communityPost.findMany({
      orderBy: {
        createdAt: 'desc' // Show newest posts first
      },
      include: {
        user: { // Include author information
          select: {
            id: true,
            thaiFirstName: true,
            thaiLastName: true,
            // Avoid sending sensitive info like email unless necessary
          }
        }
      }
    });

    // Map posts to include a simplified 'author' field for frontend compatibility
    const formattedPosts = posts.map(post => ({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      author: post.user ? `${post.user.thaiFirstName || 'ผู้ใช้'} ${post.user.thaiLastName || ''}`.trim() : 'ไม่ระบุชื่อ',
      // Keep userId if needed for frontend logic (e.g., edit/delete permissions)
      userId: post.userId 
    }));

    return res.status(200).json(formattedPosts);

  } catch (error) {
    console.error("Error fetching community posts:", error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลโพสต์' });
  }
};

exports.getPostById = async (req, res) => {
  const { postId } = req.params;
  const id = parseInt(postId, 10);

  if (isNaN(id)) {
    return res.status(400).json({ message: 'ID โพสต์ไม่ถูกต้อง' });
  }

  try {
    const post = await prisma.communityPost.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            thaiFirstName: true,
            thaiLastName: true,
          }
        }
      }
    });

    if (!post) {
      return res.status(404).json({ message: 'ไม่พบโพสต์' });
    }
    
    // Format the single post similarly to getPosts
    const formattedPost = {
       id: post.id,
      content: post.content,
      createdAt: post.createdAt,
      author: post.user ? `${post.user.thaiFirstName || 'ผู้ใช้'} ${post.user.thaiLastName || ''}`.trim() : 'ไม่ระบุชื่อ',
      userId: post.userId 
    };
    
    return res.status(200).json(formattedPost);

  } catch (error) {
    console.error(`Error fetching post ${id}:`, error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลโพสต์' });
  }
};

exports.updatePost = async (req, res) => {
  const { postId } = req.params;
  const { title, content } = req.body;
  const userId = req.user?.id; // Get current user's ID
  const id = parseInt(postId, 10);

  if (isNaN(id)) {
    return res.status(400).json({ message: 'ID โพสต์ไม่ถูกต้อง' });
  }

  if (!userId) {
    return res.status(401).json({ message: 'ไม่ได้รับอนุญาต: กรุณาเข้าสู่ระบบ' });
  }

  if (!content) {
    return res.status(400).json({ message: 'กรุณาระบุเนื้อหาโพสต์' });
  }

  try {
    // 1. Find the post to ensure it exists and check ownership
    const existingPost = await prisma.communityPost.findUnique({
      where: { id },
      select: { userId: true } // Only need userId for ownership check
    });

    if (!existingPost) {
      return res.status(404).json({ message: 'ไม่พบโพสต์ที่ต้องการแก้ไข' });
    }

    // 2. Check if the current user is the author of the post
    if (existingPost.userId !== userId) {
      // Optionally allow admins to edit later
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์แก้ไขโพสต์นี้' });
    }

    // 3. Update the post
    const updatedPost = await prisma.communityPost.update({
      where: { id },
      data: {
        content,
        // updatedAt: new Date() // Prisma handles this automatically if field exists
      },
      include: { // Return updated post with author info
        user: {
          select: {
            id: true,
            thaiFirstName: true,
            thaiLastName: true,
          }
        }
      }
    });
    
    // Format the updated post
     const formattedPost = {
       id: updatedPost.id,
      content: updatedPost.content,
      createdAt: updatedPost.createdAt,
      author: updatedPost.user ? `${updatedPost.user.thaiFirstName || 'ผู้ใช้'} ${updatedPost.user.thaiLastName || ''}`.trim() : 'ไม่ระบุชื่อ',
      userId: updatedPost.userId 
    };

    return res.status(200).json(formattedPost);

  } catch (error) {
    console.error(`Error updating post ${id}:`, error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการแก้ไขโพสต์' });
  }
};

exports.deletePost = async (req, res) => {
  const { postId } = req.params;
  const userId = req.user?.id; // Get current user's ID
  const id = parseInt(postId, 10);

  if (isNaN(id)) {
    return res.status(400).json({ message: 'ID โพสต์ไม่ถูกต้อง' });
  }

  if (!userId) {
    return res.status(401).json({ message: 'ไม่ได้รับอนุญาต: กรุณาเข้าสู่ระบบ' });
  }

  try {
    // 1. Find the post to ensure it exists and check ownership
    const existingPost = await prisma.communityPost.findUnique({
      where: { id },
      select: { userId: true } // Only need userId for ownership check
    });

    if (!existingPost) {
      // Return 200 OK even if not found, as the goal (deletion) is achieved idempotently
      // Or return 404 if you prefer strictness: return res.status(404).json({ message: 'ไม่พบโพสต์ที่ต้องการลบ' });
      return res.status(200).json({ message: 'โพสต์ถูกลบแล้ว (หรือไม่เคยมีอยู่)' });
    }

    // 2. Check if the current user is the author of the post
    if (existingPost.userId !== userId) {
      // Optionally allow admins to delete later
      return res.status(403).json({ message: 'คุณไม่มีสิทธิ์ลบโพสต์นี้' });
    }

    // 3. Delete the post
    await prisma.communityPost.delete({
      where: { id },
    });

    return res.status(200).json({ message: 'ลบโพสต์สำเร็จ' });

  } catch (error) {
    console.error(`Error deleting post ${id}:`, error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการลบโพสต์' });
  }
};