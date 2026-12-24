"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Save, Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { MobileAppRecord, MobileFramework, Platform, ReleaseStatus } from "@/lib/mobile-apps"

interface MobileAppFormProps {
  initial?: Partial<MobileAppRecord>
  isEdit?: boolean
}

export function MobileAppForm({ initial, isEdit = false }: MobileAppFormProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [title, setTitle] = useState(initial?.title ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [image, setImage] = useState(initial?.image ?? "")
  const [appIcon, setAppIcon] = useState(initial?.appIcon ?? "")
  const [demoVideoUrl, setDemoVideoUrl] = useState(initial?.demoVideoUrl ?? "")
  const [year, setYear] = useState(initial?.year ?? "2026")
  const [framework, setFramework] = useState<MobileFramework>(initial?.framework ?? "EXPO")
  const [releaseStatus, setReleaseStatus] = useState<ReleaseStatus>(initial?.releaseStatus ?? "DEVELOPMENT")
  const [appVersion, setAppVersion] = useState(initial?.appVersion ?? "")
  const [platforms, setPlatforms] = useState<Platform[]>(initial?.platforms ?? ["ANDROID"])
  const [featured, setFeatured] = useState(Boolean(initial?.featured))
  const [published, setPublished] = useState(initial?.published ?? false)
  const [githubUrl, setGithubUrl] = useState(initial?.githubUrl ?? "")
  const [androidDownloadUrl, setAndroidDownloadUrl] = useState(initial?.androidDownloadUrl ?? "")
  const [iosTestFlightUrl, setIosTestFlightUrl] = useState(initial?.iosTestFlightUrl ?? "")
  const [stackText, setStackText] = useState((initial?.stack ?? []).join(", "))
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "))
  const [featuresText, setFeaturesText] = useState((initial?.features ?? []).join("\n"))
  const [screenshotsText, setScreenshotsText] = useState((initial?.screenshots ?? []).join("\n"))
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "")
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "")

  const togglePlatform = (p: Platform) => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    const payload = {
      title: title.trim(),
      description: description.trim(),
      image: image.trim(),
      appIcon: appIcon.trim() || null,
      demoVideoUrl: demoVideoUrl.trim() || null,
      year: year.trim() || "2026",
      projectType: "MOBILE",
      framework,
      releaseStatus,
      appVersion: appVersion.trim() || null,
      platforms,
      featured,
      published,
      githubUrl: githubUrl.trim() || null,
      androidDownloadUrl: androidDownloadUrl.trim() || null,
      iosTestFlightUrl: iosTestFlightUrl.trim() || null,
      stack: stackText.split(",").map((s) => s.trim()).filter(Boolean),
      tags: tagsText.split(",").map((s) => s.trim()).filter(Boolean),
      features: featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
      screenshots: screenshotsText.split("\n").map((s) => s.trim()).filter(Boolean),
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
      category: ["Mobile App"],
      previewMode: "slideshow",
    }

    try {
      const endpoint = isEdit && initial?.id
        ? `/api/mobile-apps/${initial.id}`
        : "/api/mobile-apps"
      const method = isEdit ? "PUT" : "POST"

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data?.error || data?.message || "Failed to save mobile app.")
        setSaving(false)
        return
      }

      router.push("/admin/mobile-apps")
      router.refresh()
    } catch {
      setError("Network error while saving.")
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/admin/mobile-apps"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Mobile Apps
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isEdit ? "Save Changes" : "Create Mobile App"}
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-red-500 text-sm">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
        <h2 className="font-semibold text-foreground">Basic Information</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">App Name *</span>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Year</span>
            <input value={year} onChange={(e) => setYear(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
        </div>

        <label className="space-y-1.5 text-sm block">
          <span className="text-muted-foreground">Description *</span>
          <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
        </label>

        <div className="grid sm:grid-cols-3 gap-4">
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Framework</span>
            <select value={framework} onChange={(e) => setFramework(e.target.value as MobileFramework)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground">
              <option value="REACT_NATIVE">React Native</option>
              <option value="EXPO">Expo</option>
              <option value="FLUTTER">Flutter</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Release Status</span>
            <select value={releaseStatus} onChange={(e) => setReleaseStatus(e.target.value as ReleaseStatus)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground">
              <option value="DEVELOPMENT">In Development</option>
              <option value="BETA">Beta</option>
              <option value="PUBLISHED">Available</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Current Version</span>
            <input placeholder="1.0.0" value={appVersion} onChange={(e) => setAppVersion(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">Platforms:</span>
            {(["ANDROID", "IOS"] as Platform[]).map((p) => (
              <label key={p} className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={platforms.includes(p)} onChange={() => togglePlatform(p)} />
                <span>{p === "ANDROID" ? "Android" : "iOS"}</span>
              </label>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            <span>Featured on homepage</span>
          </label>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published publicly</span>
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Media (Cloudinary URLs)</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Cover Image URL</span>
            <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://res.cloudinary.com/..." className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">App Icon URL</span>
            <input value={appIcon} onChange={(e) => setAppIcon(e.target.value)} placeholder="https://res.cloudinary.com/..." className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
        </div>
        <label className="space-y-1.5 text-sm block">
          <span className="text-muted-foreground">Demo Video URL (Cloudinary Video)</span>
          <input value={demoVideoUrl} onChange={(e) => setDemoVideoUrl(e.target.value)} placeholder="https://res.cloudinary.com/.../video/upload/..." className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
        </label>
        <label className="space-y-1.5 text-sm block">
          <span className="text-muted-foreground">Screenshots (one URL per line)</span>
          <textarea rows={3} value={screenshotsText} onChange={(e) => setScreenshotsText(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground font-mono text-xs" />
        </label>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Distribution Links</h2>
        <p className="text-xs text-muted-foreground">
          Android APK binaries must be hosted on GitHub Releases (never uploaded to Cloudinary).
        </p>
        <label className="space-y-1.5 text-sm block">
          <span className="text-muted-foreground">Android GitHub Release APK URL</span>
          <input value={androidDownloadUrl} onChange={(e) => setAndroidDownloadUrl(e.target.value)} placeholder="https://github.com/OWNER/REPO/releases/download/v1.0.0/app.apk" className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
        </label>
        <label className="space-y-1.5 text-sm block">
          <span className="text-muted-foreground">iOS TestFlight URL</span>
          <input value={iosTestFlightUrl} onChange={(e) => setIosTestFlightUrl(e.target.value)} placeholder="https://testflight.apple.com/join/..." className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
        </label>
        <label className="space-y-1.5 text-sm block">
          <span className="text-muted-foreground">GitHub Repository URL</span>
          <input value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/ezedinmoh/..." className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
        </label>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold text-foreground">Stack, Tags, Features &amp; SEO</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Tech Stack (comma-separated)</span>
            <input value={stackText} onChange={(e) => setStackText(e.target.value)} placeholder="React Native, Expo, TypeScript" className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">Tags (comma-separated)</span>
            <input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="Mobile, Offline-first, Android" className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
        </div>
        <label className="space-y-1.5 text-sm block">
          <span className="text-muted-foreground">Key Features (one per line)</span>
          <textarea rows={4} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">SEO Title (optional)</span>
            <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
          <label className="space-y-1.5 text-sm">
            <span className="text-muted-foreground">SEO Description (optional)</span>
            <input value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-border text-foreground" />
          </label>
        </div>
      </div>
    </form>
  )
}
