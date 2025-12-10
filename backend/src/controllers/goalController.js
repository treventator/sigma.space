const { PrismaClient, RewardSource } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Goal Controller for handling goal-related operations
 */
exports.getAllGoals = async (req, res) => {
  const userId = req.user.id; 
  try {
    const goals = await prisma.goal.findMany({
      where: { userId },
      include: {
        habits: { select: { id: true, title: true, type: true } } // Include linked habits
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, message: 'เป้าหมายทั้งหมด', data: goals });
  } catch (error) {
    console.error('Error getting goals:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูลเป้าหมาย', error: error.message });
  }
};

exports.getGoalById = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const goal = await prisma.goal.findUnique({
      where: { 
        id: id, // Assuming ID is UUID string now
        userId
      },
      include: {
         habits: { select: { id: true, title: true, type: true } }
      }
    });
    
    if (!goal) {
      return res.status(404).json({ success: false, message: 'ไม่พบเป้าหมาย' });
    }
    
    res.status(200).json({ success: true, message: 'ดึงข้อมูลเป้าหมายสำเร็จ', data: goal });
  } catch (error) {
    console.error('Error getting goal:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูลเป้าหมาย', error: error.message });
  }
};

exports.createGoal = async (req, res) => {
    const userId = req.user.id;
  const {
    type, title, description, rewardPoints, deadline, linkedHabits, inChallenge
  } = req.body;
    
    if (!title || !type) {
    return res.status(400).json({ success: false, message: 'กรุณาระบุชื่อและประเภทเป้าหมาย' });
    }
    
  try {
    const newGoal = await prisma.goal.create({
      data: {
        userId,
        type,
        title,
        description,
        rewardPoints: rewardPoints || 0,
        deadline: deadline ? new Date(deadline) : null,
        inChallenge: inChallenge || false,
        // completed, progress, accomplished, accomplishedAt default to false/0/null
        habits: linkedHabits && linkedHabits.length > 0 ? {
          connect: linkedHabits.map(habitId => ({ id: habitId })) // Assuming habitId is UUID string
        } : undefined
      },
      include: {
        habits: { select: { id: true, title: true } }
      }
    });
    res.status(201).json({ success: true, message: 'สร้างเป้าหมายสำเร็จ', data: newGoal });
  } catch (error) {
    console.error('Error creating goal:', error);
     if (error.code === 'P2025') { // Prisma error code for related record not found
        return res.status(400).json({ success: false, message: 'ไม่พบนิสัยที่ระบุสำหรับเชื่อมโยง' });
      }
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการสร้างเป้าหมาย', error: error.message });
  }
};

exports.updateGoal = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
  const {
    type, title, description, progress, deadline, 
    accomplished, 
    rewardPoints, 
    linkedHabits, // Expecting an array of habit IDs
    inChallenge 
  } = req.body;

  if (Object.keys(req.body).length === 0) {
     return res.status(400).json({ success: false, message: 'ไม่มีข้อมูลสำหรับการอัปเดต' });
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      // 1. Find the existing goal and ensure ownership
      const existingGoal = await tx.goal.findUnique({
        where: { id: id }, 
        select: { id: true, userId: true, type: true, accomplished: true, rewardPoints: true } // Select needed fields including type
    });
    
    if (!existingGoal) {
        throw new Error('NotFound');
      }
      if (existingGoal.userId !== userId) {
        throw new Error('Forbidden');
      }
      // Optional: Add check if goal is part of an uneditable challenge

      // 2. Prepare data for update
      const dataToUpdate = {};
      const goalType = type !== undefined ? type : existingGoal.type; // Determine the final type of the goal
      
      if (type !== undefined) dataToUpdate.type = type;
      if (title !== undefined) dataToUpdate.title = title;
      if (description !== undefined) dataToUpdate.description = description;
      if (progress !== undefined) dataToUpdate.progress = progress;
      if (deadline !== undefined) dataToUpdate.deadline = deadline ? new Date(deadline) : null;
      if (rewardPoints !== undefined) dataToUpdate.rewardPoints = rewardPoints;
      if (inChallenge !== undefined) dataToUpdate.inChallenge = inChallenge;
      
      let pointsToAward = 0;
      const now = new Date();

      // Check if marking as accomplished
      if (accomplished === true && !existingGoal.accomplished) {
        dataToUpdate.accomplished = true;
        dataToUpdate.accomplishedAt = now;
        if (progress === undefined || progress < 100) {
            dataToUpdate.progress = 100;
        }
        pointsToAward = existingGoal.rewardPoints || 0;
      } else if (accomplished === false && existingGoal.accomplished) {
         dataToUpdate.accomplished = false;
         dataToUpdate.accomplishedAt = null;
      }

      // Validate and Update linked habits if provided
      if (linkedHabits !== undefined) {
        // Fetch the types of the habits being linked
        const habitsToLink = await tx.habit.findMany({
          where: {
            id: { in: linkedHabits },
            userId: userId // Ensure user owns the habits too
          },
          select: { id: true, type: true }
        });

        // Check if all found habits have the same type as the goal
        const incompatibleHabits = habitsToLink.filter(h => h.type !== goalType);
        if (incompatibleHabits.length > 0) {
           const incompatibleTitles = await tx.habit.findMany({ // Fetch titles for error message
               where: { id: { in: incompatibleHabits.map(h => h.id) }},
               select: { title: true }
           });
          throw new Error(`IncompatibleType: Habits [${incompatibleTitles.map(h => h.title).join(', ')}] do not match goal type '${goalType}'.`);
        }
        
        // Ensure all provided IDs were found and owned by user
        if (habitsToLink.length !== linkedHabits.length) {
             const foundIds = habitsToLink.map(h => h.id);
             const missingIds = linkedHabits.filter(id => !foundIds.includes(id));
             // It's possible the habits exist but belong to another user, or just don't exist
             throw new Error(`HabitNotFoundOrForbidden: Could not find or access all specified habits [${missingIds.join(', ')}]`);
        }

        // If validation passes, set the habits
        dataToUpdate.habits = {
          set: habitsToLink.map(habit => ({ id: habit.id })) 
        };
      }
      
      // Only proceed if there are changes to make (excluding potentially empty linkedHabits validation)
      if (Object.keys(dataToUpdate).length === 0 && linkedHabits === undefined) {        
          return { updatedGoal: existingGoal, updatedPoints: null }; 
      }
      
      // 3. Update the goal
      const updatedGoal = await tx.goal.update({
        where: { id: id },
        data: dataToUpdate,
        include: { habits: { select: { id: true, title: true, type: true } } } // Include type in response
      });

      // 4. If points were awarded, update user points and create history
      let currentUserPoints = null;
      if (pointsToAward > 0) {
        const userUpdateResult = await tx.user.update({
        where: { id: userId },
        data: {
            points: { increment: pointsToAward }
          },
          select: { points: true } 
      });
        currentUserPoints = userUpdateResult.points;

        await tx.rewardHistory.create({
          data: {
            userId: userId,
            points: pointsToAward,
            source: RewardSource.GOAL,
            sourceId: updatedGoal.id,
            description: `รางวัลจากการบรรลุเป้าหมาย: ${updatedGoal.title}`,
          }
        });
      }

      return { updatedGoal, updatedPoints: currentUserPoints };
    });
    
    res.status(200).json({
      success: true,
      message: 'อัพเดทเป้าหมายสำเร็จ',
      data: result.updatedGoal,
      ...(result.updatedPoints !== null && { currentPoints: result.updatedPoints })
    });

  } catch (error) {
    console.error('Error updating goal:', error);
     if (error.message === 'NotFound') {
        return res.status(404).json({ success: false, message: 'ไม่พบเป้าหมาย' });
      } else if (error.message === 'Forbidden') {
        return res.status(403).json({ success: false, message: 'คุณไม่มีสิทธิ์แก้ไขเป้าหมายนี้' });
      } else if (error.message.startsWith('IncompatibleType:')) {
         return res.status(400).json({ success: false, message: error.message });
      } else if (error.message.startsWith('HabitNotFoundOrForbidden:')) {
         return res.status(400).json({ success: false, message: error.message });
      } else if (error.code === 'P2025') { // Fallback for other relation issues
        return res.status(400).json({ success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมโยงข้อมูล (Habit หรืออื่นๆ)' });
      }
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการอัพเดทเป้าหมาย', error: error.message });
  }
};

exports.deleteGoal = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;
    
  try {
     await prisma.$transaction(async (tx) => {
        const goal = await tx.goal.findUnique({
            where: { id: id }, // Assuming ID is UUID string
            select: { userId: true, inChallenge: true } // Select necessary fields
    });
    
        if (!goal) {
          throw new Error('NotFound');
        }
        if (goal.userId !== userId) {
          throw new Error('Forbidden');
        }
        // Optional: Prevent deletion if part of an active challenge?
        // if (goal.inChallenge) { throw new Error('ChallengeGoal'); }
    
         // Disconnect habits first if necessary (or handle cascade deletes)
        await tx.goal.update({
            where: { id: id },
            data: { habits: { set: [] } }
        });
        
        await tx.goal.delete({ where: { id: id } });
    });
    
    res.status(200).json({ success: true, message: 'ลบเป้าหมายสำเร็จ' });
  } catch (error) {
    console.error('Error deleting goal:', error);
    if (error.message === 'NotFound') {
        return res.status(404).json({ success: false, message: 'ไม่พบเป้าหมาย' });
      } else if (error.message === 'Forbidden') {
        return res.status(403).json({ success: false, message: 'คุณไม่มีสิทธิ์ลบเป้าหมายนี้' });
      }
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการลบเป้าหมาย', error: error.message });
  }
};

exports.updateGoalProgress = async (req, res) => {
   // This might be deprecated if progress is updated directly via PUT /api/goals/:id
   // Or if progress is calculated based on linked habit completions
   return res.status(501).json({ success: false, message: 'ฟังก์ชันอัปเดต Progress ยังไม่ได้ตรวจสอบ/ปรับปรุง' });
};

exports.getRewards = async (req, res) => {
   // This might be deprecated if rewards are just points in User model
   // Or should return RewardHistory for goals?
   return res.status(501).json({ success: false, message: 'ฟังก์ชันดึง Rewards ยังไม่ได้ตรวจสอบ/ปรับปรุง' });
}; 