import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Create a sample user
  const user = await prisma.user.upsert({
    where: { email: 'demo@esahayak.com' },
    update: {},
    create: {
      email: 'demo@esahayak.com',
      name: 'Demo User',
      emailVerified: new Date(),
    },
  })

  // Create sample buyers
  const buyers = [
    {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '9876543210',
      city: 'CHANDIGARH' as const,
      propertyType: 'APARTMENT' as const,
      bhk: 'TWO' as const,
      purpose: 'BUY' as const,
      budgetMin: 500000,
      budgetMax: 1000000,
      timeline: 'ZERO_TO_THREE_MONTHS' as const,
      source: 'WEBSITE' as const,
      status: 'NEW' as const,
      notes: 'Looking for a 2BHK apartment in Chandigarh',
      tags: 'apartment, chandigarh, urgent',
      ownerId: user.id,
    },
    {
      fullName: 'Jane Smith',
      email: 'jane@example.com',
      phone: '9876543211',
      city: 'MOHALI' as const,
      propertyType: 'VILLA' as const,
      bhk: 'THREE' as const,
      purpose: 'RENT' as const,
      budgetMin: 30000,
      budgetMax: 50000,
      timeline: 'THREE_TO_SIX_MONTHS' as const,
      source: 'REFERRAL' as const,
      status: 'QUALIFIED' as const,
      notes: 'Interested in villa rental in Mohali',
      tags: 'villa, mohali, rental',
      ownerId: user.id,
    },
    {
      fullName: 'Mike Johnson',
      email: 'mike@example.com',
      phone: '9876543212',
      city: 'ZIRAKPUR' as const,
      propertyType: 'PLOT' as const,
      purpose: 'BUY' as const,
      budgetMin: 2000000,
      budgetMax: 3000000,
      timeline: 'MORE_THAN_SIX_MONTHS' as const,
      source: 'WALK_IN' as const,
      status: 'CONTACTED' as const,
      notes: 'Looking for a plot for future construction',
      tags: 'plot, zirakpur, investment',
      ownerId: user.id,
    },
    {
      fullName: 'Sarah Wilson',
      email: 'sarah@example.com',
      phone: '9876543213',
      city: 'PANCHKULA' as const,
      propertyType: 'OFFICE' as const,
      purpose: 'RENT' as const,
      budgetMin: 50000,
      budgetMax: 80000,
      timeline: 'EXPLORING' as const,
      source: 'CALL' as const,
      status: 'VISITED' as const,
      notes: 'Need office space for new business',
      tags: 'office, panchkula, commercial',
      ownerId: user.id,
    },
    {
      fullName: 'David Brown',
      email: 'david@example.com',
      phone: '9876543214',
      city: 'CHANDIGARH' as const,
      propertyType: 'RETAIL' as const,
      purpose: 'BUY' as const,
      budgetMin: 1000000,
      budgetMax: 2000000,
      timeline: 'ZERO_TO_THREE_MONTHS' as const,
      source: 'OTHER' as const,
      status: 'NEGOTIATION' as const,
      notes: 'Looking for retail space in prime location',
      tags: 'retail, chandigarh, commercial',
      ownerId: user.id,
    },
  ]

  for (const buyerData of buyers) {
    const buyer = await prisma.buyer.create({
      data: buyerData,
    })

    // Create initial history entry
    await prisma.buyerHistory.create({
      data: {
        buyerId: buyer.id,
        changedBy: user.id,
        diff: { action: 'created', fields: Object.keys(buyerData) }
      }
    })
  }

  console.log('Database seeded successfully!')
  console.log(`Created user: ${user.email}`)
  console.log(`Created ${buyers.length} sample buyers`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
