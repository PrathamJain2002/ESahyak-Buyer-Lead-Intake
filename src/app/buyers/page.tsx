import { Suspense } from "react"
import { Navigation } from "@/components/navigation"
import { BuyersListServer } from "@/components/buyers-list-server"
import { BuyersFilters } from "@/components/buyers-filters"

interface BuyersPageProps {
  searchParams: Promise<{
    search?: string
    city?: string
    propertyType?: string
    status?: string
    timeline?: string
    page?: string
    limit?: string
    sortBy?: string
    sortOrder?: string
  }>
}

export default async function BuyersPage({ searchParams }: BuyersPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Buyer Leads</h1>
          <p className="mt-2 text-gray-600">
            Manage and track all your buyer leads
          </p>
        </div>

        <div className="space-y-6">
          <Suspense fallback={<div>Loading filters...</div>}>
            <BuyersFilters />
          </Suspense>
          
          <Suspense fallback={<div>Loading buyers...</div>}>
            <BuyersListServer searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
