-- CreateEnum
CREATE TYPE "activity_level" AS ENUM ('sedentary', 'moderate', 'active');

-- CreateEnum
CREATE TYPE "climate" AS ENUM ('dry', 'humid', 'temperate');

-- CreateTable
CREATE TABLE "user_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "activityLevel" "activity_level" NOT NULL,
    "climate" "climate" NOT NULL,
    "dietaryPreference" TEXT,
    "hydrationGoal" TEXT,
    "updatedAt" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_profiles_userId_key" ON "user_profiles"("userId");

-- AddForeignKey
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
