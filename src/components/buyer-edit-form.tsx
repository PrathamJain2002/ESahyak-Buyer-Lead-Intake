"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { BuyerSchema, type Buyer } from "@/lib/validations"
import { 
  CityLabels, 
  PropertyTypeLabels, 
  BHKLabels, 
  PurposeLabels, 
  TimelineLabels, 
  SourceLabels, 
  StatusLabels 
} from "@/lib/validations"

interface BuyerEditFormProps {
  buyerId: string
}

export function BuyerEditForm({ buyerId }: BuyerEditFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [buyer, setBuyer] = useState<Buyer | null>(null)
  const [tags, setTags] = useState<string>("")
  const [newTag, setNewTag] = useState("")

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<Buyer>({
    resolver: zodResolver(BuyerSchema),
  })

  const propertyType = watch("propertyType")

  useEffect(() => {
    const fetchBuyer = async () => {
      try {
        const response = await fetch(`/api/buyers/${buyerId}`)
        if (response.ok) {
          const data = await response.json()
          setBuyer(data)
          setTags(data.tags || "")
          
          // Set form values
          Object.keys(data).forEach(key => {
            if (key !== 'id' && key !== 'owner' && key !== 'history' && key !== 'createdAt' && key !== 'updatedAt') {
              setValue(key as keyof Buyer, data[key])
            }
          })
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
  }, [buyerId, router, setValue])

  const onSubmit = async (data: Buyer) => {
    setSubmitting(true)
    try {
      const submitData = {
        ...data,
        tags,
        budgetMin: data.budgetMin || null,
        budgetMax: data.budgetMax || null,
        updatedAt: buyer?.updatedAt, // Include for concurrency check
      }

      const response = await fetch(`/api/buyers/${buyerId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      })

      if (response.ok) {
        router.push(`/buyers/${buyerId}`)
      } else {
        const error = await response.json()
        if (response.status === 409) {
          alert("This record has been modified by another user. Please refresh and try again.")
        } else {
          alert(error.error || "Failed to update buyer")
        }
      }
    } catch (error) {
      console.error("Error updating buyer:", error)
      alert("Failed to update buyer")
    } finally {
      setSubmitting(false)
    }
  }

  const addTag = () => {
    if (newTag.trim()) {
      const currentTags = tags ? tags.split(',').map(t => t.trim()) : []
      if (!currentTags.includes(newTag.trim())) {
        const newTags = [...currentTags, newTag.trim()].join(', ')
        setTags(newTags)
        setNewTag("")
      }
    }
  }

  const removeTag = (tagToRemove: string) => {
    const currentTags = tags ? tags.split(',').map(t => t.trim()) : []
    const newTags = currentTags.filter(tag => tag !== tagToRemove).join(', ')
    setTags(newTags)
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
        <p className="mt-2 text-gray-600">The buyer you're trying to edit doesn't exist.</p>
        <Button onClick={() => router.push("/buyers")} className="mt-4">
          Back to Buyers
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <Input
              {...register("fullName")}
              placeholder="Enter full name"
              className={errors.fullName ? "border-red-500" : ""}
            />
            {errors.fullName && (
              <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone *
            </label>
            <Input
              {...register("phone")}
              placeholder="Enter phone number"
              className={errors.phone ? "border-red-500" : ""}
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <Input
              {...register("email")}
              type="email"
              placeholder="Enter email address"
              className={errors.email ? "border-red-500" : ""}
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              City *
            </label>
            <Select
              value={watch("city")}
              onValueChange={(value) => setValue("city", value as any)}
            >
              <SelectTrigger className={errors.city ? "border-red-500" : ""}>
                <SelectValue placeholder="Select city" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CityLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.city && (
              <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Property Details</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Property Type *
            </label>
            <Select
              value={watch("propertyType")}
              onValueChange={(value) => setValue("propertyType", value as any)}
            >
              <SelectTrigger className={errors.propertyType ? "border-red-500" : ""}>
                <SelectValue placeholder="Select property type" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PropertyTypeLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.propertyType && (
              <p className="mt-1 text-sm text-red-600">{errors.propertyType.message}</p>
            )}
          </div>

          {(propertyType === "APARTMENT" || propertyType === "VILLA") && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                BHK *
              </label>
              <Select
                value={watch("bhk")}
                onValueChange={(value) => setValue("bhk", value as any)}
              >
                <SelectTrigger className={errors.bhk ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select BHK" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(BHKLabels).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.bhk && (
                <p className="mt-1 text-sm text-red-600">{errors.bhk.message}</p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Purpose *
            </label>
            <Select
              value={watch("purpose")}
              onValueChange={(value) => setValue("purpose", value as any)}
            >
              <SelectTrigger className={errors.purpose ? "border-red-500" : ""}>
                <SelectValue placeholder="Select purpose" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PurposeLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.purpose && (
              <p className="mt-1 text-sm text-red-600">{errors.purpose.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Timeline *
            </label>
            <Select
              value={watch("timeline")}
              onValueChange={(value) => setValue("timeline", value as any)}
            >
              <SelectTrigger className={errors.timeline ? "border-red-500" : ""}>
                <SelectValue placeholder="Select timeline" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TimelineLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.timeline && (
              <p className="mt-1 text-sm text-red-600">{errors.timeline.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Budget & Source</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Minimum Budget (₹)
            </label>
            <Input
              {...register("budgetMin", { valueAsNumber: true })}
              type="number"
              placeholder="Enter minimum budget"
              className={errors.budgetMin ? "border-red-500" : ""}
            />
            {errors.budgetMin && (
              <p className="mt-1 text-sm text-red-600">{errors.budgetMin.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Maximum Budget (₹)
            </label>
            <Input
              {...register("budgetMax", { valueAsNumber: true })}
              type="number"
              placeholder="Enter maximum budget"
              className={errors.budgetMax ? "border-red-500" : ""}
            />
            {errors.budgetMax && (
              <p className="mt-1 text-sm text-red-600">{errors.budgetMax.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Source *
            </label>
            <Select
              value={watch("source")}
              onValueChange={(value) => setValue("source", value as any)}
            >
              <SelectTrigger className={errors.source ? "border-red-500" : ""}>
                <SelectValue placeholder="Select source" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(SourceLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.source && (
              <p className="mt-1 text-sm text-red-600">{errors.source.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <Select
              value={watch("status")}
              onValueChange={(value) => setValue("status", value as any)}
            >
              <SelectTrigger className={errors.status ? "border-red-500" : ""}>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(StatusLabels).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.status && (
              <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <Textarea
              {...register("notes")}
              placeholder="Enter any additional notes"
              rows={4}
              className={errors.notes ? "border-red-500" : ""}
            />
            {errors.notes && (
              <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags ? tags.split(',').map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {tag.trim()}
                  <button
                    type="button"
                    onClick={() => removeTag(tag.trim())}
                    className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500"
                  >
                    ×
                  </button>
                </span>
              )) : null}
            </div>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Add a tag"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addTag()
                  }
                }}
              />
              <Button type="button" onClick={addTag} variant="outline">
                Add Tag
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/buyers/${buyerId}`)}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Updating..." : "Update Buyer"}
        </Button>
      </div>
    </form>
  )
}
