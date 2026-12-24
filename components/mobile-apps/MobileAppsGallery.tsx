"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Search, Smartphone, Layers } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  formatFramework,
  formatPlatform,
  formatReleaseStatus,
  type MobileAppRecord,
  type MobileFramework,
  type Platform,
} from "@/lib/mobile-apps"

const PLATFORM_FILTERS: { label: string; value: "ALL" | Platform }[] = [
  { label: "All Platforms", value: "ALL" },
  { label: "Android", value: "ANDROID" },
  { label: "iOS", value: "IOS" },
]

const FRAMEWORK_FILTERS: { label: string; value: "ALL" | MobileFramework }[] = [
  { label: "All Frameworks", value: "ALL" },
  { label: "React Native", value: "REACT_NATIVE" },
  { label: "Expo", value: "EXPO" },
  { label: "Flutter", value: "FLUTTER" },
]

export function MobileAppsGallery({ apps }: { apps: MobileAppRecord[] }) {
  const [platform, setPlatform] = useState<"ALL" | Platform>("ALL")
  const [framework, setFramework] = useState<"ALL" | MobileFramework>("ALL")
  const [query, setQuery] = useState("")

  const featuredApp = useMemo(
    () => apps.find((a) => a.featured) ?? apps[0] ?? null,
    [apps]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return apps.filter((app) => {
      if (platform !== "ALL" && !app.platforms.includes(platform)) return false
      if (framework !== "ALL" && app.framework !== framework) return false
      if (
        q &&
        !app.title.toLowerCase().includes(q) &&
        !app.description.toLowerCase().includes(q) &&
        !app.tags.some((t) => t.toLowerCase().includes(q)) &&
        !app.stack.some((s) => s.toLowerCase().includes(q))
      ) {
        return false
      }
      return true
    })
  }, [apps, platform, framework, query])

  if (apps.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-12 text-center max-w-2xl mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-5">
          <Smartphone className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">
          Mobile applications coming soon
        </h2>
        <p className="text-muted-foreground leading-relaxed mb-6">
          I build Android and iOS applications using React Native, Expo, and Flutter.
          Published mobile apps, screenshots, demo videos, and verified GitHub Release
          downloads will appear here as they are released.
        </p>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all"
        >
          Browse Web Projects
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-12">
      {/* Featured Mobile App */}
      {featuredApp && (
        <section className="rounded-3xl border border-border/70 bg-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-sm">
          <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-center gap-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
                Featured App
              </span>
              <span className="px-3 py-1 rounded-full bg-secondary text-foreground text-xs font-medium">
                {formatFramework(featuredApp.framework)}
              </span>
              <span className="px-3 py-1 rounded-full bg-secondary text-muted-foreground text-xs font-medium">
                {formatReleaseStatus(featuredApp.releaseStatus)}
              </span>
            </div>

            <div className="flex items-center gap-4">
              {featuredApp.appIcon ? (
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-border shrink-0">
                  <Image
                    src={featuredApp.appIcon}
                    alt={`${featuredApp.title} icon`}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Smartphone className="w-7 h-7" />
                </div>
              )}
              <div>
                <h2 className="text-2xl md:text-4xl font-bold text-foreground">
                  {featuredApp.title}
                </h2>
                {featuredApp.appVersion && (
                  <p className="text-sm text-muted-foreground">
                    Version {featuredApp.appVersion.replace(/^v/i, "")}
                  </p>
                )}
              </div>
            </div>

            <p className="text-muted-foreground leading-relaxed text-base md:text-lg max-w-2xl">
              {featuredApp.description}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {featuredApp.platforms.map((p) => (
                <span
                  key={p}
                  className="px-3 py-1 rounded-full text-xs font-medium border border-border bg-background text-foreground"
                >
                  {formatPlatform(p)}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href={`/mobile-apps/${featuredApp.slug}`}
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-all"
              >
                Explore Application
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-[380px] bg-secondary/40 flex items-center justify-center p-6">
            {featuredApp.image ? (
              <Image
                src={featuredApp.image}
                alt={featuredApp.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            ) : (
              <div className="w-44 h-80 rounded-[2rem] border-4 border-border bg-background shadow-2xl flex items-center justify-center">
                <Smartphone className="w-10 h-10 text-primary/60" />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search mobile apps..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {PLATFORM_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setPlatform(f.value)}
                className={cn(
                  "px-3.5 py-2 rounded-full text-xs font-medium transition-all border",
                  platform === f.value
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-muted-foreground border-border hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/50">
          <Layers className="w-3.5 h-3.5 text-muted-foreground mr-1" />
          {FRAMEWORK_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFramework(f.value)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium transition-all border",
                framework === f.value
                  ? "bg-secondary text-foreground border-primary/50"
                  : "bg-transparent text-muted-foreground border-transparent hover:bg-secondary/60"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <p className="text-foreground font-semibold mb-1">No matching applications</p>
          <p className="text-sm text-muted-foreground mb-4">
            Try adjusting your platform, framework, or search filters.
          </p>
          <button
            onClick={() => {
              setPlatform("ALL")
              setFramework("ALL")
              setQuery("")
            }}
            className="text-sm font-medium text-primary hover:underline"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((app) => (
            <article
              key={app.id}
              className="group rounded-2xl bg-card border border-border/60 overflow-hidden transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1 flex flex-col"
            >
              <Link href={`/mobile-apps/${app.slug}`} className="relative h-56 bg-secondary/40 flex items-center justify-center overflow-hidden">
                {app.image ? (
                  <Image
                    src={app.image}
                    alt={app.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-28 h-48 rounded-2xl border-2 border-border bg-background flex items-center justify-center shadow-lg">
                    <Smartphone className="w-8 h-8 text-primary/60" />
                  </div>
                )}
              </Link>

              <div className="p-5 flex flex-col flex-1 gap-3">
                <div className="flex items-start gap-3">
                  {app.appIcon ? (
                    <div className="relative w-11 h-11 rounded-xl overflow-hidden border border-border shrink-0">
                      <Image
                        src={app.appIcon}
                        alt={`${app.title} icon`}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Smartphone className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-bold text-foreground group-hover:text-primary transition-colors truncate">
                      {app.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {formatFramework(app.framework)}
                      {app.appVersion ? ` · v${app.appVersion.replace(/^v/i, "")}` : ""}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {app.description}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {app.platforms.map((p) => (
                    <span
                      key={p}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-secondary text-foreground border border-border/60"
                    >
                      {formatPlatform(p)}
                    </span>
                  ))}
                  <span className="ml-auto text-[11px] font-medium text-primary">
                    {formatReleaseStatus(app.releaseStatus)}
                  </span>
                </div>

                <Link
                  href={`/mobile-apps/${app.slug}`}
                  className="mt-auto pt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  View details
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
