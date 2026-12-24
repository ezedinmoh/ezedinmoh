"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Plus, Trash2, CheckCircle2, EyeOff } from "lucide-react"
import type { AppReleaseRecord, Platform } from "@/lib/mobile-apps"

export default function AdminMobileAppReleasesPage() {
  const { id } = useParams<{ id: string }>()
  const [releases, setReleases] = useState<AppReleaseRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)

  const [version, setVersion] = useState("")
  const [buildNumber, setBuildNumber] = useState("")
  const [platform, setPlatform] = useState<Platform>("ANDROID")
  const [downloadUrl, setDownloadUrl] = useState("")
  const [fileSize, setFileSize] = useState("")
  const [minimumOsVersion, setMinimumOsVersion] = useState("")
  const [releaseNotes, setReleaseNotes] = useState("")
  const [published, setPublished] = useState(false)

  const loadReleases = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/mobile-apps/${id}/releases?includeDrafts=true`)
      if (res.ok) {
        setReleases(await res.json())
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (id) loadReleases()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setCreating(true)
    try {
      const res = await fetch(`/api/mobile-apps/${id}/releases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: version.trim(),
          buildNumber: buildNumber.trim() || null,
          platform,
          downloadUrl: downloadUrl.trim(),
          fileSize: fileSize.trim() || null,
          minimumOsVersion: minimumOsVersion.trim() || null,
          releaseNotes: releaseNotes.trim() || null,
          published,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data?.error || data?.message || "Failed to create release.")
        return
      }
      setVersion("")
      setBuildNumber("")
      setDownloadUrl("")
      setFileSize("")
      setMinimumOsVersion("")
      setReleaseNotes("")
      setPublished(false)
      await loadReleases()
    } finally {
      setCreating(false)
    }
  }

  const togglePublish = async (rel: AppReleaseRecord) => {
    const res = await fetch(`/api/mobile-apps/${id}/releases/${rel.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !rel.published }),
    })
    if (res.ok) await loadReleases()
  }

  const handleDelete = async (rel: AppReleaseRecord) => {
    if (!confirm(`Delete release v${rel.version} (${rel.platform})?`)) return
    const res = await fetch(`/api/mobile-apps/${id}/releases/${rel.id}`, {
      method: "DELETE",
    })
    if (res.ok) await loadReleases()
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <Link
          href="/admin/mobile-apps"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Mobile Apps
        </Link>
        <h1 className="text-3xl font-bold text-foreground">App Releases</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage Android GitHub Release APKs and iOS TestFlight versions independently.
        </p>
      </div>

      {/* Create Release Form */}
      <form onSubmit={handleCreate} className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Add New Release</h2>
        {error && (
          <div className="p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-red-500 text-sm">
            {error}
          </div>
        )}
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Version *</span>
            <input required placeholder="1.0.0" value={version} onChange={(e) => setVersion(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Platform *</span>
            <select value={platform} onChange={(e) => setPlatform(e.target.value as Platform)} className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground">
              <option value="ANDROID">Android (GitHub Release APK)</option>
              <option value="IOS">iOS (TestFlight)</option>
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Build Number</span>
            <input placeholder="10" value={buildNumber} onChange={(e) => setBuildNumber(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground" />
          </label>
        </div>

        <label className="space-y-1 text-sm block">
          <span className="text-muted-foreground">
            {platform === "ANDROID" ? "GitHub Releases APK URL *" : "TestFlight URL *"}
          </span>
          <input
            required
            placeholder={
              platform === "ANDROID"
                ? "https://github.com/OWNER/REPO/releases/download/v1.0.0/app.apk"
                : "https://testflight.apple.com/join/..."
            }
            value={downloadUrl}
            onChange={(e) => setDownloadUrl(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground"
          />
        </label>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">File Size</span>
            <input placeholder="24 MB" value={fileSize} onChange={(e) => setFileSize(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground" />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">Minimum OS Version</span>
            <input placeholder={platform === "ANDROID" ? "Android 8.0+" : "iOS 15+"} value={minimumOsVersion} onChange={(e) => setMinimumOsVersion(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground" />
          </label>
        </div>

        <label className="space-y-1 text-sm block">
          <span className="text-muted-foreground">Release Notes</span>
          <textarea rows={2} value={releaseNotes} onChange={(e) => setReleaseNotes(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-background border border-border text-foreground" />
        </label>

        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Publish immediately</span>
          </label>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {creating ? "Adding..." : "Add Release"}
          </button>
        </div>
      </form>

      {/* Existing Releases */}
      <div className="space-y-3">
        <h2 className="font-semibold text-foreground">Existing Releases</h2>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading releases...</p>
        ) : releases.length === 0 ? (
          <p className="text-sm text-muted-foreground">No releases added yet.</p>
        ) : (
          releases.map((rel) => (
            <div key={rel.id} className="p-4 rounded-2xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-foreground">v{rel.version}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] bg-secondary text-foreground">
                    {rel.platform}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] ${rel.published ? "bg-emerald-500/15 text-emerald-500" : "bg-secondary text-muted-foreground"}`}>
                    {rel.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate">{rel.downloadUrl}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => togglePublish(rel)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs hover:border-primary/50"
                >
                  {rel.published ? <EyeOff className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {rel.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rel)}
                  className="p-1.5 rounded-lg border border-border text-red-500 hover:bg-red-500/10"
                  title="Delete release"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
