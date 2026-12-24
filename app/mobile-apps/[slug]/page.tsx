import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
  Smartphone,
  CheckCircle2,
  Github,
  History,
  Info,
} from "lucide-react"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ScrollProgress } from "@/components/scroll-progress"
import { prisma } from "@/lib/db"
import { absoluteUrl } from "@/lib/site"
import {
  formatFramework,
  formatPlatform,
  formatReleaseStatus,
  selectLatestRelease,
  type AppReleaseRecord,
  type MobileAppRecord,
} from "@/lib/mobile-apps"
import {
  ScreenshotGallery,
  ShareAppActions,
} from "@/components/mobile-apps/MobileAppInteractive"

export const revalidate = 300

async function getAppBySlug(slug: string): Promise<MobileAppRecord | null> {
  try {
    const app = await prisma.project.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
        projectType: "MOBILE",
        published: true,
      },
      include: {
        releases: {
          where: { published: true, archived: false },
          orderBy: [{ releasedAt: "desc" }, { createdAt: "desc" }],
        },
      },
    })
    return app as unknown as MobileAppRecord | null
  } catch {
    return null
  }
}

async function getRelatedApps(excludeId: string): Promise<MobileAppRecord[]> {
  try {
    const apps = await prisma.project.findMany({
      where: {
        projectType: "MOBILE",
        published: true,
        NOT: { id: excludeId },
      },
      take: 3,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    })
    return apps as unknown as MobileAppRecord[]
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const app = await getAppBySlug(decodeURIComponent(slug))

  if (!app) {
    return {
      title: "Mobile App Not Found",
      robots: { index: false, follow: false },
    }
  }

  const title = app.seoTitle || `${app.title} — Mobile App`
  const description = app.seoDescription || app.description
  const url = absoluteUrl(`/mobile-apps/${app.slug}`)
  const image = app.ogImage || app.image || "/opengraph-image"

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      images: [{ url: image, alt: app.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  }
}

export default async function MobileAppDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const app = await getAppBySlug(decodeURIComponent(slug))

  if (!app) {
    notFound()
  }

  const related = await getRelatedApps(app.id)
  const releases = (app.releases ?? []) as AppReleaseRecord[]
  const latestAndroid = selectLatestRelease(releases, "ANDROID")
  const latestIos = selectLatestRelease(releases, "IOS")

  const androidUrl = latestAndroid?.downloadUrl || app.androidDownloadUrl || null
  const iosUrl = latestIos?.downloadUrl || app.iosTestFlightUrl || null
  const pageUrl = absoluteUrl(`/mobile-apps/${app.slug}`)

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.title,
    description: app.description,
    applicationCategory: "MobileApplication",
    operatingSystem: app.platforms.map(formatPlatform).join(", ") || undefined,
    softwareVersion: latestAndroid?.version || latestIos?.version || app.appVersion || undefined,
    url: pageUrl,
    image: app.appIcon || app.image || undefined,
    author: {
      "@type": "Person",
      name: "Ezedin Mohammed",
      url: absoluteUrl("/"),
    },
  }

  return (
    <main className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ScrollProgress />
      <Navigation />

      <article className="pt-28 pb-20 md:pt-36 md:pb-28">
        <div className="container mx-auto px-4 sm:px-6 space-y-16">
          {/* Back link */}
          <Link
            href="/mobile-apps"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Mobile Apps
          </Link>

          {/* SECTION 1 & 2: Identity & Hero */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  {formatFramework(app.framework)}
                </span>
                <span className="px-3 py-1 rounded-full bg-secondary text-foreground text-xs font-medium">
                  {formatReleaseStatus(app.releaseStatus)}
                </span>
                {(latestAndroid?.version || app.appVersion) && (
                  <span className="px-3 py-1 rounded-full border border-border text-xs text-muted-foreground font-mono">
                    v{(latestAndroid?.version || app.appVersion || "").replace(/^v/i, "")}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4">
                {app.appIcon ? (
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-border shrink-0 shadow-sm">
                    <Image
                      src={app.appIcon}
                      alt={`${app.title} icon`}
                      fill
                      sizes="80px"
                      priority
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Smartphone className="w-8 h-8" />
                  </div>
                )}
                <div>
                  <h1 className="text-3xl sm:text-5xl font-bold text-foreground">
                    {app.title}
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    {app.platforms.map(formatPlatform).join(" & ") || "Mobile Application"}
                  </p>
                </div>
              </div>

              <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
                {app.description}
              </p>

              {/* SECTION 3: Installation Actions */}
              <div className="flex flex-wrap gap-3 pt-2">
                {androidUrl && (
                  <a
                    href={androidUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Download APK
                    {latestAndroid?.fileSize ? ` (${latestAndroid.fileSize})` : ""}
                  </a>
                )}

                {iosUrl && (
                  <a
                    href={iosUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-secondary text-foreground border border-border font-medium text-sm hover:border-primary/50 transition-all"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open TestFlight (Beta)
                  </a>
                )}

                {app.githubUrl && (
                  <a
                    href={app.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-border text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    Source
                  </a>
                )}
              </div>

              <ShareAppActions title={app.title} url={pageUrl} />
            </div>

            <div className="lg:col-span-5 relative aspect-[4/3] sm:aspect-square rounded-3xl overflow-hidden border border-border bg-secondary/40 flex items-center justify-center">
              {app.image ? (
                <Image
                  src={app.image}
                  alt={app.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              ) : (
                <div className="w-48 h-80 rounded-[2.25rem] border-4 border-border bg-background shadow-2xl flex items-center justify-center">
                  <Smartphone className="w-12 h-12 text-primary/60" />
                </div>
              )}
            </div>
          </section>

          {/* SECTION 4: Screenshots */}
          {app.screenshots && app.screenshots.length > 0 && (
            <section className="space-y-6">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                Screenshots
              </h2>
              <ScreenshotGallery screenshots={app.screenshots} appTitle={app.title} />
            </section>
          )}

          {/* SECTION 5: Video Demonstration */}
          {app.demoVideoUrl && (
            <section className="space-y-6">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                Video Demonstration
              </h2>
              <div className="rounded-3xl overflow-hidden border border-border bg-black aspect-video max-w-4xl">
                <video
                  src={app.demoVideoUrl}
                  poster={app.image || undefined}
                  controls
                  preload="metadata"
                  playsInline
                  className="w-full h-full object-contain"
                />
              </div>
            </section>
          )}

          {/* SECTION 6: Features */}
          {app.features && app.features.length > 0 && (
            <section className="space-y-6">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                Key Features
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {app.features.map((feature, i) => (
                  <div
                    key={i}
                    className="p-5 rounded-2xl border border-border bg-card flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <p className="text-sm text-foreground leading-relaxed">{feature}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 7: Tech Stack */}
          {app.stack && app.stack.length > 0 && (
            <section className="space-y-5">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                Technology Stack
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {app.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-4 py-2 rounded-full border border-border bg-card text-sm font-medium text-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 8: Release History */}
          {releases.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-center gap-2.5">
                <History className="w-6 h-6 text-primary" />
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  Release History
                </h2>
              </div>
              <div className="space-y-4">
                {releases.map((rel) => (
                  <div
                    key={rel.id}
                    className="p-5 rounded-2xl border border-border bg-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-foreground">
                          v{rel.version.replace(/^v/i, "")}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-secondary text-foreground">
                          {formatPlatform(rel.platform)}
                        </span>
                        {rel.fileSize && (
                          <span className="text-xs text-muted-foreground">{rel.fileSize}</span>
                        )}
                        {rel.releasedAt && (
                          <span className="text-xs text-muted-foreground">
                            {new Date(rel.releasedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      {rel.releaseNotes && (
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {rel.releaseNotes}
                        </p>
                      )}
                    </div>
                    <a
                      href={rel.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border bg-background text-sm font-medium text-foreground hover:border-primary/50 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {rel.platform === "ANDROID" ? "APK" : "TestFlight"}
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SECTION 9: Installation Instructions */}
          <section className="space-y-6">
            <div className="flex items-center gap-2.5">
              <Info className="w-6 h-6 text-primary" />
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                Installation Instructions
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
                <h3 className="font-semibold text-foreground">Android (GitHub Release APK)</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
                  <li>Tap Download APK above to open the GitHub Release asset.</li>
                  <li>Wait for the APK download to complete on your device.</li>
                  <li>Open the downloaded file from your notifications or Files app.</li>
                  <li>If prompted, allow installation from this source (settings vary by device).</li>
                  <li>Confirm to complete the installation.</li>
                </ol>
              </div>
              <div className="p-6 rounded-2xl border border-border bg-card space-y-3">
                <h3 className="font-semibold text-foreground">iOS (TestFlight)</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground leading-relaxed">
                  <li>Install Apple&apos;s TestFlight app from the App Store.</li>
                  <li>Tap the Open TestFlight button above when configured.</li>
                  <li>Accept the beta invitation inside TestFlight.</li>
                  <li>Follow Apple&apos;s on-screen instructions to install the app.</li>
                </ol>
              </div>
            </div>
          </section>

          {/* SECTION 10: Related Applications */}
          {related.length > 0 && (
            <section className="space-y-6 pt-6 border-t border-border/50">
              <h2 className="text-2xl font-bold text-foreground">
                More Mobile Applications
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/mobile-apps/${item.slug}`}
                    className="group p-5 rounded-2xl border border-border bg-card hover:border-primary/40 transition-all flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-foreground group-hover:text-primary truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {formatFramework(item.framework)}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      <Footer />
    </main>
  )
}
