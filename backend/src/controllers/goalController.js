const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Goal Controller for handling goal-related operations
 */
exports.getAllGoals = async (req, res) => {
  try {
    // In a real implementation, we would get the userId from the authenticated user
    const userId = req.user.id;
    
    const goals = await prisma.goal.findMany({
      where: { userId },
      include: {
        linkedHabits: true
      },
      orderBy: { createdAt: 'desc' }
    });
    
    return res.status(200).json({
      success: true,
      message: 'เป้าหมายทั้งหมด',
      data: goals
    });
  } catch (error) {
    console.error('Error getting goals:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลเป้าหมาย',
      error: error.message
    });
  }
};

exports.getGoalById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    const goal = await prisma.goal.findUnique({
      where: { 
        id: parseInt(id),
        userId
      },
      include: {
        linkedHabits: true
      }
    });
    
    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบเป้าหมาย'
      });
    }
    
    return res.status(200).json({
      success: true,
      message: 'ดึงข้อมูลเป้าหมายสำเร็จ',
      data: goal
    });
  } catch (error) {
    console.error('Error getting goal:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลเป้าหมาย',
      error: error.message
    });
  }
};

exports.createGoal = async (req, res) => {
  try {
    const { type, title, description, targetDate, linkedHabits, rewards } = req.body;
    const userId = req.user.id;
    
    // Validate required fields
    if (!title || !type) {
      return res.status(400).json({
        success: false,
        message: 'กรุณาระบุชื่อและประเภทเป้าหมาย'
      });
    }
    
    // Create the goal
    const newGoal = await prisma.goal.create({
      data: {
        type,
        title,
        description,
        targetDate: targetDate ? new Date(targetDate) : null,
        rewards: rewards || 0,
        progress: 0,
        completed: false,
        userId,
        // Connect linked habits if provided
        linkedHabits: linkedHabits && linkedHabits.length > 0 ? {
          connect: linkedHabits.map(habitId => ({ id: parseInt(habitId) }))
        } : undefined
      },
      include: {
        linkedHabits: true
      }
    });
    
    return res.status(201).json({
      success: true,
      message: 'สร้างเป้าหมายสำเร็จ',
      data: newGoal
    });
  } catch (error) {
    console.error('Error creating goal:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการสร้างเป้าหมาย',
      error: error.message
    });
  }
};

exports.updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, title, description, completed, progress, targetDate, linkedHabits, rewards } = req.body;
    const userId = req.user.id;
    
    // Check if goal exists and belongs to user
    const existingGoal = await prisma.goal.findUnique({
      where: { 
        id: parseInt(id),
        userId
      }
    });
    
    if (!existingGoal) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบเป้าหมาย'
      });
    }
    
    // Update goal
    const updatedGoal = await prisma.goal.update({
      where: { id: parseInt(id) },
      data: {
        ...(type && { type }),
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(completed !== undefined && { completed }),
        ...(progress !== undefined && { progress }),
        ...(targetDate && { targetDate: new Date(targetDate) }),
        ...(rewards !== undefined && { rewards }),
        // Update linked habits if provided
        ...(linkedHabits && {
          linkedHabits: {
            set: [], // Clear existing connections
            connect: linkedHabits.map(habitId => ({ id: parseInt(habitId) }))
          }
        })
      },
      include: {
        linkedHabits: true
      }
    });
    
    // Check if goal is completed and handle rewards
    if (completed && !existingGoal.completed) {
      // Update user's reward points
      await prisma.user.update({
        where: { id: userId },
        data: {
          rewardPoints: {
            increment: updatedGoal.rewards || 0
          }
        }
      });
      
      // Log reward history
      if (updatedGoal.rewards > 0) {
        await prisma.rewardHistory.create({
          data: {
            userId,
            points: updatedGoal.rewards,
            source: 'GOAL',
            sourceId: updatedGoal.id,
            description: `รางวัลจากการบรรลุเป้าหมาย: ${updatedGoal.title}`
          }
        });
      }
    }
    
    return res.status(200).json({
      success: true,
      message: 'อัพเดทเป้าหมายสำเร็จ',
      data: updatedGoal
    });
  } catch (error) {
    console.error('Error updating goal:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการอัพเดทเป้าหมาย',
      error: error.message
    });
  }
};

exports.deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Check if goal exists and belongs to user
    const existingGoal = await prisma.goal.findUnique({
      where: { 
        id: parseInt(id),
        userId
      }
    });
    
    if (!existingGoal) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบเป้าหมาย'
      });
    }
    
    // Delete goal
    await prisma.goal.delete({
      where: { id: parseInt(id) }
    });
    
    return res.status(200).json({
      success: true,
      message: 'ลบเป้าหมายสำเร็จ'
    });
  } catch (error) {
    console.error('Error deleting goal:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการลบเป้าหมาย',
      error: error.message
    });
  }
};

exports.updateGoalProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { habitId, completed, date } = req.body;
    const userId = req.user.id;
    
    // Validate required fields
    if (!habitId || completed === undefined || !date) {
      return res.status(400).json({
        success: false,
        message: 'กรุณาระบุข้อมูลให้ครบถ้วน'
      });
    }
    
    // Find the goal and check if it's linked to the habit
    const goal = await prisma.goal.findUnique({
      where: { 
        id: parseInt(id),
        userId
      },
      include: {
        linkedHabits: true
      }
    });
    
    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบเป้าหมาย'
      });
    }
    
    // Check if the habit is linked to the goal
    const linkedHabit = goal.linkedHabits.find(habit => habit.id === parseInt(habitId));
    if (!linkedHabit) {
      return res.status(400).json({
        success: false,
        message: 'นิสัยนี้ไม่ได้เชื่อมโยงกับเป้าหมายนี้'
      });
    }
    
    // Calculate new progress based on linked habits
    // This is a simple implementation - in a real app, you'd calculate based on all habits
    const totalHabits = goal.linkedHabits.length;
    const completedHabits = completed ? 1 : 0;
    const progressIncrement = totalHabits > 0 ? (100 / totalHabits) * completedHabits : 0;
    
    // Update the goal progress
    let newProgress = Math.min(100, goal.progress + progressIncrement);
    let isCompleted = newProgress >= 100;
    
    const updatedGoal = await prisma.goal.update({
      where: { id: parseInt(id) },
      data: {
        progress: newProgress,
        completed: isCompleted
      }
    });
    
    // If goal is completed, update user's reward points
    if (isCompleted && !goal.completed) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          rewardPoints: {
            increment: goal.rewards || 0
          }
        }
      });
      
      // Log reward history
      if (goal.rewards > 0) {
        await prisma.rewardHistory.create({
          data: {
            userId,
            points: goal.rewards,
            source: 'GOAL',
            sourceId: goal.id,
            description: `รางวัลจากการบรรลุเป้าหมาย: ${goal.title}`
          }
        });
      }
    }
    
    return res.status(200).json({
      success: true,
      message: 'อัพเดทความคืบหน้าเป้าหมายสำเร็จ',
      data: updatedGoal
    });
  } catch (error) {
    console.error('Error updating goal progress:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการอัพเดทความคืบหน้าเป้าหมาย',
      error: error.message
    });
  }
};

exports.getRewards = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user with reward points
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { rewardPoints: true }
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบผู้ใช้'
      });
    }
    
    // Get reward history
    const rewardHistory = await prisma.rewardHistory.findMany({
      where: { 
        userId,
        source: 'GOAL'
      },
      orderBy: { createdAt: 'desc' }
    });
    
    return res.status(200).json({
      success: true,
      message: 'ดึงข้อมูลรางวัลสำเร็จ',
      data: {
        totalRewards: user.rewardPoints,
        rewardHistory
      }
    });
  } catch (error) {
    console.error('Error getting rewards:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงข้อมูลรางวัล',
      error: error.message
    });
  }
}; 