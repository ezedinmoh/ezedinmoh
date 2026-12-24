import type { Metadata } from "next"
import { absoluteUrl } from "@/lib/site"

export const metadata: Metadata = {
  title: "Mobile Applications | Ezedin Mohammed",
  description:
    "Explore Android and iOS mobile applications built with React Native, Expo, and Flutter by Ezedin Mohammed.",
  alternates: {
    canonical: absoluteUrl("/mobile-apps"),
  },
  openGraph: {
    title: "Mobile Applications | Ezedin Mohammed",
    description:
      "Explore Android and iOS mobile applications built with React Native, Expo, and Flutter by Ezedin Mohammed.",
    url: absoluteUrl("/mobile-apps"),
    type: "website",
  },
}

export default function MobileAppsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
