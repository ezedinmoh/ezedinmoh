"use client"

import { useEffect, useRef, useState } from "react"
import { Code2, Smartphone, Server, Database, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"

const skillGroups = [
  {
    title: "Frontend",
    description: "Modern web interfaces & responsive design systems",
    icon: Code2,
    items: ["React", "Next.js", "HTML", "CSS", "JavaScript", "TypeScript"],
  },
  {
    title: "Mobile",
    description: "Cross-platform Android & iOS applications",
    icon: Smartphone,
    items: ["React Native", "Expo", "Flutter", "Dart"],
  },
  {
    title: "Backend",
    description: "APIs, server logic & scalable services",
    icon: Server,
    items: ["Node.js", "Express.js"],
  },
  {
    title: "Database",
    description: "Relational data modeling & ORMs",
    icon: Database,
    items: ["PostgreSQL", "MySQL", "Prisma"],
  },
  {
    title: "Tools & Infrastructure",
    description: "Version control, deployment & media pipelines",
    icon: Wrench,
    items: ["Git", "GitHub", "Vercel", "Cloudinary"],
  },
]

export function SkillsSection() {
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.15 }
    )

    if (sectionRef.current) {
      observer.observe(sectionRef.current)
    }

    return () => observer.disconnect()
  }, [])

  return (
    <section ref={sectionRef} className="py-24 md:py-32 bg-secondary/30 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(100, 200, 180, 0.5) 1px, transparent 0)`,
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="container mx-auto px-6 relative">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-medium uppercase tracking-wider mb-2 block">
            Expertise
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            Skills & Technologies
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A focused toolkit for engineering modern web platforms and native mobile applications.
          </p>
        </div>

        {/* Grouped Skills Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {skillGroups.map((group, index) => {
            const Icon = group.icon
            return (
              <div
                key={group.title}
                className={cn(
                  "group p-6 bg-card rounded-2xl border border-border transition-all duration-500 hover:border-primary/50 hover:shadow-lg",
                  isVisible ? "animate-slide-up" : "opacity-0"
                )}
                style={{
                  animationDelay: `${index * 0.08}s`,
                  animationFillMode: "forwards",
                }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{group.title}</h3>
                    <p className="text-xs text-muted-foreground">{group.description}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="px-3 py-1.5 bg-secondary/70 border border-border/60 rounded-full text-xs font-medium text-foreground group-hover:border-primary/30 transition-colors"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
