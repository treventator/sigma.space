const { PrismaClient, HabitFrequency } = require('@prisma/client');
const prisma = new PrismaClient();

// @desc    Get dashboard statistics for the logged-in user
// @route   GET /api/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  const userId = req.user.id; // Assuming req.user is set by auth middleware

  try {
    // Fetch user points separately (or consider adding it to the dashboard query if efficient)
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { points: true }
    });

    if (!user) {
        return res.status(404).json({ success: false, message: 'ไม่พบผู้ใช้งาน' });
    }

    // Fetch all habits for the user to calculate stats
    const habits = await prisma.habit.findMany({
      where: { userId },
      select: {
        id: true,
        level: true,
        frequency: true,
        currentStreak: true, // Daily streak
        weeklyStreak: true,
        monthlyStreak: true
      }
    });

    // Calculate stats
    const totalHabits = habits.length;
    const totalLevel = habits.reduce((sum, habit) => sum + (habit.level || 1), 0);

    // Find max streaks
    const maxDailyStreak = Math.max(0, ...habits
        // .filter(h => h.frequency === HabitFrequency.daily) // Filter if currentStreak only applies to daily
        .map(h => h.currentStreak)); 
        
    const maxWeeklyStreak = Math.max(0, ...habits
        .filter(h => h.frequency === HabitFrequency.weekly)
        .map(h => h.weeklyStreak));
        
    const maxMonthlyStreak = Math.max(0, ...habits
        .filter(h => h.frequency === HabitFrequency.monthly)
        .map(h => h.monthlyStreak));

    // Note: Average Success Rate calculation is complex and might be better handled on the frontend
    // by fetching all habits and calculating based on daysCompleted in the last 30 days.

    const dashboardData = {
        totalHabits,
        totalLevel,
        userPoints: user.points,
        maxDailyStreak,
        maxWeeklyStreak,
        maxMonthlyStreak,
        // avgSuccessRate: calculatedAvgSuccessRate // Omitted for now
    };

    res.status(200).json({ success: true, message: 'ข้อมูลแดชบอร์ด', data: dashboardData });

  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ success: false, message: 'เกิดข้อผิดพลาดในการดึงข้อมูลแดชบอร์ด' });
  }
};

// --- Keep or remove the old function --- 
/*
const getDashboardData = (req, res) => {
  const data = {
    message: 'Hello from the dashboard API!'
  };
  res.json(data);
};

module.exports = {
  getDashboardData
};
*/

// No need for explicit module.exports here as exports.getDashboardStats is already defined
// // Export the new function
// module.exports = {
//     getDashboardStats
// };