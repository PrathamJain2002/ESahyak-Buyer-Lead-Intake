import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { csvToJSON } from '@/lib/csv'
import { getRateLimitIdentifier, rateLimit } from '@/lib/rate-limit'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Rate limiting
    const identifier = getRateLimitIdentifier(req)
    if (!rateLimit(identifier, 3, 300000)) { // 3 requests per 5 minutes
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    const formData = await req.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    if (file.size > 1024 * 1024) { // 1MB limit
      return NextResponse.json({ error: 'File too large' }, { status: 400 })
    }

    const csvText = await file.text()
    const { data, errors } = csvToJSON(csvText)

    if (data.length > 200) {
      return NextResponse.json({ 
        error: 'Too many rows. Maximum 200 rows allowed.' 
      }, { status: 400 })
    }

    if (errors.length > 0) {
      return NextResponse.json({ 
        errors,
        message: 'Validation errors found'
      }, { status: 400 })
    }

    // Insert valid rows in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const createdBuyers = []
      
      for (const buyerData of data) {
        const buyer = await tx.buyer.create({
          data: {
            ...buyerData,
            ownerId: session.user.id,
          },
          include: {
            owner: {
              select: { id: true, name: true, email: true }
            }
          }
        })
        
        // Create history entry
        await tx.buyerHistory.create({
          data: {
            buyerId: buyer.id,
            changedBy: session.user.id,
            diff: { action: 'imported', fields: Object.keys(buyerData) }
          }
        })
        
        createdBuyers.push(buyer)
      }
      
      return createdBuyers
    })

    return NextResponse.json({
      success: true,
      imported: result.length,
      buyers: result
    })
  } catch (error) {
    console.error('Error importing buyers:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
