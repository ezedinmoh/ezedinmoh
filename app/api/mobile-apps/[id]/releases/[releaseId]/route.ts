import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/db"
import { requireAuth } from "@/lib/api/auth"
import { validateBody } from "@/lib/api/validate"
import { sanitize } from "@/lib/api/sanitize"
import { AppReleaseUpdateSchema, isValidGitHubReleaseUrl, isValidTestFlightUrl } from "@/lib/validations"

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string; releaseId: string }> }
) {
  try { await requireAuth() } catch (e) { return e as Response }

  const { id, releaseId } = await params
  const decodedId = decodeURIComponent(id)

  try {
    const project = await prisma.project.findFirst({
      where: { OR: [{ id: decodedId }, { slug: decodedId }], projectType: "MOBILE" },
      select: { id: true, slug: true },
    })
    if (!project) {
      return NextResponse.json({ error: "Mobile application not found" }, { status: 404 })
    }

    const existing = await prisma.appRelease.findFirst({
      where: { id: releaseId, projectId: project.id },
    })
    if (!existing) {
      return NextResponse.json({ error: "Release not found for this application" }, { status: 404 })
    }

    const body = await validateBody(req, AppReleaseUpdateSchema)
    const clean = sanitize(body as Record<string, unknown>)

    const targetPlatform = (clean.platform as "ANDROID" | "IOS") ?? existing.platform
    const targetUrl = (clean.downloadUrl as string) ?? existing.downloadUrl

    if (targetPlatform === "ANDROID" && !isValidGitHubReleaseUrl(targetUrl)) {
      return NextResponse.json(
        { error: "Android releases must use an HTTPS GitHub Releases URL" },
        { status: 400 }
      )
    }
    if (targetPlatform === "IOS" && !isValidTestFlightUrl(targetUrl)) {
      return NextResponse.json(
        { error: "iOS releases must use an HTTPS TestFlight URL" },
        { status: 400 }
      )
    }

    const updated = await prisma.appRelease.update({
      where: { id: existing.id },
      data: {
        ...(clean.version !== undefined ? { version: clean.version as string } : {}),
        ...(clean.buildNumber !== undefined ? { buildNumber: (clean.buildNumber as string) || null } : {}),
        ...(clean.platform !== undefined ? { platform: clean.platform as "ANDROID" | "IOS" } : {}),
        ...(clean.downloadUrl !== undefined ? { downloadUrl: clean.downloadUrl as string } : {}),
        ...(clean.fileSize !== undefined ? { fileSize: (clean.fileSize as string) || null } : {}),
        ...(clean.releaseNotes !== undefined ? { releaseNotes: (clean.releaseNotes as string) || null } : {}),
        ...(clean.minimumOsVersion !== undefined ? { minimumOsVersion: (clean.minimumOsVersion as string) || null } : {}),
        ...(typeof clean.published === "boolean" ? { published: clean.published } : {}),
        ...(typeof clean.archived === "boolean" ? { archived: clean.archived } : {}),
        ...(clean.releasedAt !== undefined
          ? { releasedAt: clean.releasedAt ? new Date(clean.releasedAt as string) : null }
          : {}),
      },
    })

    revalidatePath("/mobile-apps")
    revalidatePath(`/mobile-apps/${project.slug}`)
    revalidatePath(`/admin/mobile-apps/${project.id}/releases`)

    return NextResponse.json(updated)
  } catch (e) {
    if (e instanceof Response || (e as { status?: number })?.status) return e as Response
    console.error("PATCH /api/mobile-apps/[id]/releases/[releaseId] error:", e instanceof Error ? e.message : String(e))
    return NextResponse.json({ error: "Failed to update release" }, { status: 500 })
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; releaseId: string }> }
) {
  try { await requireAuth() } catch (e) { return e as Response }

  const { id, releaseId } = await params
  const decodedId = decodeURIComponent(id)

  try {
    const project = await prisma.project.findFirst({
      where: { OR: [{ id: decodedId }, { slug: decodedId }], projectType: "MOBILE" },
      select: { id: true, slug: true },
    })
    if (!project) {
      return NextResponse.json({ error: "Mobile application not found" }, { status: 404 })
    }

    const deleted = await prisma.appRelease.deleteMany({
      where: { id: releaseId, projectId: project.id },
    })
    if (deleted.count === 0) {
      return NextResponse.json({ error: "Release not found for this application" }, { status: 404 })
    }

    revalidatePath("/mobile-apps")
    revalidatePath(`/mobile-apps/${project.slug}`)
    revalidatePath(`/admin/mobile-apps/${project.id}/releases`)

    return new NextResponse(null, { status: 204 })
  } catch (e) {
    console.error("DELETE /api/mobile-apps/[id]/releases/[releaseId] error:", e instanceof Error ? e.message : String(e))
    return NextResponse.json({ error: "Failed to delete release" }, { status: 500 })
  }
}
