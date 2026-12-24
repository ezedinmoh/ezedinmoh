import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { requireAuth } from "@/lib/api/auth"
import { validateBody } from "@/lib/api/validate"
import { sanitize } from "@/lib/api/sanitize"
import { generateUniqueSlug } from "@/lib/slug"
import { ProjectCreateSchema } from "@/lib/validations"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const decodedId = decodeURIComponent(id)
  const { searchParams } = new URL(req.url)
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
    const app = await prisma.project.findFirst({
      where: {
        OR: [{ id: decodedId }, { slug: decodedId }],
        projectType: "MOBILE",
        ...(isAdmin ? {} : { published: true }),
      },
      include: {
        releases: {
          where: isAdmin ? undefined : { published: true, archived: false },
          orderBy: [{ releasedAt: "desc" }, { createdAt: "desc" }],
        },
      },
    })

    if (!app) {
      return NextResponse.json({ error: "Mobile application not found" }, { status: 404 })
    }

    return NextResponse.json(app)
  } catch (e) {
    console.error("GET /api/mobile-apps/[id] error:", e instanceof Error ? e.message : String(e))
    return NextResponse.json({ error: "Database error" }, { status: 500 })
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAuth() } catch (e) { return e as Response }

  const { id } = await params
  const decodedId = decodeURIComponent(id)

  try {
    const body = await validateBody(req, ProjectCreateSchema)
    const clean = sanitize(body as Record<string, unknown>)

    const existing = await prisma.project.findFirst({
      where: { OR: [{ id: decodedId }, { slug: decodedId }], projectType: "MOBILE" },
      select: { id: true, title: true, slug: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Mobile application not found" }, { status: 404 })
    }

    const titleStr = (clean.title as string) || existing.title
    const slug = existing.title !== titleStr
      ? await generateUniqueSlug(titleStr, existing.id)
      : undefined

    const updated = await prisma.project.update({
      where: { id: existing.id },
      data: {
        ...clean,
        ...(slug ? { slug } : {}),
        projectType: "MOBILE",
        tags: Array.isArray(clean.tags) ? (clean.tags as string[]) : [],
        stack: Array.isArray(clean.stack) ? (clean.stack as string[]) : [],
        category: Array.isArray(clean.category) ? (clean.category as string[]) : [],
        screenshots: Array.isArray(clean.screenshots) ? (clean.screenshots as string[]) : [],
        features: Array.isArray(clean.features) ? (clean.features as string[]) : [],
        platforms: Array.isArray(clean.platforms) ? (clean.platforms as ("ANDROID" | "IOS")[]) : [],
      } as Parameters<typeof prisma.project.update>[0]["data"],
    })

    revalidatePath("/")
    revalidatePath("/mobile-apps")
    revalidatePath(`/mobile-apps/${existing.slug}`)
    revalidatePath(`/mobile-apps/${updated.slug}`)
    revalidatePath("/admin/mobile-apps")
    revalidatePath("/sitemap.xml")

    return NextResponse.json(updated)
  } catch (e) {
    if (e instanceof Response || (e as { status?: number })?.status) return e as Response
    console.error("PUT /api/mobile-apps/[id] error:", e instanceof Error ? e.message : String(e))
    return NextResponse.json({ error: "Failed to update mobile application" }, { status: 500 })
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAuth() } catch (e) { return e as Response }

  const { id } = await params
  const decodedId = decodeURIComponent(id)
  const body = await req.json().catch(() => ({}))

  try {
    const existing = await prisma.project.findFirst({
      where: { OR: [{ id: decodedId }, { slug: decodedId }], projectType: "MOBILE" },
      select: { id: true, slug: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Mobile application not found" }, { status: 404 })
    }

    const updated = await prisma.project.update({
      where: { id: existing.id },
      data: {
        ...(typeof body.featured === "boolean" ? { featured: body.featured } : {}),
        ...(typeof body.published === "boolean" ? { published: body.published } : {}),
        ...(typeof body.sortOrder === "number" ? { sortOrder: body.sortOrder } : {}),
        ...(typeof body.featuredSortOrder === "number" ? { featuredSortOrder: body.featuredSortOrder } : {}),
      },
    })

    revalidatePath("/")
    revalidatePath("/mobile-apps")
    revalidatePath(`/mobile-apps/${existing.slug}`)
    revalidatePath("/admin/mobile-apps")
    revalidatePath("/sitemap.xml")

    return NextResponse.json({ success: true, app: updated })
  } catch (e) {
    console.error("PATCH /api/mobile-apps/[id] error:", e instanceof Error ? e.message : String(e))
    return NextResponse.json({ error: "Failed to update mobile application" }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAuth() } catch (e) { return e as Response }

  const { id } = await params
  const decodedId = decodeURIComponent(id)

  try {
    await prisma.project.deleteMany({
      where: { OR: [{ id: decodedId }, { slug: decodedId }], projectType: "MOBILE" },
    })

    revalidatePath("/")
    revalidatePath("/mobile-apps")
    revalidatePath("/admin/mobile-apps")
    revalidatePath("/sitemap.xml")

    return new NextResponse(null, { status: 204 })
  } catch (e) {
    console.error("DELETE /api/mobile-apps/[id] error:", e instanceof Error ? e.message : String(e))
    return NextResponse.json({ error: "Failed to delete mobile application" }, { status: 500 })
  }
}
