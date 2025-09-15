"use client"

import { Button } from "@/components/ui/button"
import { X, AlertCircle } from "lucide-react"

interface ImportError {
  row: number
  message: string
}

interface ImportErrorsTableProps {
  errors: ImportError[]
  onClose: () => void
}

export function ImportErrorsTable({ errors, onClose }: ImportErrorsTableProps) {
  if (errors.length === 0) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <h2 className="text-lg font-semibold text-gray-900">
              Import Validation Errors
            </h2>
            <span className="bg-red-100 text-red-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
              {errors.length} error{errors.length !== 1 ? 's' : ''}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-6 overflow-auto max-h-[60vh]">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-red-800">
              Please fix the following errors in your CSV file and try importing again. 
              Only valid rows will be imported.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Row #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Error Message
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {errors.map((error, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {error.row}
                    </td>
                    <td className="px-6 py-4 text-sm text-red-600">
                      {error.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={onClose}
          >
            Close
          </Button>
          <Button
            onClick={() => {
              // Create a sample CSV template for download
              const headers = [
                'fullName', 'email', 'phone', 'city', 'propertyType', 'bhk', 
                'purpose', 'budgetMin', 'budgetMax', 'timeline', 'source', 
                'notes', 'tags', 'status'
              ]
              const sampleData = [
                'John Doe', 'john@example.com', '9876543210', 'CHANDIGARH', 
                'APARTMENT', 'TWO', 'BUY', '5000000', '8000000', 
                'THREE_TO_SIX_MONTHS', 'WEBSITE', 'Interested in 2BHK', 
                'premium, urgent', 'NEW'
              ]
              
              const csvContent = [
                headers.join(','),
                sampleData.join(',')
              ].join('\n')
              
              const blob = new Blob([csvContent], { type: 'text/csv' })
              const url = window.URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'buyers-template.csv'
              document.body.appendChild(a)
              a.click()
              window.URL.revokeObjectURL(url)
              document.body.removeChild(a)
            }}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Download Template
          </Button>
        </div>
      </div>
    </div>
  )
}
