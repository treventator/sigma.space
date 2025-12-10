/**
 * Controller สำหรับการจัดการนิสัย (Habits)
 * ทุก response เป็นภาษาไทย
 */
const { PrismaClient, HabitFrequency, RewardSource } = require('@prisma/client');
const prisma = new PrismaClient();

// --- Constants --- (Can be moved to a config file)
const XP_PER_LEVEL = [0, 100, 250, 500, 1000, 2000]; // XP needed to reach level index + 1 (level 1 = index 0)
const XP_GAIN_PER_COMPLETION = 10;
const POINTS_PER_LEVEL_UP = 50;
// const POINTS_PER_HABIT_COMPLETION = 1; // Optional: Add later

// Helper function to get YYYY-MM-DD string from a Date object
const formatDateString = (date) => {
  return date.toISOString().split('T')[0];
};

// @desc    Create a new habit
// @route   POST /api/habits
// @access  Private
exports.createHabit = async (req, res) => {
  const {
    title, 
    type, // Added type
    frequency, 
    linkedGoals 
  } = req.body;
  const userId = req.user.id; 

  if (!title || !type || !frequency) { // Added type validation
    return res.status(400).json({ success: false, message: 'กรุณากรอกข้อมูลให้ครบถ้วน (ชื่อ, ประเภท, ความถี่)' });
  }

  if (!Object.values(HabitFrequency).includes(frequency)) {
     return res.status(400).json({ success: false, message: 'รูปแบบความถี่ไม่ถูกต้อง' });
  }

  try {
    // Optional: Validate type against Goal types if using Enums or a predefined list
    // For now, we assume type is a string and validation happens on connect/frontend

    const newHabit = await prisma.habit.create({
      data: {
        userId,
        title,
        type, // Save the type
        frequency,
        goals: linkedGoals && linkedGoals.length > 0 ? {
          connect: linkedGoals.map(goalId => ({ id: goalId }))
          // Note: No type check here, assumes frontend/goal update logic handles it
        } : undefined,
      },
      include: { goals: { select: { id: true, title: true } } } 
    });
    res.status(201).json({ success: true, message: 'สร้างนิสัยสำเร็จ', data: newHabit });
  } catch (error) {
    console.error('Error creating habit:', error);
     if (error.code === 'P2025') { 
        return res.status(400).json({ success: false, message: 'ไม่พบเป้าหมายที่ระบุ' });
      }
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการสร้างนิสัย' });
  }
};

// @desc    Get all habits for the logged-in user
// @route   GET /api/habits
// @access  Private
exports.getHabits = async (req, res) => {
  const userId = req.user.id;
  try {
    const habits = await prisma.habit.findMany({
      where: { userId },
      include: {
        goals: { select: { id: true, title: true, type: true, progress: true, inChallenge: true } } // Include linked goal details
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, data: habits });
  } catch (error) {
    console.error('Error fetching habits:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูลนิสัย' });
  }
};

// @desc    Get compatible goals for a given habit type
// @route   GET /api/habits/compatible-goals?habitType=TYPE
// @access  Private
exports.getCompatibleGoals = async (req, res) => {
  const userId = req.user.id;
  const { habitType } = req.query; // Get type from query parameter

  if (!habitType) {
    return res.status(400).json({ success: false, message: 'กรุณาระบุประเภทของนิสัย (habitType)' });
  }

  try {
    const compatibleGoals = await prisma.goal.findMany({
      where: {
        userId, // Only user's goals
        type: habitType, // Filter by the provided habit type
        accomplished: false // Optional: Only show unaccomplished goals
      },
      select: {
        id: true,
        title: true,
        type: true // Return type for verification
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, data: compatibleGoals });
  } catch (error) {
    console.error('Error fetching compatible goals:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูลเป้าหมายที่เข้ากันได้' });
  }
};

// @desc    Get a single habit by ID
// @route   GET /api/habits/:habitId
// @access  Private
exports.getHabitById = async (req, res) => {
  const { habitId } = req.params;
  const userId = req.user.id;
  try {
    const habit = await prisma.habit.findUnique({
      where: { id: habitId },
       include: { goals: true } // Include linked goals
    });

    if (!habit) {
      return res.status(404).json({ success: false, message: 'ไม่พบนิสัย' });
    }
    // Ensure the habit belongs to the logged-in user
    if (habit.userId !== userId) {
      return res.status(403).json({ success: false, message: 'คุณไม่มีสิทธิ์เข้าถึงนิสัยนี้' });
    }

    res.status(200).json({ success: true, data: habit });
  } catch (error) {
    console.error('Error fetching habit:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูลนิสัย' });
  }
};

// @desc    Update a habit
// @route   PUT /api/habits/:habitId
// @access  Private
exports.updateHabit = async (req, res) => {
  const { habitId } = req.params;
  const userId = req.user.id;
  const {
    title, 
    type, // Allow updating type
    frequency, 
    linkedGoals 
  } = req.body;

  if (!title && !type && !frequency && !linkedGoals) {
      return res.status(400).json({ success: false, message: 'ไม่มีข้อมูลสำหรับการอัปเดต' });
  }
   if (frequency && !Object.values(HabitFrequency).includes(frequency)) {
     return res.status(400).json({ success: false, message: 'รูปแบบความถี่ไม่ถูกต้อง' });
  }

  try {
     const updatedHabit = await prisma.$transaction(async (tx) => {
        const habit = await tx.habit.findUnique({
          where: { id: habitId },
          select: { userId: true, inChallenge: true, type: true } // Select type
        });

        if (!habit) {
          throw new Error('NotFound');
        }
        if (habit.userId !== userId) {
          throw new Error('Forbidden');
        }
        if (habit.inChallenge) {
          throw new Error('ChallengeHabit');
        }

        const dataToUpdate = {};
        if (title !== undefined) dataToUpdate.title = title;
        if (frequency !== undefined) dataToUpdate.frequency = frequency;
        
        // If type is being updated, validate it (optional, assuming string for now)
        // AND potentially disconnect incompatible goals
        if (type !== undefined && type !== habit.type) { 
            dataToUpdate.type = type;
            // Automatically disconnect all goals if type changes? Or let goal update handle it?
            // For simplicity, let's disconnect here. Frontend should re-fetch compatible goals.
            dataToUpdate.goals = { set: [] }; 
        } else if (linkedGoals !== undefined) { 
           // Only update goals if type didn't change OR linkedGoals was explicitly provided
           dataToUpdate.goals = {
             set: linkedGoals.map(goalId => ({ id: goalId }))
             // Again, assumes type compatibility is handled elsewhere (Goal update or Frontend)
           };
        }

        return await tx.habit.update({
          where: { id: habitId },
          data: dataToUpdate,
           include: { goals: { select: { id: true, title: true } } }
        });
     });

    res.status(200).json({ success: true, message: 'แก้ไขนิสัยสำเร็จ', data: updatedHabit });

  } catch (error) {
    console.error('Error updating habit:', error);
     if (error.message === 'NotFound') {
        return res.status(404).json({ success: false, message: 'ไม่พบนิสัย' });
      } else if (error.message === 'Forbidden') {
        return res.status(403).json({ success: false, message: 'คุณไม่มีสิทธิ์แก้ไขนิสัยนี้' });
      } else if (error.message === 'ChallengeHabit') {
        return res.status(400).json({ success: false, message: 'ไม่สามารถแก้ไขนิสัยที่เป็นส่วนหนึ่งของ Challenge ได้' });
      } else if (error.code === 'P2025') {
        return res.status(400).json({ success: false, message: 'ไม่พบเป้าหมายที่ระบุสำหรับเชื่อมโยง' });
      }
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการแก้ไขนิสัย' });
  }
};

// @desc    Delete a habit
// @route   DELETE /api/habits/:habitId
// @access  Private
exports.deleteHabit = async (req, res) => {
  const { habitId } = req.params;
  const userId = req.user.id;

  try {
    // Use transaction for check and delete
     await prisma.$transaction(async (tx) => {
        const habit = await tx.habit.findUnique({
            where: { id: habitId },
            select: { userId: true, inChallenge: true } // Select necessary fields
        });

        if (!habit) {
          throw new Error('NotFound');
        }
        if (habit.userId !== userId) {
          throw new Error('Forbidden');
        }
        if (habit.inChallenge) {
          throw new Error('ChallengeHabit'); // Cannot delete challenge habits
        }
        
        await tx.habit.delete({ where: { id: habitId } });
     });

    res.status(200).json({ success: true, message: 'ลบนิสัยสำเร็จ' });
  } catch (error) {
    console.error('Error deleting habit:', error);
     if (error.message === 'NotFound') {
        return res.status(404).json({ success: false, message: 'ไม่พบนิสัย' });
      } else if (error.message === 'Forbidden') {
        return res.status(403).json({ success: false, message: 'คุณไม่มีสิทธิ์ลบนิสัยนี้' });
      } else if (error.message === 'ChallengeHabit') {
        return res.status(400).json({ success: false, message: 'ไม่สามารถลบนิสัยที่เป็นส่วนหนึ่งของ Challenge ได้' });
      }
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการลบนิสัย' });
  }
};

// @desc    Toggle habit completion for a specific date
// @route   POST /api/habits/:habitId/toggle_completion
// @access  Private
exports.toggleHabitCompletion = async (req, res) => {
  const { habitId } = req.params;
  const { date } = req.body; // Expecting date in "YYYY-MM-DD" format
  const userId = req.user.id;

  if (!date || !/\d{4}-\d{2}-\d{2}/.test(date)) {
      return res.status(400).json({ success: false, message: 'รูปแบบวันที่ไม่ถูกต้อง กรุณาใช้ YYYY-MM-DD' });
  }

  // Basic validation: Prevent marking future dates (adjust as needed)
  const todayStr = formatDateString(new Date());
  if (date > todayStr) {
     return res.status(400).json({ success: false, message: 'ไม่สามารถบันทึกวันที่ในอนาคตได้' });
  }

  try {
    const updatedData = await prisma.$transaction(async (tx) => {
      // 1. Get the habit and user
      const habit = await tx.habit.findUnique({
        where: { id: habitId }
      });
       const user = await tx.user.findUnique({
           where: { id: userId },
           select: { points: true }
       });

      if (!habit) {
        throw new Error('NotFound');
      }
      if (habit.userId !== userId) {
        throw new Error('Forbidden');
      }
       if (habit.inChallenge) {
         // Optionally add more specific logic for challenge habits later
         console.log(`Attempt to toggle completion for challenge habit ${habitId}`);
         // For now, allow toggling but might need different logic/checks
       }
       if (!user) {
         throw new Error('UserNotFound'); // Should not happen if auth is working
       }

      // 2. Toggle date completion
      const completedDates = habit.daysCompleted || [];
      const isCompleted = completedDates.includes(date);
      let updatedDates;
      let wasMarkedComplete = false; // Flag to track if we are adding a completion

      if (isCompleted) {
        // Mark as incomplete
        updatedDates = completedDates.filter(d => d !== date);
      } else {
        // Mark as complete
        updatedDates = [...completedDates, date].sort(); // Add and sort
         wasMarkedComplete = true;
      }

      // --- 3. Calculate Streaks (Daily Only - Initial Implementation) ---
      let currentStreak = 0;
      let longestStreak = habit.longestStreak;
      let totalCompletions = habit.totalCompletions;
      
      if (wasMarkedComplete) {
         totalCompletions++;
          // Calculate current daily streak based on the *newly* updatedDates
          const sortedDatesDesc = [...updatedDates].sort().reverse();
          let streak = 0;
          for (let i = 0; i < sortedDatesDesc.length; i++) {
            const completedDate = new Date(sortedDatesDesc[i]);
            const expectedDate = new Date(todayStr); // Use today's date string
            expectedDate.setDate(expectedDate.getDate() - i);
            
            if (formatDateString(completedDate) === formatDateString(expectedDate)) {
                streak++;
            } else {
                break; // Streak broken
            }
          }
          currentStreak = streak;
          longestStreak = Math.max(longestStreak, currentStreak);

      } else {
         // Marked as incomplete - recalculate streak (or simply reset if logic is complex)
          totalCompletions = Math.max(0, totalCompletions - 1);
         // For simplicity, recalculate streak after removal
         const sortedDatesDesc = [...updatedDates].sort().reverse();
         let streak = 0;
          for (let i = 0; i < sortedDatesDesc.length; i++) {
            const completedDate = new Date(sortedDatesDesc[i]);
            const expectedDate = new Date(todayStr);
            expectedDate.setDate(expectedDate.getDate() - i);
             if (formatDateString(completedDate) === formatDateString(expectedDate)) {
                streak++;
  } else {
                break;
            }
          }
          currentStreak = streak;
          // Note: longestStreak does not decrease when marking incomplete
      }

       // --- 4. Calculate XP & Level --- 
      let newXp = habit.xp;
      let newLevel = habit.level;
      let levelUpOccurred = false;
      let userPointsUpdate = {};
      let rewardHistoryEntries = [];

      if (wasMarkedComplete) {
        newXp += XP_GAIN_PER_COMPLETION;
        const xpNeededForNextLevel = XP_PER_LEVEL[newLevel] || Infinity; // XP needed to reach level + 1

        if (newXp >= xpNeededForNextLevel) {
          levelUpOccurred = true;
          newLevel++;
          newXp -= xpNeededForNextLevel; // Reset XP for the new level

          // Award points for level up
          userPointsUpdate = { points: { increment: POINTS_PER_LEVEL_UP } };
           rewardHistoryEntries.push({
                userId: userId,
                points: POINTS_PER_LEVEL_UP,
                source: RewardSource.LEVEL_UP,
                sourceId: habitId, // Link to the habit that triggered level up
                description: `Level up to ${newLevel} from habit: ${habit.title}`,
            });
        }
      }
      // Note: We don't decrease XP/Level when marking incomplete

      // --- 5. Update Habit and potentially User Points/History --- 
      const updatedHabit = await tx.habit.update({
        where: { id: habitId },
        data: {
          daysCompleted: updatedDates,
          currentStreak,
          longestStreak,
          totalCompletions,
          xp: newXp,
          level: newLevel,
          // Add other streak updates here later (weekly, monthly, etc.)
        },
        include: { goals: true } // Return updated habit with goals
      });

      // Update user points if level up occurred
      let updatedUserPoints = user.points;
      if (Object.keys(userPointsUpdate).length > 0) {
           const updatedUser = await tx.user.update({
               where: { id: userId },
               data: userPointsUpdate,
               select: { points: true }
           });
           updatedUserPoints = updatedUser.points;
      }

      // Create reward history entries if any
      if (rewardHistoryEntries.length > 0) {
        await tx.rewardHistory.createMany({
            data: rewardHistoryEntries
        });
      }

      return { updatedHabit, levelUpOccurred, currentPoints: updatedUserPoints };
    });

    res.status(200).json({
      success: true,
      message: updatedData.levelUpOccurred ? 'บันทึกสำเร็จและเลเวลอัพ!' : 'บันทึกสำเร็จ',
      data: updatedData.updatedHabit,
      levelUp: updatedData.levelUpOccurred,
       currentPoints: updatedData.currentPoints // Send back updated user points
    });

  } catch (error) {
    console.error('Error toggling habit completion:', error);
     if (error.message === 'NotFound') {
        return res.status(404).json({ success: false, message: 'ไม่พบนิสัย' });
      } else if (error.message === 'Forbidden') {
        return res.status(403).json({ success: false, message: 'คุณไม่มีสิทธิ์เข้าถึงนิสัยนี้' });
      } else if (error.message === 'UserNotFound') {
         return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้งาน' });
      }
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการบันทึกข้อมูลนิสัย' });
  }
};

// --- Functions below are STUBS from original file, need updating or removal ---

exports.updateStreak = async (req, res) => {
  const { habitId } = req.params;
  // TODO: Prisma update streak (stub) -> THIS LOGIC IS NOW IN toggleHabitCompletion
  // This endpoint might be deprecated or repurposed
  return res.status(404).json({ message: 'Endpoint นี้อาจเลิกใช้งานแล้ว (การคำนวณ Streak อยู่ใน toggle_completion)' });
  // if (habitId === '1') {
  //   return res.status(200).json({ message: 'อัปเดตสถิตินิสัยสำเร็จ', streak: 6 });
  // } else {
  //   return res.status(404).json({ message: 'ไม่พบนิสัย' });
  // }
};

exports.setReminder = async (req, res) => {
  const { habitId } = req.params;
  const { time } = req.body;
  if (!time) {
    return res.status(400).json({ message: 'กรุณาระบุเวลาที่ต้องการเตือน' });
  }
  // TODO: Prisma set reminder (stub) -> Needs implementation if reminder feature is kept
  return res.status(501).json({ message: 'ฟังก์ชันตั้งเตือนยังไม่ได้ Implement' });
  // if (habitId === '1') {
  //   return res.status(200).json({ message: `ตั้งเตือนนิสัยสำเร็จ เวลา ${time}` });
  // } else {
  //   return res.status(404).json({ message: 'ไม่พบนิสัย' });
  // }
};