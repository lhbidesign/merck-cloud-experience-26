-- CreateTable
CREATE TABLE "WordSubmission" (
    "id" SERIAL NOT NULL,
    "word" TEXT NOT NULL,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WordSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WordSubmission_word_idx" ON "WordSubmission"("word");
