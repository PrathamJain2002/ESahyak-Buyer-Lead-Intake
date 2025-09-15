"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { 
  CityLabels, 
  PropertyTypeLabels, 
  BHKLabels, 
  PurposeLabels, 
  TimelineLabels, 
  SourceLabels, 
  StatusLabels 
} from "@/lib/validations"
import { Edit, ArrowLeft, Trash2, Calendar, User } from "lucide-react"
import Link from "next/link"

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
  tags: string[]
  owner: {
    id: string
    name?: string
    email: string
  }
  updatedAt: string
  createdAt: string
  history: Array<{
    id: string
    changedAt: string
    diff: any
    user: {
      id: string
      name?: string
      email: string
    }
  }>
}

interface BuyerDetailProps {
  buyerId: string
}

export function BuyerDetail({ buyerId }: BuyerDetailProps) {
  const router = useRouter()
  const [buyer, setBuyer] = useState<Buyer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchBuyer = async () => {
      try {
        const response = await fetch(`/api/buyers/${buyerId}`)
        if (response.ok) {
          const data = await response.json()
          setBuyer(data)
        } else {
          router.push("/buyers")
        }
      } catch (error) {
        console.error("Error fetching buyer:", error)
        router.push("/buyers")
      } finally {
        setLoading(false)
      }
    }

    fetchBuyer()
  }, [buyerId, router])

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this buyer?")) return

    try {
      const response = await fetch(`/api/buyers/${buyerId}`, {
        method: "DELETE"
      })
      
      if (response.ok) {
        router.push("/buyers")
      } else {
        alert("Failed to delete buyer")
      }
    } catch (error) {
      console.error("Error deleting buyer:", error)
      alert("Failed to delete buyer")
    }
  }

  const formatBudget = (min?: number, max?: number) => {
    if (!min && !max) return "Not specified"
    if (min && max) return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`
    if (min) return `₹${min.toLocaleString()}+`
    if (max) return `Up to ₹${max.toLocaleString()}`
    return "Not specified"
  }

  const formatHistoryChange = (diff: any) => {
    if (diff.action) {
      return `Record ${diff.action}`
    }
    
    const changes = Object.entries(diff).map(([field, change]: [string, any]) => {
      if (typeof change === 'object' && change.from !== undefined && change.to !== undefined) {
        return `${field}: ${change.from} → ${change.to}`
      }
      return `${field}: ${change}`
    })
    
    return changes.join(", ")
  }

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!buyer) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Buyer not found</h2>
        <p className="mt-2 text-gray-600">The buyer you're looking for doesn't exist.</p>
        <Link href="/buyers">
          <Button className="mt-4">Back to Buyers</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/buyers">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{buyer.fullName}</h1>
            <p className="text-gray-600">Buyer Lead Details</p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <Link href={`/buyers/${buyer.id}/edit`}>
            <Button variant="outline" className="flex items-center space-x-2">
              <Edit className="h-4 w-4" />
              <span>Edit</span>
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={handleDelete}
            className="flex items-center space-x-2 text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </Button>
        </div>
      </div>

      {/* Basic Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Full Name</label>
            <p className="mt-1 text-sm text-gray-900">{buyer.fullName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Phone</label>
            <p className="mt-1 text-sm text-gray-900">{buyer.phone}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Email</label>
            <p className="mt-1 text-sm text-gray-900">{buyer.email || "Not provided"}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">City</label>
            <p className="mt-1 text-sm text-gray-900">
              {CityLabels[buyer.city as keyof typeof CityLabels]}
            </p>
          </div>
        </div>
      </div>

      {/* Property Details */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Property Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Property Type</label>
            <p className="mt-1 text-sm text-gray-900">
              {PropertyTypeLabels[buyer.propertyType as keyof typeof PropertyTypeLabels]}
            </p>
          </div>
          {buyer.bhk && (
            <div>
              <label className="block text-sm font-medium text-gray-500">BHK</label>
              <p className="mt-1 text-sm text-gray-900">
                {BHKLabels[buyer.bhk as keyof typeof BHKLabels]}
              </p>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-500">Purpose</label>
            <p className="mt-1 text-sm text-gray-900">
              {PurposeLabels[buyer.purpose as keyof typeof PurposeLabels]}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Timeline</label>
            <p className="mt-1 text-sm text-gray-900">
              {TimelineLabels[buyer.timeline as keyof typeof TimelineLabels]}
            </p>
          </div>
        </div>
      </div>

      {/* Budget & Source */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Budget & Source</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Budget Range</label>
            <p className="mt-1 text-sm text-gray-900">{formatBudget(buyer.budgetMin, buyer.budgetMax)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Source</label>
            <p className="mt-1 text-sm text-gray-900">
              {SourceLabels[buyer.source as keyof typeof SourceLabels]}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Status</label>
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full mt-1 ${
              buyer.status === 'CONVERTED' ? 'bg-green-100 text-green-800' :
              buyer.status === 'DROPPED' ? 'bg-red-100 text-red-800' :
              buyer.status === 'NEGOTIATION' ? 'bg-yellow-100 text-yellow-800' :
              'bg-blue-100 text-blue-800'
            }`}>
              {StatusLabels[buyer.status as keyof typeof StatusLabels]}
            </span>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      {(buyer.notes || buyer.tags.length > 0) && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h2>
          {buyer.notes && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-500">Notes</label>
              <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{buyer.notes}</p>
            </div>
          )}
          {buyer.tags.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-500">Tags</label>
              <div className="mt-1 flex flex-wrap gap-2">
                {buyer.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* History */}
      {buyer.history && buyer.history.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Changes</h2>
          <div className="space-y-4">
            {buyer.history.map((entry) => (
              <div key={entry.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-medium text-gray-900">
                      {entry.user.name || entry.user.email}
                    </p>
                    <span className="text-xs text-gray-500">•</span>
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(entry.changedAt).toLocaleString('en-US')}</span>
                    </div>
                  </div>
                  <p className="mt-1 text-sm text-gray-600">
                    {formatHistoryChange(entry.diff)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Record Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Created By</label>
            <p className="mt-1 text-sm text-gray-900">
              {buyer.owner.name || buyer.owner.email}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Created At</label>
            <p className="mt-1 text-sm text-gray-900">
              {new Date(buyer.createdAt).toLocaleString('en-US')}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Last Updated</label>
            <p className="mt-1 text-sm text-gray-900">
              {new Date(buyer.updatedAt).toLocaleString('en-US')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
