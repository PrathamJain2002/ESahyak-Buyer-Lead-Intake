import { csvToJSON } from '../lib/csv'

describe('CSV Import Validation', () => {
  test('should parse valid CSV data correctly', () => {
    const csvData = `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
John Doe,john@example.com,9876543210,CHANDIGARH,APARTMENT,ONE,BUY,500000,1000000,ZERO_TO_THREE_MONTHS,WEBSITE,Interested in 1BHK,"apartment,interested",NEW
Jane Smith,jane@example.com,9876543211,MOHALI,VILLA,TWO,RENT,300000,500000,THREE_TO_SIX_MONTHS,REFERRAL,Looking for villa,"premium,rental",QUALIFIED`

    const result = csvToJSON(csvData)
    
    expect(result.errors).toHaveLength(0)
    expect(result.data).toHaveLength(2)
    expect(result.data[0]).toMatchObject({
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '9876543210',
      city: 'CHANDIGARH',
      propertyType: 'APARTMENT',
      bhk: 'ONE',
      purpose: 'BUY',
      budgetMin: 500000,
      budgetMax: 1000000,
      timeline: 'ZERO_TO_THREE_MONTHS',
      source: 'WEBSITE',
      notes: 'Interested in 1BHK',
      tags: ['apartment', 'interested'],
      status: 'NEW'
    })
  })

  test('should validate required fields', () => {
    const csvData = `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
,invalid-email,123,INVALID_CITY,INVALID_TYPE,,INVALID_PURPOSE,abc,def,INVALID_TIMELINE,INVALID_SOURCE,,,INVALID_STATUS`

    const result = csvToJSON(csvData)
    
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].row).toBe(2)
    expect(result.errors[0].message).toContain('Invalid city')
  })

  test('should validate phone number format', () => {
    const csvData = `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
John Doe,john@example.com,123,CHANDIGARH,APARTMENT,ONE,BUY,500000,1000000,ZERO_TO_THREE_MONTHS,WEBSITE,Test,,NEW`

    const result = csvToJSON(csvData)
    
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].message).toContain('Phone must be 10-15 digits')
  })

  test('should validate email format', () => {
    const csvData = `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
John Doe,invalid-email,9876543210,CHANDIGARH,APARTMENT,ONE,BUY,500000,1000000,ZERO_TO_THREE_MONTHS,WEBSITE,Test,,NEW`

    const result = csvToJSON(csvData)
    
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].message).toContain('Invalid email address')
  })

  test('should validate BHK requirement for Apartment and Villa', () => {
    const csvData = `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
John Doe,john@example.com,9876543210,CHANDIGARH,APARTMENT,,BUY,500000,1000000,ZERO_TO_THREE_MONTHS,WEBSITE,Test,,NEW`

    const result = csvToJSON(csvData)
    
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].message).toContain('BHK is required for Apartment and Villa properties')
  })

  test('should validate budget constraints', () => {
    const csvData = `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status
John Doe,john@example.com,9876543210,CHANDIGARH,APARTMENT,ONE,BUY,1000000,500000,ZERO_TO_THREE_MONTHS,WEBSITE,Test,,NEW`

    const result = csvToJSON(csvData)
    
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].message).toContain('Maximum budget must be greater than or equal to minimum budget')
  })

  test('should handle empty CSV', () => {
    const result = csvToJSON('')
    
    expect(result.data).toHaveLength(0)
    expect(result.errors).toHaveLength(0)
  })

  test('should handle CSV with only headers', () => {
    const csvData = `fullName,email,phone,city,propertyType,bhk,purpose,budgetMin,budgetMax,timeline,source,notes,tags,status`
    
    const result = csvToJSON(csvData)
    
    expect(result.data).toHaveLength(0)
    expect(result.errors).toHaveLength(0)
  })
})
