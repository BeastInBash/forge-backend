-- CreateTable
CREATE TABLE "food" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lookupKey" TEXT NOT NULL,
    "state" TEXT,
    "per100g" JSONB NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'ai',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "food_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "meal_item" ADD COLUMN "foodId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "food_lookupKey_key" ON "food"("lookupKey");

-- CreateIndex
CREATE INDEX "meal_item_foodId_idx" ON "meal_item"("foodId");

-- AddForeignKey
ALTER TABLE "meal_item" ADD CONSTRAINT "meal_item_foodId_fkey" FOREIGN KEY ("foodId") REFERENCES "food"("id") ON DELETE SET NULL ON UPDATE CASCADE;
