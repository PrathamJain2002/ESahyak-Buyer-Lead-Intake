import { Suspense } from "react"
import { Navigation } from "@/components/navigation"
import { BuyerEditForm } from "@/components/buyer-edit-form"

interface BuyerEditPageProps {
  params: { id: string }
}

export default function BuyerEditPage({ params }: BuyerEditPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Buyer Lead</h1>
          <p className="mt-2 text-gray-600">
            Update the buyer lead information
          </p>
        </div>

        <Suspense fallback={<div>Loading buyer data...</div>}>
          <BuyerEditForm buyerId={params.id} />
        </Suspense>
      </main>
    </div>
  )
}
