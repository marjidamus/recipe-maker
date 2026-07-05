-- CreateEnum
CREATE TYPE "Category" AS ENUM ('BREAKFAST', 'MAIN', 'SALAD', 'SOUP', 'DESSERT', 'DRINK', 'APPETIZER', 'SIDE');

-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN     "category" "Category" NOT NULL DEFAULT 'MAIN';

-- CreateIndex
CREATE INDEX "Recipe_category_idx" ON "Recipe"("category");
