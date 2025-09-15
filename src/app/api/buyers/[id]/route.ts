import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { BuyerSchema } from '@/lib/validations'
import { getRateLimitIdentifier, rateLimit } from '@/lib/rate-limit'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const buyer = await prisma.buyer.findUnique({
      where: { id: params.id },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        },
        history: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { changedAt: 'desc' },
          take: 5
        }
      }
    })

    if (!buyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 })
    }

    return NextResponse.json(buyer)
  } catch (error) {
    console.error('Error fetching buyer:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const identifier = getRateLimitIdentifier(req)
    if (!rateLimit(identifier, 10, 60000)) { // 10 requests per minute
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    const body = await req.json()
    const { updatedAt: requestUpdatedAt, ...updateData } = body

    // Check if buyer exists and user owns it
    const existingBuyer = await prisma.buyer.findUnique({
      where: { id: params.id }
    })

    if (!existingBuyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 })
    }

    if (existingBuyer.ownerId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Prepare data for validation (exclude database-specific fields)
    const { id, createdAt, updatedAt: existingUpdatedAt, owner, history, ...buyerData } = existingBuyer

    // Check for concurrency conflicts
    if (requestUpdatedAt && new Date(requestUpdatedAt).getTime() !== existingUpdatedAt.getTime()) {
      return NextResponse.json({ 
        error: 'Record has been modified by another user. Please refresh and try again.' 
      }, { status: 409 })
    }
    const validatedData = BuyerSchema.parse({
      ...buyerData,
      ...updateData,
      ownerId: existingBuyer.ownerId, // Don't allow changing owner
    })

    // Calculate diff for history
    const diff: any = {}
    Object.keys(updateData).forEach(key => {
      if (existingBuyer[key as keyof typeof existingBuyer] !== updateData[key]) {
        diff[key] = {
          from: existingBuyer[key as keyof typeof existingBuyer],
          to: updateData[key]
        }
      }
    })

    const updatedBuyer = await prisma.buyer.update({
      where: { id: params.id },
      data: validatedData,
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    })

    // Create history entry if there are changes
    if (Object.keys(diff).length > 0) {
      await prisma.buyerHistory.create({
        data: {
          buyerId: params.id,
          changedBy: session.user.id,
          diff
        }
      })
    }

    return NextResponse.json(updatedBuyer)
  } catch (error) {
    console.error('Error updating buyer:', error)
    if (error instanceof Error) {
      console.error('Error details:', error.message)
      if (error.message.includes('validation') || error.message.includes('Invalid')) {
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if buyer exists and user owns it
    const existingBuyer = await prisma.buyer.findUnique({
      where: { id: params.id }
    })

    if (!existingBuyer) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 })
    }

    if (existingBuyer.ownerId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.buyer.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting buyer:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
