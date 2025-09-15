"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Mail, CheckCircle, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function VerifyRequestPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [countdown, setCountdown] = useState(60)

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/buyers")
    }
  }, [status, router])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
            <CheckCircle className="h-6 w-6 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Check your email
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          We've sent you a magic link to sign in to your account
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="text-center">
            <Mail className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              Magic link sent!
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Please check your email and click the link to sign in.
            </p>
          </div>

          <div className="mt-6">
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Mail className="h-5 w-5 text-blue-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800">
                    Development Mode
                  </h3>
                  <div className="mt-2 text-sm text-blue-700">
                    <p className="mb-2">
                      Since this is a development environment, the magic link has been logged to the console instead of being sent via email.
                    </p>
                    <p className="font-medium">
                      Check your terminal/console for the magic link URL and click it to sign in.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <Link href="/auth/signin">
              <Button
                variant="outline"
                className="w-full flex items-center justify-center space-x-2"
                disabled={countdown > 0}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>
                  {countdown > 0 
                    ? `Try again in ${countdown}s` 
                    : "Try again with different email"
                  }
                </span>
              </Button>
            </Link>
          </div>

          <div className="mt-4">
            <Link href="/">
              <Button
                variant="ghost"
                className="w-full"
              >
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
