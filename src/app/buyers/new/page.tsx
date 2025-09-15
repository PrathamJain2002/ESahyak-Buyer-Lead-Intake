import { Navigation } from "@/components/navigation"
import { BuyerForm } from "@/components/buyer-form"

export default function NewBuyerPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Buyer Lead</h1>
          <p className="mt-2 text-gray-600">
            Fill in the details to create a new buyer lead
          </p>
        </div>

        <BuyerForm />
      </main>
    </div>
  )
}
