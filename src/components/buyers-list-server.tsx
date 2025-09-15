import { Suspense } from "react"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/db"
import { BuyerFiltersSchema } from "@/lib/validations"
import { BuyersListClient } from "./buyers-list-client"

interface BuyersListServerProps {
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

export async function BuyersListServer({ searchParams }: BuyersListServerProps) {
  const session = await getServerSession(authOptions) as any
  
  if (!session?.user?.id) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-center text-gray-500">Please sign in to view buyers.</p>
      </div>
    )
  }

  try {
    // Await searchParams in Next.js 15
    const resolvedSearchParams = await searchParams
    
    const filters = BuyerFiltersSchema.parse({
      search: resolvedSearchParams.search || undefined,
      city: resolvedSearchParams.city || undefined,
      propertyType: resolvedSearchParams.propertyType || undefined,
      status: resolvedSearchParams.status || undefined,
      timeline: resolvedSearchParams.timeline || undefined,
      page: parseInt(resolvedSearchParams.page || '1'),
      limit: parseInt(resolvedSearchParams.limit || '10'),
      sortBy: resolvedSearchParams.sortBy || 'updatedAt',
      sortOrder: resolvedSearchParams.sortOrder || 'desc',
    })

    const where: any = {
      ownerId: session.user.id // Only show buyers owned by current user
    }

    // Other filters (applied to all conditions)
    if (filters.city) where.city = filters.city
    if (filters.propertyType) where.propertyType = filters.propertyType
    if (filters.status) where.status = filters.status
    if (filters.timeline) where.timeline = filters.timeline

    // Search filter (combined with other filters)
    if (filters.search) {
      where.AND = [
        {
          OR: [
            { fullName: { contains: filters.search } },
            { email: { contains: filters.search } },
            { phone: { contains: filters.search } },
          ]
        }
      ]
    }

    const [buyers, total] = await Promise.all([
      prisma.buyer.findMany({
        where,
        include: {
          owner: {
            select: { id: true, name: true, email: true }
          }
        },
        orderBy: {
          [filters.sortBy]: filters.sortOrder
        },
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
      }),
      prisma.buyer.count({ where })
    ])

    const pagination = {
      page: filters.page,
      limit: filters.limit,
      total,
      pages: Math.ceil(total / filters.limit)
    }

    return (
      <BuyersListClient 
        initialBuyers={buyers.map(buyer => ({
          ...buyer,
          email: buyer.email || undefined,
          bhk: buyer.bhk || undefined,
          budgetMin: buyer.budgetMin || undefined,
          budgetMax: buyer.budgetMax || undefined,
          notes: buyer.notes || undefined,
          tags: Array.isArray(buyer.tags) ? buyer.tags.join(', ') : (buyer.tags || ''),
          updatedAt: buyer.updatedAt.toISOString(),
          createdAt: buyer.createdAt.toISOString(),
          updatedAtFormatted: buyer.updatedAt.toLocaleDateString('en-US'),
          createdAtFormatted: buyer.createdAt.toLocaleDateString('en-US'),
          owner: {
            ...buyer.owner,
            email: buyer.owner.email || '',
            name: buyer.owner.name || undefined
          }
        }))}
        initialPagination={pagination}
        searchParams={resolvedSearchParams}
      />
    )
  } catch (error) {
    console.error('Error fetching buyers:', error)
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-center text-red-500">Error loading buyers. Please try again.</p>
      </div>
    )
  }
}
