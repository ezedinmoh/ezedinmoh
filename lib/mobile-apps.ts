export type ProjectType = "WEB" | "MOBILE" | "OTHER"
export type Platform = "ANDROID" | "IOS"
export type MobileFramework = "REACT_NATIVE" | "EXPO" | "FLUTTER" | "OTHER"
export type ReleaseStatus = "DEVELOPMENT" | "BETA" | "PUBLISHED" | "ARCHIVED"

export interface AppReleaseRecord {
  id: string
  projectId: string
  version: string
  buildNumber?: string | null
  platform: Platform
  downloadUrl: string
  fileSize?: string | null
  releaseNotes?: string | null
  minimumOsVersion?: string | null
  published: boolean
  archived: boolean
  releasedAt?: string | Date | null
  createdAt: string | Date
  updatedAt: string | Date
}

export interface MobileAppRecord {
  id: string
  slug: string
  title: string
  description: string
  image: string
  screenshots: string[]
  tags: string[]
  stack: string[]
  category: string[]
  liveUrl?: string | null
  githubUrl?: string | null
  featured: boolean
  year: string
  sortOrder?: number
  featuredSortOrder?: number
  projectType: ProjectType
  platforms: Platform[]
  framework?: MobileFramework | null
  appIcon?: string | null
  demoVideoUrl?: string | null
  releaseStatus: ReleaseStatus
  appVersion?: string | null
  androidDownloadUrl?: string | null
  iosTestFlightUrl?: string | null
  features: string[]
  published: boolean
  seoTitle?: string | null
  seoDescription?: string | null
  ogImage?: string | null
  updatedAt?: string | Date
  releases?: AppReleaseRecord[]
}

export const FRAMEWORK_LABELS: Record<MobileFramework, string> = {
  REACT_NATIVE: "React Native",
  EXPO: "Expo",
  FLUTTER: "Flutter",
  OTHER: "Native / Other",
}

export const PLATFORM_LABELS: Record<Platform, string> = {
  ANDROID: "Android",
  IOS: "iOS",
}

export const RELEASE_STATUS_LABELS: Record<ReleaseStatus, string> = {
  DEVELOPMENT: "In Development",
  BETA: "Beta",
  PUBLISHED: "Available",
  ARCHIVED: "Archived",
}

export function formatFramework(framework?: MobileFramework | null): string {
  if (!framework) return "Mobile"
  return FRAMEWORK_LABELS[framework] ?? framework
}

export function formatPlatform(platform: Platform): string {
  return PLATFORM_LABELS[platform] ?? platform
}

export function formatReleaseStatus(status?: ReleaseStatus | null): string {
  if (!status) return "Available"
  return RELEASE_STATUS_LABELS[status] ?? status
}

/**
 * Selects the latest published, non-archived release for a given platform.
 * Uses explicit `releasedAt` date first (descending), then semver-like version comparison,
 * and finally falls back to `createdAt`.
 */
export function selectLatestRelease(
  releases: AppReleaseRecord[] | undefined,
  platform: Platform
): AppReleaseRecord | null {
  if (!releases || releases.length === 0) return null

  const candidates = releases.filter(
    (r) => r.platform === platform && r.published && !r.archived
  )
  if (candidates.length === 0) return null

  candidates.sort((a, b) => {
    const aTime = a.releasedAt ? new Date(a.releasedAt).getTime() : 0
    const bTime = b.releasedAt ? new Date(b.releasedAt).getTime() : 0
    if (aTime !== bTime) return bTime - aTime

    const versionCmp = compareVersions(b.version, a.version)
    if (versionCmp !== 0) return versionCmp

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  return candidates[0]
}

function compareVersions(a: string, b: string): number {
  const cleanA = a.replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0)
  const cleanB = b.replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0)
  const len = Math.max(cleanA.length, cleanB.length)
  for (let i = 0; i < len; i++) {
    const diff = (cleanA[i] ?? 0) - (cleanB[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}
