import Link from "next/link"
import { Plus, Smartphone, Pencil, Trash2, Tag, ExternalLink } from "lucide-react"
import { prisma } from "@/lib/db"
import { formatFramework, formatReleaseStatus, type MobileAppRecord } from "@/lib/mobile-apps"

export const dynamic = "force-dynamic"

async function getAllMobileApps(): Promise<MobileAppRecord[]> {
  try {
    const apps = await prisma.project.findMany({
      where: { projectType: "MOBILE" },
      include: { releases: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    })
    return apps as unknown as MobileAppRecord[]
  } catch {
    return []
  }
}

export default async function AdminMobileAppsPage() {
  const apps = await getAllMobileApps()
  const total = apps.length
  const published = apps.filter((a) => a.published).length
  const android = apps.filter((a) => a.platforms.includes("ANDROID")).length
  const ios = apps.filter((a) => a.platforms.includes("IOS")).length
  const inDev = apps.filter((a) => a.releaseStatus === "DEVELOPMENT").length

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Mobile Apps</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage Android &amp; iOS applications, GitHub Release APKs, and TestFlight links.
          </p>
        </div>
        <Link
          href="/admin/mobile-apps/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Mobile App
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Total Apps", value: total },
          { label: "Published", value: published },
          { label: "Android", value: android },
          { label: "iOS", value: ios },
          { label: "In Development", value: inDev },
        ].map((stat) => (
          <div key={stat.label} className="p-4 rounded-2xl border border-border bg-card">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      {apps.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center bg-card">
          <Smartphone className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <h2 className="font-semibold text-foreground mb-1">No mobile applications yet</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Create your first mobile application to showcase it on /mobile-apps.
          </p>
          <Link
            href="/admin/mobile-apps/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Mobile App
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-secondary/40 text-left">
              <tr>
                <th className="p-4 font-medium text-muted-foreground">App</th>
                <th className="p-4 font-medium text-muted-foreground">Framework</th>
                <th className="p-4 font-medium text-muted-foreground">Platforms</th>
                <th className="p-4 font-medium text-muted-foreground">Status</th>
                <th className="p-4 font-medium text-muted-foreground">Releases</th>
                <th className="p-4 font-medium text-muted-foreground text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {apps.map((app) => (
                <tr key={app.id} className="hover:bg-secondary/20">
                  <td className="p-4">
                    <div className="font-medium text-foreground">{app.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {app.published ? "Published" : "Draft"}
                      {app.featured ? " · Featured" : ""}
                    </div>
                  </td>
                  <td className="p-4 text-muted-foreground">{formatFramework(app.framework)}</td>
                  <td className="p-4 text-muted-foreground">
                    {app.platforms.join(", ") || "—"}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-xs bg-secondary text-foreground">
                      {formatReleaseStatus(app.releaseStatus)}
                    </span>
                  </td>
                  <td className="p-4 text-muted-foreground">{app.releases?.length ?? 0}</td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/mobile-apps/${app.id}/releases`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border text-xs hover:border-primary/50"
                      >
                        <Tag className="w-3.5 h-3.5" />
                        Releases
                      </Link>
                      <Link
                        href={`/admin/mobile-apps/${app.id}`}
                        className="p-1.5 rounded-lg border border-border hover:border-primary/50"
                        title="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Link>
                      {app.published && (
                        <Link
                          href={`/mobile-apps/${app.slug}`}
                          target="_blank"
                          className="p-1.5 rounded-lg border border-border hover:border-primary/50"
                          title="View live page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      <Trash2 className="w-3.5 h-3.5 text-muted-foreground/40 ml-1" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
