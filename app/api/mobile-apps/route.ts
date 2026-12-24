import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { requireAuth } from "@/lib/api/auth"
import { validateBody } from "@/lib/api/validate"
import { sanitize } from "@/lib/api/sanitize"
import { generateUniqueSlug } from "@/lib/slug"
import { ProjectCreateSchema } from "@/lib/validations"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const featured = searchParams.get("featured")
  const includeDrafts = searchParams.get("includeDrafts") === "true"

  let isAdmin = false
  if (includeDrafts) {
    try {
      await requireAuth()
      isAdmin = true
    } catch {
      isAdmin = false
    }
  }

  try {
    const apps = await prisma.project.findMany({
      where: {
        projectType: "MOBILE",
        ...(isAdmin ? {} : { published: true }),
        ...(featured === "true" ? { featured: true } : {}),
      },
      include: {
        releases: {
          where: isAdmin ? undefined : { published: true, archived: false },
          orderBy: [{ releasedAt: "desc" }, { createdAt: "desc" }],
        },
      },
      orderBy: featured === "true"
        ? [{ featuredSortOrder: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }]
        : [{ sortOrder: "asc" }, { createdAt: "desc" }],
    })

    return NextResponse.json(apps)
  } catch (e) {
    console.warn("[DB Offline] GET /api/mobile-apps error:", e instanceof Error ? e.message : String(e))
    return NextResponse.json([])
  }
}

export async function POST(req: Request) {
  try { await requireAuth() } catch (e) { return e as Response }

  try {
    const body = await validateBody(req, ProjectCreateSchema)
    const clean = sanitize(body as Record<string, unknown>)
    const slug = await generateUniqueSlug(clean.title as string)

    const app = await prisma.project.create({
      data: {
        ...clean,
        slug,
        projectType: "MOBILE",
        tags: Array.isArray(clean.tags) ? (clean.tags as string[]) : [],
        stack: Array.isArray(clean.stack) ? (clean.stack as string[]) : [],
        category: Array.isArray(clean.category) ? (clean.category as string[]) : [],
        screenshots: Array.isArray(clean.screenshots) ? (clean.screenshots as string[]) : [],
        features: Array.isArray(clean.features) ? (clean.features as string[]) : [],
        platforms: Array.isArray(clean.platforms) ? (clean.platforms as ("ANDROID" | "IOS")[]) : [],
        previewMode: (clean.previewMode as string) || "slideshow",
      } as unknown as Parameters<typeof prisma.project.create>[0]["data"],
    })

    revalidatePath("/")
    revalidatePath("/mobile-apps")
    revalidatePath("/admin/mobile-apps")
    revalidatePath("/sitemap.xml")

    return NextResponse.json(app, { status: 201 })
  } catch (e) {
    if (e instanceof Response || (e as { status?: number })?.status) return e as Response
    const msg = e instanceof Error ? e.message : String(e)
    console.warn("POST /api/mobile-apps error:", msg)
    return NextResponse.json({ message: "Failed to create mobile application" }, { status: 500 })
  }
}
