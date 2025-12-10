/*
  Warnings:

  - You are about to drop the column `rewards` on the `Goal` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Habit` table. All the data in the column will be lost.
  - You are about to drop the column `goalId` on the `Habit` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Habit` table. All the data in the column will be lost.
  - You are about to drop the column `reminder` on the `Habit` table. All the data in the column will be lost.
  - You are about to drop the column `streak` on the `Habit` table. All the data in the column will be lost.
  - You are about to drop the column `rewardPoints` on the `User` table. All the data in the column will be lost.
  - Added the required column `frequency` to the `Habit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Habit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `Habit` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `source` on the `RewardHistory` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "HabitFrequency" AS ENUM ('daily', 'weekdays', 'weekends', 'weekly', 'monthly');

-- CreateEnum
CREATE TYPE "RewardSource" AS ENUM ('GOAL', 'CHALLENGE', 'HABIT_COMPLETION', 'LEVEL_UP', 'REDEEM', 'ADMIN_ADJUSTMENT');

-- DropForeignKey
ALTER TABLE "Habit" DROP CONSTRAINT "Habit_goalId_fkey";

-- AlterTable
ALTER TABLE "Goal" DROP COLUMN "rewards",
ADD COLUMN     "accomplished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "accomplishedAt" TIMESTAMP(3),
ADD COLUMN     "deadline" TIMESTAMP(3),
ADD COLUMN     "inChallenge" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "rewardPoints" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Habit" DROP COLUMN "description",
DROP COLUMN "goalId",
DROP COLUMN "name",
DROP COLUMN "reminder",
DROP COLUMN "streak",
ADD COLUMN     "accumulatedDays" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "accumulatedMonths" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "accumulatedWeeks" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "currentStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "daysCompleted" TEXT[],
ADD COLUMN     "frequency" "HabitFrequency" NOT NULL,
ADD COLUMN     "inChallenge" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "level" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "longestStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "monthlyStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "proofImages" JSONB,
ADD COLUMN     "title" TEXT NOT NULL,
ADD COLUMN     "totalCompletions" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "type" TEXT NOT NULL,
ADD COLUMN     "weeklyStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "xp" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "RewardHistory" ADD COLUMN     "rewardId" TEXT,
DROP COLUMN "source",
ADD COLUMN     "source" "RewardSource" NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "rewardPoints",
ADD COLUMN     "points" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Reward" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "pointsRequired" INTEGER NOT NULL,
    "icon" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reward_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_GoalToHabit" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_GoalToHabit_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_GoalToHabit_B_index" ON "_GoalToHabit"("B");

-- CreateIndex
CREATE INDEX "RewardHistory_userId_idx" ON "RewardHistory"("userId");

-- CreateIndex
CREATE INDEX "RewardHistory_rewardId_idx" ON "RewardHistory"("rewardId");

-- AddForeignKey
ALTER TABLE "RewardHistory" ADD CONSTRAINT "RewardHistory_rewardId_fkey" FOREIGN KEY ("rewardId") REFERENCES "Reward"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GoalToHabit" ADD CONSTRAINT "_GoalToHabit_A_fkey" FOREIGN KEY ("A") REFERENCES "Goal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_GoalToHabit" ADD CONSTRAINT "_GoalToHabit_B_fkey" FOREIGN KEY ("B") REFERENCES "Habit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
