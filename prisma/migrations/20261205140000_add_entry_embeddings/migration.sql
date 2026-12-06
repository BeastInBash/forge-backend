-- pgvector, for similar-name matching in meal_entry_cache
CREATE EXTENSION IF NOT EXISTS vector;

-- AlterTable
ALTER TABLE "meal_entry_cache" ADD COLUMN "embedding" vector(768);

-- CreateIndex
CREATE INDEX "meal_entry_cache_amount_promptVersion_idx" ON "meal_entry_cache"("amount", "promptVersion");
