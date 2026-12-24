import type { Metadata } from "next"
import { SITE_URL } from "@/lib/site"
import { Navigation } from "@/components/navigation"
import { Hero } from "@/components/hero"
import { StatsBar } from "@/components/stats-bar"
import { AboutSection } from "@/components/about-section"
import { FeaturedProjects } from "@/components/featured-projects"
import { FeaturedMobileApps } from "@/components/featured-mobile-apps"
import { SkillsSection } from "@/components/skills-section"
import { ExperienceSection } from "@/components/experience-section"
import { Testimonials } from "@/components/testimonials"
import { ContactCTA } from "@/components/contact-cta"
import { Footer } from "@/components/footer"
import { ScrollProgress } from "@/components/scroll-progress"
import { AnimatedCursor } from "@/components/animated-cursor"

export const metadata: Metadata = {
  title: "Ezedin Mohammed | Full-Stack & Mobile App Developer",
  description: "Ezedin Mohammed is a Software Engineer specializing in full-stack web and mobile application development using React, Next.js, React Native, Expo and Flutter.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "Ezedin Mohammed | Full-Stack & Mobile App Developer",
    description: "Ezedin Mohammed is a Software Engineer specializing in full-stack web and mobile application development using React, Next.js, React Native, Expo and Flutter.",
    url: SITE_URL,
    siteName: "Ezedin Mohammed",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Ezedin Mohammed Portfolio" }],
    type: "website",
  },
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <ScrollProgress />
      <AnimatedCursor />
      <Navigation />
      <Hero />
      <StatsBar />
      <AboutSection />
      <FeaturedProjects />
      <FeaturedMobileApps />
      <SkillsSection />
      <ExperienceSection />
      <Testimonials />
      <ContactCTA />
      <Footer />
    </main>
  )
}
