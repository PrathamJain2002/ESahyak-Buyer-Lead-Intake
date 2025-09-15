import { CSVBuyerSchema } from './validations'

export function parseCSV(csvText: string): string[][] {
  const lines = csvText.split('\n').filter(line => line.trim())
  const result: string[][] = []
  
  for (const line of lines) {
    const row: string[] = []
    let current = ''
    let inQuotes = false
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i]
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          // Handle escaped quotes
          current += '"'
          i++ // Skip the next quote
        } else {
          inQuotes = !inQuotes
        }
      } else if (char === ',' && !inQuotes) {
        row.push(current.trim())
        current = ''
      } else {
        current += char
      }
    }
    
    row.push(current.trim())
    result.push(row)
  }
  
  return result
}

export function csvToJSON(csvText: string): { data: any[], errors: { row: number, message: string }[] } {
  const rows = parseCSV(csvText)
  
  if (rows.length === 0) {
    return { data: [], errors: [] }
  }
  
  const headers = rows[0].map(h => h.replace(/\s+/g, ''))
  
  const data: any[] = []
  const errors: { row: number, message: string }[] = []
  
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i]
    
    if (row.length !== headers.length) {
      errors.push({
        row: i + 1,
        message: `Expected ${headers.length} columns, got ${row.length}`
      })
      continue
    }
    
    const obj: any = {}
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j] || ''
    }
    
    try {
      const validated = CSVBuyerSchema.parse(obj)
      data.push(validated)
    } catch (error: any) {
      errors.push({
        row: i + 1,
        message: error.message || 'Validation error'
      })
    }
  }
  
  return { data, errors }
}

export function jsonToCSV(data: any[]): string {
  if (data.length === 0) return ''
  
  const headers = [
    'fullName', 'email', 'phone', 'city', 'propertyType', 'bhk', 'purpose',
    'budgetMin', 'budgetMax', 'timeline', 'source', 'notes', 'tags', 'status'
  ]
  
  const csvRows = [headers.join(',')]
  
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header]
      if (value === null || value === undefined) return ''
      if (Array.isArray(value)) return `"${value.join(',')}"`
      if (typeof value === 'string' && value.includes(',')) return `"${value}"`
      return value
    })
    csvRows.push(values.join(','))
  }
  
  return csvRows.join('\n')
}
