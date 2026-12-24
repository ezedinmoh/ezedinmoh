import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { requireAuth } from "@/lib/api/auth"
import { validateBody } from "@/lib/api/validate"
import { sanitize } from "@/lib/api/sanitize"
import { AppReleaseCreateSchema } from "@/lib/validations"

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
    const project = await prisma.project.findFirst({
      where: { OR: [{ id: decodedId }, { slug: decodedId }], projectType: "MOBILE" },
      select: { id: true, published: true },
    })

    if (!project || (!isAdmin && !project.published)) {
      return NextResponse.json({ error: "Mobile application not found" }, { status: 404 })
    }

    const releases = await prisma.appRelease.findMany({
      where: {
        projectId: project.id,
        ...(isAdmin ? {} : { published: true, archived: false }),
      },
      orderBy: [{ releasedAt: "desc" }, { createdAt: "desc" }],
    })

    return NextResponse.json(releases)
  } catch (e) {
    console.error("GET /api/mobile-apps/[id]/releases error:", e instanceof Error ? e.message : String(e))
    return NextResponse.json({ error: "Database error" }, { status: 500 })
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try { await requireAuth() } catch (e) { return e as Response }

  const { id } = await params
  const decodedId = decodeURIComponent(id)

  try {
    const project = await prisma.project.findFirst({
      where: { OR: [{ id: decodedId }, { slug: decodedId }], projectType: "MOBILE" },
      select: { id: true, slug: true },
    })

    if (!project) {
      return NextResponse.json({ error: "Mobile application not found" }, { status: 404 })
    }

    const body = await validateBody(req, AppReleaseCreateSchema)
    const clean = sanitize(body as Record<string, unknown>)

    const release = await prisma.appRelease.create({
      data: {
        projectId: project.id,
        version: clean.version as string,
        buildNumber: (clean.buildNumber as string) || null,
        platform: clean.platform as "ANDROID" | "IOS",
        downloadUrl: clean.downloadUrl as string,
        fileSize: (clean.fileSize as string) || null,
        releaseNotes: (clean.releaseNotes as string) || null,
        minimumOsVersion: (clean.minimumOsVersion as string) || null,
        published: Boolean(clean.published),
        archived: Boolean(clean.archived),
        releasedAt: clean.releasedAt ? new Date(clean.releasedAt as string) : (clean.published ? new Date() : null),
      },
    })

    revalidatePath("/mobile-apps")
    revalidatePath(`/mobile-apps/${project.slug}`)
    revalidatePath(`/admin/mobile-apps/${project.id}/releases`)

    return NextResponse.json(release, { status: 201 })
  } catch (e) {
    if (e instanceof Response || (e as { status?: number })?.status) return e as Response
    const msg = e instanceof Error ? e.message : String(e)
    if (msg.includes("Unique constraint")) {
      return NextResponse.json(
        { error: "A release with this version and platform already exists for this app." },
        { status: 409 }
      )
    }
    console.error("POST /api/mobile-apps/[id]/releases error:", msg)
    return NextResponse.json({ error: "Failed to create release" }, { status: 500 })
  }
}
