import { MobileAppForm } from "@/components/admin/MobileAppForm"

export default function NewMobileAppPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">New Mobile App</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Add an Android or iOS application to your portfolio.
        </p>
      </div>
      <MobileAppForm />
    </div>
  )
}
