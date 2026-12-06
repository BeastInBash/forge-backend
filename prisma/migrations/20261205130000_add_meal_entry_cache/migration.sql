-- CreateTable
CREATE TABLE "meal_entry_cache" (
    "id" TEXT NOT NULL,
    "food" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "promptVersion" INTEGER NOT NULL,
    "estimate" JSONB NOT NULL,
    "aiModel" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meal_entry_cache_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "meal_entry_cache_food_amount_promptVersion_key" ON "meal_entry_cache"("food", "amount", "promptVersion");
