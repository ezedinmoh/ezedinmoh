import { notFound } from "next/navigation"
import { prisma } from "@/lib/db"
import { MobileAppForm } from "@/components/admin/MobileAppForm"
import type { MobileAppRecord } from "@/lib/mobile-apps"

export const dynamic = "force-dynamic"

export default async function EditMobileAppPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const app = await prisma.project.findFirst({
    where: { OR: [{ id }, { slug: id }], projectType: "MOBILE" },
  })

  if (!app) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Edit Mobile App</h1>
        <p className="text-sm text-muted-foreground mt-1">{app.title}</p>
      </div>
      <MobileAppForm initial={app as unknown as MobileAppRecord} isEdit />
    </div>
  )
}
