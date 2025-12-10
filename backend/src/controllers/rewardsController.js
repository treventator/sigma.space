const { PrismaClient, RewardSource } = require('@prisma/client');
const prisma = new PrismaClient();

// @desc    Get all active rewards
// @route   GET /api/rewards
// @access  Private (Requires user authentication)
exports.listActiveRewards = async (req, res, next) => {
  try {
    const rewards = await prisma.reward.findMany({
      where: { isActive: true },
      orderBy: { pointsRequired: 'asc' }, // Order by points required
    });
    res.status(200).json({ success: true, data: rewards });
  } catch (error) {
    console.error('Error fetching rewards:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Claim a reward
// @route   POST /api/rewards/:rewardId/claim
// @access  Private (Requires user authentication)
exports.claimReward = async (req, res, next) => {
  const { rewardId } = req.params;
  const userId = req.user.id; // Assuming user ID is available from auth middleware (e.g., req.user.id)

  if (!userId) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
  }

  try {
    // Use a transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx) => {
      // 1. Find the reward and check if it's active
      const reward = await tx.reward.findUnique({
        where: { id: rewardId },
      });

      if (!reward || !reward.isActive) {
        throw new Error('Reward not found or not active');
      }

      // 2. Find the user and check their points
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { points: true }, // Only select points
      });

      if (!user) {
        throw new Error('User not found');
      }

      if (user.points < reward.pointsRequired) {
        throw new Error('Insufficient points');
      }

      // 3. Deduct points from the user
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: {
          points: {
            decrement: reward.pointsRequired,
          },
        },
        select: { points: true } // Return updated points
      });

      // 4. Record the transaction in RewardHistory
      await tx.rewardHistory.create({
        data: {
          userId: userId,
          points: -reward.pointsRequired, // Record as negative points
          source: RewardSource.REDEEM,
          rewardId: rewardId,
          description: `Redeemed reward: ${reward.title}`,
        },
      });

      return { updatedPoints: updatedUser.points, rewardTitle: reward.title };
    });

    res.status(200).json({
      success: true,
      message: `Successfully claimed reward: ${result.rewardTitle}`,
      data: { currentPoints: result.updatedPoints },
    });

  } catch (error) {
    console.error('Error claiming reward:', error);
    // Handle specific errors
    if (error.message === 'Reward not found or not active') {
      return res.status(404).json({ success: false, message: error.message });
    }
    if (error.message === 'Insufficient points') {
      return res.status(400).json({ success: false, message: error.message });
    }
     if (error.message === 'User not found') {
       return res.status(404).json({ success: false, message: error.message });
     }
    // General server error
    res.status(500).json({ success: false, message: 'Server Error during claim process' });
  }
}; 