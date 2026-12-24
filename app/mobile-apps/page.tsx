import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { ContactCTA } from "@/components/contact-cta"
import { ScrollProgress } from "@/components/scroll-progress"
import { prisma } from "@/lib/db"
import { MobileAppsGallery } from "@/components/mobile-apps/MobileAppsGallery"
import type { MobileAppRecord } from "@/lib/mobile-apps"

export const revalidate = 300

async function getPublishedMobileApps(): Promise<MobileAppRecord[]> {
  try {
    const apps = await prisma.project.findMany({
      where: {
        projectType: "MOBILE",
        published: true,
      },
      include: {
        releases: {
          where: { published: true, archived: false },
          orderBy: [{ releasedAt: "desc" }, { createdAt: "desc" }],
        },
      },
      orderBy: [{ featured: "desc" }, { featuredSortOrder: "asc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    })
    return apps as unknown as MobileAppRecord[]
  } catch {
    return []
  }
}

export default async function MobileAppsPage() {
  const apps = await getPublishedMobileApps()

  return (
    <main className="min-h-screen bg-background">
      <ScrollProgress />
      <Navigation />

      <section className="pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-14">
            <span className="text-primary text-sm font-medium uppercase tracking-wider mb-3 block">
              Android &amp; iOS
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-5">
              Mobile Applications
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Native and cross-platform mobile apps engineered with React Native, Expo, and Flutter.
              Explore product showcases, screenshots, demos, release notes, and verified Android APK
              or iOS TestFlight distributions.
            </p>
          </div>

          <MobileAppsGallery apps={apps} />
        </div>
      </section>

      <ContactCTA />
      <Footer />
    </main>
  )
}
