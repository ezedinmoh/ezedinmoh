-- Additive, backward-compatible migration: Mobile Apps & App Releases
-- Existing projects default to projectType = 'WEB' and published = true.

-- CreateEnums
DO $$ BEGIN
  CREATE TYPE "ProjectType" AS ENUM ('WEB', 'MOBILE', 'OTHER');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "Platform" AS ENUM ('ANDROID', 'IOS');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "MobileFramework" AS ENUM ('REACT_NATIVE', 'EXPO', 'FLUTTER', 'OTHER');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "ReleaseStatus" AS ENUM ('DEVELOPMENT', 'BETA', 'PUBLISHED', 'ARCHIVED');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- AlterTable: projects
ALTER TABLE "projects"
  ADD COLUMN IF NOT EXISTS "projectType" "ProjectType" NOT NULL DEFAULT 'WEB',
  ADD COLUMN IF NOT EXISTS "platforms" "Platform"[] NOT NULL DEFAULT ARRAY[]::"Platform"[],
  ADD COLUMN IF NOT EXISTS "framework" "MobileFramework",
  ADD COLUMN IF NOT EXISTS "appIcon" TEXT,
  ADD COLUMN IF NOT EXISTS "demoVideoUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "releaseStatus" "ReleaseStatus" NOT NULL DEFAULT 'PUBLISHED',
  ADD COLUMN IF NOT EXISTS "appVersion" TEXT,
  ADD COLUMN IF NOT EXISTS "androidDownloadUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "iosTestFlightUrl" TEXT,
  ADD COLUMN IF NOT EXISTS "features" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "published" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "seoTitle" TEXT,
  ADD COLUMN IF NOT EXISTS "seoDescription" TEXT,
  ADD COLUMN IF NOT EXISTS "ogImage" TEXT;

-- CreateIndex on projects
CREATE INDEX IF NOT EXISTS "projects_projectType_published_idx" ON "projects"("projectType", "published");

-- CreateTable: app_releases
CREATE TABLE IF NOT EXISTS "app_releases" (
  "id" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "version" TEXT NOT NULL,
  "buildNumber" TEXT,
  "platform" "Platform" NOT NULL,
  "downloadUrl" TEXT NOT NULL,
  "fileSize" TEXT,
  "releaseNotes" TEXT,
  "minimumOsVersion" TEXT,
  "published" BOOLEAN NOT NULL DEFAULT false,
  "archived" BOOLEAN NOT NULL DEFAULT false,
  "releasedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "app_releases_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "app_releases_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "projects"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndexes on app_releases
CREATE UNIQUE INDEX IF NOT EXISTS "app_releases_projectId_platform_version_key"
  ON "app_releases"("projectId", "platform", "version");

CREATE INDEX IF NOT EXISTS "app_releases_projectId_platform_published_idx"
  ON "app_releases"("projectId", "platform", "published");
