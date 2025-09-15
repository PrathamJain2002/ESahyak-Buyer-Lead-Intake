import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { jsonToCSV } from '@/lib/csv'
import { BuyerFiltersSchema } from '@/lib/validations'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const filters = BuyerFiltersSchema.parse({
      search: searchParams.get('search') || undefined,
      city: searchParams.get('city') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      status: searchParams.get('status') || undefined,
      timeline: searchParams.get('timeline') || undefined,
      sortBy: searchParams.get('sortBy') || 'updatedAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
    })

    const where: any = {
      ownerId: session.user.id // Only export buyers owned by current user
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
            { fullName: { contains: filters.search, mode: 'insensitive' } },
            { email: { contains: filters.search, mode: 'insensitive' } },
            { phone: { contains: filters.search } },
          ]
        }
      ]
    }

    const buyers = await prisma.buyer.findMany({
      where,
      orderBy: {
        [filters.sortBy]: filters.sortOrder
      },
      select: {
        fullName: true,
        email: true,
        phone: true,
        city: true,
        propertyType: true,
        bhk: true,
        purpose: true,
        budgetMin: true,
        budgetMax: true,
        timeline: true,
        source: true,
        notes: true,
        tags: true,
        status: true,
      }
    })

    const csv = jsonToCSV(buyers)
    
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="buyers-${new Date().toISOString().split('T')[0]}.csv"`
      }
    })
  } catch (error) {
    console.error('Error exporting buyers:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
