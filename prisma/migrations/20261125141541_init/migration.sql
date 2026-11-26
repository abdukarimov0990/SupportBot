-- CreateTable
CREATE TABLE "divorce_applications" (
    "id" SERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "username" TEXT,
    "full_name" TEXT NOT NULL,
    "mfy" TEXT NOT NULL,
    "consent_file_id" TEXT NOT NULL,
    "consent_file_path" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "divorce_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_benefit_applications" (
    "id" SERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "username" TEXT,
    "parent_full_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "child_benefit_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "children" (
    "id" SERIAL NOT NULL,
    "application_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "full_name" TEXT NOT NULL,
    "birth_certificate_file_id" TEXT NOT NULL,
    "birth_certificate_path" TEXT NOT NULL,

    CONSTRAINT "children_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "land_tax_applications" (
    "id" SERIAL NOT NULL,
    "user_id" BIGINT NOT NULL,
    "username" TEXT,
    "full_name" TEXT NOT NULL,
    "hectares" DECIMAL(12,4) NOT NULL,
    "voice_file_id" TEXT NOT NULL,
    "voice_file_path" TEXT NOT NULL,
    "voice_duration" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "land_tax_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "divorce_applications_created_at_idx" ON "divorce_applications"("created_at");

-- CreateIndex
CREATE INDEX "child_benefit_applications_created_at_idx" ON "child_benefit_applications"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "children_application_id_position_key" ON "children"("application_id", "position");

-- CreateIndex
CREATE INDEX "land_tax_applications_created_at_idx" ON "land_tax_applications"("created_at");

-- AddForeignKey
ALTER TABLE "children" ADD CONSTRAINT "children_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "child_benefit_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;
