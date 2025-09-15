import { Suspense } from "react"
import { Navigation } from "@/components/navigation"
import { BuyerDetail } from "@/components/buyer-detail"

interface BuyerPageProps {
  params: { id: string }
}

export default function BuyerPage({ params }: BuyerPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Suspense fallback={<div>Loading buyer details...</div>}>
          <BuyerDetail buyerId={params.id} />
        </Suspense>
      </main>
    </div>
  )
}
