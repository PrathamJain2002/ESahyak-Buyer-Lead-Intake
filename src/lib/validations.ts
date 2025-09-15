import { z } from 'zod'

// Enum schemas
export const CitySchema = z.enum(['CHANDIGARH', 'MOHALI', 'ZIRAKPUR', 'PANCHKULA', 'OTHER'])
export const PropertyTypeSchema = z.enum(['APARTMENT', 'VILLA', 'PLOT', 'OFFICE', 'RETAIL'])
export const BHKSchema = z.enum(['ONE', 'TWO', 'THREE', 'FOUR', 'STUDIO'])
export const PurposeSchema = z.enum(['BUY', 'RENT'])
export const TimelineSchema = z.enum(['ZERO_TO_THREE_MONTHS', 'THREE_TO_SIX_MONTHS', 'MORE_THAN_SIX_MONTHS', 'EXPLORING'])
export const SourceSchema = z.enum(['WEBSITE', 'REFERRAL', 'WALK_IN', 'CALL', 'OTHER'])
export const StatusSchema = z.enum(['NEW', 'QUALIFIED', 'CONTACTED', 'VISITED', 'NEGOTIATION', 'CONVERTED', 'DROPPED'])

// Main buyer schema
export const BuyerSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(80, 'Full name must be less than 80 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().regex(/^\d{10,15}$/, 'Phone must be 10-15 digits'),
  city: CitySchema,
  propertyType: PropertyTypeSchema,
  bhk: BHKSchema.optional(),
  purpose: PurposeSchema,
  budgetMin: z.number().int().min(0, 'Budget must be positive').optional().nullable().transform(val => val === null ? undefined : val),
  budgetMax: z.number().int().min(0, 'Budget must be positive').optional().nullable().transform(val => val === null ? undefined : val),
  timeline: TimelineSchema,
  source: SourceSchema,
  status: StatusSchema.default('NEW'),
  notes: z.string().max(1000, 'Notes must be less than 1000 characters').optional(),
  tags: z.string().optional().default(''),
  ownerId: z.string().optional(),
  updatedAt: z.date().optional(),
}).refine((data) => {
  // BHK is required for Apartment and Villa
  if ((data.propertyType === 'APARTMENT' || data.propertyType === 'VILLA') && !data.bhk) {
    return false
  }
  return true
}, {
  message: 'BHK is required for Apartment and Villa properties',
  path: ['bhk']
}).refine((data) => {
  // Budget max must be >= budget min when both are present
  if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
    return false
  }
  return true
}, {
  message: 'Maximum budget must be greater than or equal to minimum budget',
  path: ['budgetMax']
})

// CSV import schema
export const CSVBuyerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(80, 'Full name must be less than 80 characters'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().regex(/^\d{10,15}$/, 'Phone must be 10-15 digits'),
  city: z.string().transform((val) => {
    const upperVal = val.toUpperCase().replace(/\s+/g, '_')
    if (!['CHANDIGARH', 'MOHALI', 'ZIRAKPUR', 'PANCHKULA', 'OTHER'].includes(upperVal)) {
      throw new Error(`Invalid city: ${val}`)
    }
    return upperVal as any
  }),
  propertyType: z.string().transform((val) => {
    const upperVal = val.toUpperCase()
    if (!['APARTMENT', 'VILLA', 'PLOT', 'OFFICE', 'RETAIL'].includes(upperVal)) {
      throw new Error(`Invalid property type: ${val}`)
    }
    return upperVal as any
  }),
  bhk: z.string().optional().transform((val) => {
    if (!val) return undefined
    const upperVal = val.toUpperCase()
    if (!['ONE', 'TWO', 'THREE', 'FOUR', 'STUDIO'].includes(upperVal)) {
      throw new Error(`Invalid BHK: ${val}`)
    }
    return upperVal as any
  }),
  purpose: z.string().transform((val) => {
    const upperVal = val.toUpperCase()
    if (!['BUY', 'RENT'].includes(upperVal)) {
      throw new Error(`Invalid purpose: ${val}`)
    }
    return upperVal as any
  }),
  budgetMin: z.string().optional().nullable().transform((val) => val ? parseInt(val) : undefined),
  budgetMax: z.string().optional().nullable().transform((val) => val ? parseInt(val) : undefined),
  timeline: z.string().transform((val) => {
    const upperVal = val.toUpperCase().replace(/\s+/g, '_')
    if (!['ZERO_TO_THREE_MONTHS', 'THREE_TO_SIX_MONTHS', 'MORE_THAN_SIX_MONTHS', 'EXPLORING'].includes(upperVal)) {
      throw new Error(`Invalid timeline: ${val}`)
    }
    return upperVal as any
  }),
  source: z.string().transform((val) => {
    const upperVal = val.toUpperCase().replace(/\s+/g, '_')
    if (!['WEBSITE', 'REFERRAL', 'WALK_IN', 'CALL', 'OTHER'].includes(upperVal)) {
      throw new Error(`Invalid source: ${val}`)
    }
    return upperVal as any
  }),
  notes: z.string().max(1000, 'Notes must be less than 1000 characters').optional(),
  tags: z.string().optional().default(''),
  status: z.string().transform((val) => {
    const upperVal = val.toUpperCase()
    if (!['NEW', 'QUALIFIED', 'CONTACTED', 'VISITED', 'NEGOTIATION', 'CONVERTED', 'DROPPED'].includes(upperVal)) {
      throw new Error(`Invalid status: ${val}`)
    }
    return upperVal as any
  }).default('NEW'),
}).refine((data) => {
  // BHK is required for Apartment and Villa
  if ((data.propertyType === 'APARTMENT' || data.propertyType === 'VILLA') && !data.bhk) {
    return false
  }
  return true
}, {
  message: 'BHK is required for Apartment and Villa properties',
  path: ['bhk']
}).refine((data) => {
  // Budget max must be >= budget min when both are present
  if (data.budgetMin && data.budgetMax && data.budgetMax < data.budgetMin) {
    return false
  }
  return true
}, {
  message: 'Maximum budget must be greater than or equal to minimum budget',
  path: ['budgetMax']
})

// Search and filter schemas
export const BuyerFiltersSchema = z.object({
  search: z.string().optional(),
  city: CitySchema.optional(),
  propertyType: PropertyTypeSchema.optional(),
  status: StatusSchema.optional(),
  timeline: TimelineSchema.optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
  sortBy: z.enum(['updatedAt', 'createdAt', 'fullName']).default('updatedAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

// Type exports
export type Buyer = z.infer<typeof BuyerSchema>
export type BuyerFilters = z.infer<typeof BuyerFiltersSchema>
export type CSVBuyer = z.infer<typeof CSVBuyerSchema>

// Display value mappings
export const CityLabels = {
  CHANDIGARH: 'Chandigarh',
  MOHALI: 'Mohali',
  ZIRAKPUR: 'Zirakpur',
  PANCHKULA: 'Panchkula',
  OTHER: 'Other',
}

export const PropertyTypeLabels = {
  APARTMENT: 'Apartment',
  VILLA: 'Villa',
  PLOT: 'Plot',
  OFFICE: 'Office',
  RETAIL: 'Retail',
}

export const BHKLabels = {
  ONE: '1 BHK',
  TWO: '2 BHK',
  THREE: '3 BHK',
  FOUR: '4 BHK',
  STUDIO: 'Studio',
}

export const PurposeLabels = {
  BUY: 'Buy',
  RENT: 'Rent',
}

export const TimelineLabels = {
  ZERO_TO_THREE_MONTHS: '0-3 months',
  THREE_TO_SIX_MONTHS: '3-6 months',
  MORE_THAN_SIX_MONTHS: '>6 months',
  EXPLORING: 'Exploring',
}

export const SourceLabels = {
  WEBSITE: 'Website',
  REFERRAL: 'Referral',
  WALK_IN: 'Walk-in',
  CALL: 'Call',
  OTHER: 'Other',
}

export const StatusLabels = {
  NEW: 'New',
  QUALIFIED: 'Qualified',
  CONTACTED: 'Contacted',
  VISITED: 'Visited',
  NEGOTIATION: 'Negotiation',
  CONVERTED: 'Converted',
  DROPPED: 'Dropped',
}
