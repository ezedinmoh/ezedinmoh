import { z } from "zod"

export const ProjectTypeEnum = z.enum(["WEB", "MOBILE", "OTHER"])
export const PlatformEnum = z.enum(["ANDROID", "IOS"])
export const MobileFrameworkEnum = z.enum(["REACT_NATIVE", "EXPO", "FLUTTER", "OTHER"])
export const ReleaseStatusEnum = z.enum(["DEVELOPMENT", "BETA", "PUBLISHED", "ARCHIVED"])

export function isValidHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:"
  } catch {
    return false
  }
}

export function isValidGitHubReleaseUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "github.com" || parsed.hostname === "www.github.com") &&
      parsed.pathname.includes("/releases/")
    )
  } catch {
    return false
  }
}

export function isValidTestFlightUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "testflight.apple.com"
    )
  } catch {
    return false
  }
}

export const ProjectCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(120, "Title is too long"),
  description: z.string().min(1, "Description is required").max(2000, "Description is too long"),
  image: z.string().optional().nullable().or(z.literal("")),
  screenshots: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  stack: z.array(z.string()).default([]),
  category: z.array(z.string()).default([]),
  liveUrl: z.string().optional().nullable().or(z.literal("")),
  githubUrl: z.string().optional().nullable().or(z.literal("")),
  featured: z.boolean().default(false),
  year: z.string().default("2026"),
  previewMode: z.enum(["slideshow", "iframe"]).default("iframe"),
  caseStudyProblem: z.string().optional().nullable().or(z.literal("")),
  caseStudySolution: z.string().optional().nullable().or(z.literal("")),
  caseStudyOutcome: z.string().optional().nullable().or(z.literal("")),
  // Mobile & classification fields
  projectType: ProjectTypeEnum.default("WEB"),
  platforms: z.array(PlatformEnum).default([]),
  framework: MobileFrameworkEnum.optional().nullable(),
  appIcon: z.string().optional().nullable().or(z.literal("")),
  demoVideoUrl: z.string().optional().nullable().or(z.literal("")),
  releaseStatus: ReleaseStatusEnum.default("PUBLISHED"),
  appVersion: z.string().max(40).optional().nullable().or(z.literal("")),
  androidDownloadUrl: z
    .string()
    .optional()
    .nullable()
    .or(z.literal(""))
    .refine((v) => !v || isValidGitHubReleaseUrl(v), {
      message: "Android APK URL must be a valid HTTPS GitHub Releases URL (https://github.com/.../releases/...)",
    }),
  iosTestFlightUrl: z
    .string()
    .optional()
    .nullable()
    .or(z.literal(""))
    .refine((v) => !v || isValidTestFlightUrl(v), {
      message: "iOS TestFlight URL must be a valid HTTPS TestFlight URL (https://testflight.apple.com/...)",
    }),
  features: z.array(z.string()).default([]),
  published: z.boolean().default(true),
  seoTitle: z.string().max(120).optional().nullable().or(z.literal("")),
  seoDescription: z.string().max(320).optional().nullable().or(z.literal("")),
  ogImage: z.string().optional().nullable().or(z.literal("")),
})

export const AppReleaseCreateSchema = z.object({
  version: z.string().min(1, "Version is required").max(40),
  buildNumber: z.string().max(40).optional().nullable().or(z.literal("")),
  platform: PlatformEnum,
  downloadUrl: z
    .string()
    .min(1, "Download URL is required")
    .refine((v) => isValidHttpsUrl(v), { message: "Download URL must use HTTPS" }),
  fileSize: z.string().max(40).optional().nullable().or(z.literal("")),
  releaseNotes: z.string().max(5000).optional().nullable().or(z.literal("")),
  minimumOsVersion: z.string().max(40).optional().nullable().or(z.literal("")),
  published: z.boolean().default(false),
  archived: z.boolean().default(false),
  releasedAt: z.string().optional().nullable().or(z.literal("")),
}).superRefine((data, ctx) => {
  if (data.platform === "ANDROID" && !isValidGitHubReleaseUrl(data.downloadUrl)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["downloadUrl"],
      message: "Android releases must use an HTTPS GitHub Releases URL (https://github.com/.../releases/...)",
    })
  }
  if (data.platform === "IOS" && !isValidTestFlightUrl(data.downloadUrl)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["downloadUrl"],
      message: "iOS releases must use an HTTPS TestFlight URL (https://testflight.apple.com/...)",
    })
  }
})

export const AppReleaseUpdateSchema = z.object({
  version: z.string().min(1).max(40).optional(),
  buildNumber: z.string().max(40).optional().nullable().or(z.literal("")),
  platform: PlatformEnum.optional(),
  downloadUrl: z
    .string()
    .refine((v) => isValidHttpsUrl(v), { message: "Download URL must use HTTPS" })
    .optional(),
  fileSize: z.string().max(40).optional().nullable().or(z.literal("")),
  releaseNotes: z.string().max(5000).optional().nullable().or(z.literal("")),
  minimumOsVersion: z.string().max(40).optional().nullable().or(z.literal("")),
  published: z.boolean().optional(),
  archived: z.boolean().optional(),
  releasedAt: z.string().optional().nullable().or(z.literal("")),
})

export const GuestbookCreateSchema = z.object({
  name: z.string().min(1).max(40),
  message: z.string().min(1).max(280),
  avatar: z.string().max(100).optional().or(z.literal("")),
})

export const ContactCreateSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  subject: z.string().min(1).max(120),
  message: z.string().min(1).max(2000),
})

export const AnalyticsEventSchema = z.object({
  path: z.string().max(500),
  referrer: z.string().max(500).optional(),
  userAgent: z.string().max(500).optional(),
})

export const ReorderSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    sortOrder: z.number().int(),
    featured: z.boolean().optional(),
  })),
})

export const FeaturedReorderSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    featuredSortOrder: z.number().int(),
    featured: z.boolean().optional(),
  })),
  hiddenIds: z.array(z.string()).optional(),
})

export const GuestbookPatchSchema = z.object({
  pinned: z.boolean().optional(),
  hostReply: z.string().max(500).optional(),
})

export const ReactSchema = z.object({
  emoji: z.string().min(1).max(10),
  action: z.enum(["increment", "decrement"]),
})
