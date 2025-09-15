"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useDebounce } from "@/hooks/useDebounce"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { 
  CityLabels, 
  PropertyTypeLabels, 
  BHKLabels, 
  PurposeLabels, 
  TimelineLabels, 
  SourceLabels, 
  StatusLabels 
} from "@/lib/validations"
import { Search, Download, Upload, Eye, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { ImportErrorsTable } from "./import-errors-table"

interface Buyer {
  id: string
  fullName: string
  email?: string
  phone: string
  city: string
  propertyType: string
  bhk?: string
  purpose: string
  budgetMin?: number
  budgetMax?: number
  timeline: string
  source: string
  status: string
  notes?: string
  tags: string
  owner: {
    id: string
    name?: string
    email: string
  }
  updatedAt: string
  createdAt: string
  updatedAtFormatted: string
  createdAtFormatted: string
}

interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

interface BuyersListClientProps {
  initialBuyers: Buyer[]
  initialPagination: Pagination
  searchParams: {
    search?: string
    city?: string
    propertyType?: string
    status?: string
    timeline?: string
    page?: string
    limit?: string
    sortBy?: string
    sortOrder?: string
  }
}

export function BuyersListClient({ 
  initialBuyers, 
  initialPagination, 
  searchParams 
}: BuyersListClientProps) {
  const router = useRouter()
  const urlSearchParams = useSearchParams()
  const [buyers, setBuyers] = useState<Buyer[]>(initialBuyers)
  const [pagination, setPagination] = useState<Pagination>(initialPagination)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState(searchParams.search || '')
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importErrors, setImportErrors] = useState<{ row: number, message: string }[]>([])
  const [showErrorTable, setShowErrorTable] = useState(false)

  // Update local state when initial data changes (from server-side filtering)
  useEffect(() => {
    setBuyers(initialBuyers)
    setPagination(initialPagination)
  }, [initialBuyers, initialPagination])
  
  // Debounce search input with 500ms delay
  const debouncedSearch = useDebounce(search, 500)

  const fetchBuyers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams(urlSearchParams)
      const response = await fetch(`/api/buyers?${params.toString()}`)
      const data = await response.json()
      
      if (response.ok) {
        setBuyers(data.buyers)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Error fetching buyers:', error)
    } finally {
      setLoading(false)
    }
  }

  // Update URL when debounced search changes
  useEffect(() => {
    const params = new URLSearchParams(urlSearchParams)
    if (debouncedSearch) {
      params.set('search', debouncedSearch)
    } else {
      params.delete('search')
    }
    params.set('page', '1')
    
    // Only update URL if it's different from current
    const newUrl = `/buyers?${params.toString()}`
    if (window.location.pathname + window.location.search !== newUrl) {
      router.push(newUrl)
    }
  }, [debouncedSearch, urlSearchParams, router])

  // Note: Server-side filtering handles URL parameter changes
  // Client-side fetching is only needed for search and actions

  const handleSearch = (value: string) => {
    setSearch(value)
  }

  const handleExport = async () => {
    try {
      const params = new URLSearchParams(urlSearchParams)
      const response = await fetch(`/api/buyers/export?${params.toString()}`)
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `buyers-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error('Error exporting buyers:', error)
    }
  }

  const handleImport = async () => {
    if (!importFile) return

    try {
      const formData = new FormData()
      formData.append('file', importFile)
      
      const response = await fetch('/api/buyers/import', {
        method: 'POST',
        body: formData
      })
      
      const data = await response.json()
      
      if (response.ok) {
        alert(`Successfully imported ${data.imported} buyers`)
        fetchBuyers()
        setImportFile(null)
        setImportErrors([])
        setShowErrorTable(false)
      } else {
        const errorData = await response.json()
        if (errorData.errors && Array.isArray(errorData.errors)) {
          // Show detailed error table
          setImportErrors(errorData.errors)
          setShowErrorTable(true)
        } else {
          alert(`Import failed: ${errorData.message || 'Unknown error'}`)
        }
      }
    } catch (error) {
      console.error('Error importing buyers:', error)
      alert('Import failed')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this buyer?')) return

    try {
      const response = await fetch(`/api/buyers/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        fetchBuyers()
      } else {
        alert('Failed to delete buyer')
      }
    } catch (error) {
      console.error('Error deleting buyer:', error)
      alert('Failed to delete buyer')
    }
  }

  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return 'Not specified'
    if (min && max) return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`
    if (min) return `₹${min.toLocaleString()}+`
    if (max) return `Up to ₹${max.toLocaleString()}`
    return 'Not specified'
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Screen reader announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {loading && "Loading buyers..."}
        {!loading && buyers.length > 0 && `Loaded ${buyers.length} buyers`}
        {!loading && buyers.length === 0 && "No buyers found"}
      </div>

      {/* Import Errors Table */}
      {showErrorTable && (
        <ImportErrorsTable
          errors={importErrors}
          onClose={() => {
            setShowErrorTable(false)
            setImportErrors([])
            setImportFile(null)
          }}
        />
      )}

      {/* Search and Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                id="search-buyers"
                placeholder="Search by name, email, or phone..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
                aria-label="Search buyers by name, email, or phone"
                aria-describedby="search-help"
              />
            </div>
            <p id="search-help" className="mt-1 text-xs text-gray-500">
              Search across buyer names, email addresses, and phone numbers
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleExport}
              className="flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </Button>
            
            <div className="flex items-center space-x-2">
              <Input
                type="file"
                accept=".csv"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className="hidden"
                id="import-file"
              />
              <Button
                variant="outline"
                onClick={() => document.getElementById('import-file')?.click()}
                className="flex items-center space-x-2"
              >
                <Upload className="h-4 w-4" />
                <span>Import</span>
              </Button>
              {importFile && (
                <Button onClick={handleImport} size="sm">
                  Upload
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Buyers Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200" role="table" aria-label="Buyers list">
            <thead className="bg-gray-50">
              <tr role="row">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  Phone
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  City
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  Property
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  Budget
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  Timeline
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  Updated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" role="columnheader">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {buyers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center space-y-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <Search className="h-8 w-8 text-gray-400" />
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">No buyers found</h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {searchParams.search || Object.values(searchParams).some(v => v && v !== 'all') 
                            ? "Try adjusting your search or filters to find buyers."
                            : "Get started by creating your first buyer lead."
                          }
                        </p>
                      </div>
                      {(!searchParams.search && !Object.values(searchParams).some(v => v && v !== 'all')) && (
                        <Link href="/buyers/new">
                          <Button className="mt-4">
                            Add First Buyer
                          </Button>
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                buyers.map((buyer) => (
                <tr key={buyer.id} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {buyer.fullName}
                      </div>
                      {buyer.email && (
                        <div className="text-sm text-gray-500">{buyer.email}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {buyer.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {CityLabels[buyer.city as keyof typeof CityLabels]}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>
                      {PropertyTypeLabels[buyer.propertyType as keyof typeof PropertyTypeLabels]}
                      {buyer.bhk && (
                        <div className="text-xs text-gray-500">
                          {BHKLabels[buyer.bhk as keyof typeof BHKLabels]}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatBudget(buyer.budgetMin, buyer.budgetMax)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {TimelineLabels[buyer.timeline as keyof typeof TimelineLabels]}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      buyer.status === 'CONVERTED' ? 'bg-green-100 text-green-800' :
                      buyer.status === 'DROPPED' ? 'bg-red-100 text-red-800' :
                      buyer.status === 'NEGOTIATION' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {StatusLabels[buyer.status as keyof typeof StatusLabels]}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {buyer.updatedAtFormatted}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2" role="group" aria-label={`Actions for ${buyer.fullName}`}>
                      <Link href={`/buyers/${buyer.id}`}>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          aria-label={`View details for ${buyer.fullName}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/buyers/${buyer.id}/edit`}>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          aria-label={`Edit ${buyer.fullName}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(buyer.id)}
                        className="text-red-600 hover:text-red-900"
                        aria-label={`Delete ${buyer.fullName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <Button
                variant="outline"
                disabled={pagination.page === 1}
                onClick={() => {
                  const params = new URLSearchParams(urlSearchParams)
                  params.set('page', String(pagination.page - 1))
                  router.push(`/buyers?${params.toString()}`)
                }}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={pagination.page === pagination.pages}
                onClick={() => {
                  const params = new URLSearchParams(urlSearchParams)
                  params.set('page', String(pagination.page + 1))
                  router.push(`/buyers?${params.toString()}`)
                }}
              >
                Next
              </Button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing{' '}
                  <span className="font-medium">
                    {(pagination.page - 1) * pagination.limit + 1}
                  </span>{' '}
                  to{' '}
                  <span className="font-medium">
                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                  </span>{' '}
                  of{' '}
                  <span className="font-medium">{pagination.total}</span>{' '}
                  results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page === 1}
                    onClick={() => {
                      const params = new URLSearchParams(urlSearchParams)
                      params.set('page', String(pagination.page - 1))
                      router.push(`/buyers?${params.toString()}`)
                    }}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.page === pagination.pages}
                    onClick={() => {
                      const params = new URLSearchParams(urlSearchParams)
                      params.set('page', String(pagination.page + 1))
                      router.push(`/buyers?${params.toString()}`)
                    }}
                  >
                    Next
                  </Button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
