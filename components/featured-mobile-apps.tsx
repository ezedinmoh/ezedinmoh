"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Smartphone } from "lucide-react"
import {
  formatFramework,
  formatPlatform,
  formatReleaseStatus,
  type MobileAppRecord,
} from "@/lib/mobile-apps"

export function FeaturedMobileApps() {
  const [apps, setApps] = useState<MobileAppRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/mobile-apps?featured=true")
      .then((r) => (r.ok ? r.json() : []))
      .then((data: MobileAppRecord[]) => {
        if (Array.isArray(data)) {
          setApps(data)
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (!loading && apps.length === 0) {
    return null
  }

  return (
    <section
      id="featured-mobile-apps"
      className="py-20 md:py-28 bg-background relative overflow-hidden border-t border-border/40"
    >
      <div className="container mx-auto px-4 sm:px-6 relative">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <span className="text-primary text-sm font-medium uppercase tracking-wider mb-2 block">
              Android &amp; iOS
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-foreground">
              Featured Mobile Apps
            </h2>
          </div>
          <Link
            href="/mobile-apps"
            className="group inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            Explore all mobile apps
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-2xl bg-card border border-border/60 p-6 h-80 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {apps.map((app) => (
              <Link
                key={app.id}
                href={`/mobile-apps/${app.slug}`}
                className="group rounded-2xl bg-card border border-border/60 overflow-hidden transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:-translate-y-1 flex flex-col"
              >
                <div className="relative h-56 bg-secondary/40 flex items-center justify-center overflow-hidden p-4">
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
                      <Smartphone className="w-8 h-8 text-primary/70" />
                    </div>
                  )}
                </div>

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

                  <div className="flex flex-wrap items-center gap-2 mt-auto pt-2">
                    {app.platforms.map((platform) => (
                      <span
                        key={platform}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-secondary text-foreground border border-border/60"
                      >
                        {formatPlatform(platform)}
                      </span>
                    ))}
                    <span className="ml-auto text-[11px] font-medium text-primary">
                      {formatReleaseStatus(app.releaseStatus)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
