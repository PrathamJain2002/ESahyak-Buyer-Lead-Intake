import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { BuyerFiltersSchema, BuyerSchema } from '@/lib/validations'
import { getRateLimitIdentifier, rateLimit } from '@/lib/rate-limit'

// Extend the session type to include id
interface SessionWithId {
  user: {
    id: string
    name?: string | null
    email?: string | null
    image?: string | null
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as SessionWithId | null
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    const { searchParams } = new URL(req.url)
    const filters = BuyerFiltersSchema.parse({
      search: searchParams.get('search') || undefined,
      city: searchParams.get('city') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      status: searchParams.get('status') || undefined,
      timeline: searchParams.get('timeline') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10'),
      sortBy: searchParams.get('sortBy') || 'updatedAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
    })

    const where: any = {
      ownerId: userId // Only show buyers owned by current user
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

    return NextResponse.json({
      buyers,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total,
        pages: Math.ceil(total / filters.limit)
      }
    })
  } catch (error) {
    console.error('Error fetching buyers:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as SessionWithId | null
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userId = session.user.id

    // Rate limiting
    const identifier = getRateLimitIdentifier(req)
    if (!rateLimit(identifier, 5, 60000)) { // 5 requests per minute
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    const body = await req.json()
    
    // Validate the request data using Zod schema
    const validatedData = BuyerSchema.parse({
      ...body,
      ownerId: userId,
    })

    // Extract only the fields needed for Prisma create
    const { id, updatedAt, ...buyerData } = validatedData

    const buyer = await prisma.buyer.create({
      data: {
        fullName: buyerData.fullName,
        email: buyerData.email,
        phone: buyerData.phone,
        city: buyerData.city,
        propertyType: buyerData.propertyType,
        bhk: buyerData.bhk,
        purpose: buyerData.purpose,
        budgetMin: buyerData.budgetMin,
        budgetMax: buyerData.budgetMax,
        timeline: buyerData.timeline,
        source: buyerData.source,
        status: buyerData.status,
        notes: buyerData.notes,
        tags: (buyerData.tags || '') as any,
        ownerId: userId,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    // Create history entry
    await prisma.buyerHistory.create({
      data: {
        buyerId: buyer.id,
        changedBy: userId,
        diff: { action: 'created', fields: Object.keys(validatedData) }
      }
    })

    return NextResponse.json(buyer, { status: 201 })
  } catch (error) {
    console.error('Error creating buyer:', error)
    
    // Handle validation errors
    if (error instanceof Error) {
      if (error.message.includes('validation') || error.message.includes('Invalid')) {
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
    }
    
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
