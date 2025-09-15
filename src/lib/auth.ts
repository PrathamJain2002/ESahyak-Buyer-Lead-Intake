import { NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import EmailProvider from 'next-auth/providers/email'
import { prisma } from './db'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST || 'localhost',
        port: parseInt(process.env.EMAIL_SERVER_PORT || '587'),
        auth: {
          user: process.env.EMAIL_SERVER_USER || 'test@example.com',
          pass: process.env.EMAIL_SERVER_PASSWORD || 'password',
        },
      },
      from: process.env.EMAIL_FROM || 'noreply@esahayak.com',
      // Enable debug logging
      debug: true,
      // For development, we'll use a custom sendVerificationRequest
      sendVerificationRequest: async ({ identifier: email, url, provider }) => {
        // Add redirect parameter to the URL to ensure proper redirect after login
        const urlWithRedirect = new URL(url)
        urlWithRedirect.searchParams.set('callbackUrl', '/buyers')
        const finalUrl = urlWithRedirect.toString()
        
        // In development, just log the magic link to console
        console.log('='.repeat(60))
        console.log('🔗 MAGIC LINK GENERATED')
        console.log('='.repeat(60))
        console.log('📧 Email:', email)
        console.log('🔗 URL:', finalUrl)
        console.log('⏰ Time:', new Date().toLocaleString())
        console.log('='.repeat(60))
        console.log('📝 Copy the URL above and paste it in your browser to sign in')
        console.log('='.repeat(60))
        
        // For demo purposes, we'll create a simple HTML page
        // In a real app, you'd integrate with an email service like SendGrid, AWS SES, etc.
        return Promise.resolve()
      },
    }),
  ],
  callbacks: {
    session: ({ session, user }) => ({
      ...session,
      user: {
        ...session.user,
        id: user.id,
      },
    }),
    redirect: ({ url, baseUrl }) => {
      // If the URL is a relative URL, make it absolute
      if (url.startsWith("/")) return `${baseUrl}${url}`
      // If the URL is on the same origin, allow it
      else if (new URL(url).origin === baseUrl) return url
      // Otherwise redirect to the main page
      return `${baseUrl}/buyers`
    },
    signIn: async ({ user, account, profile, email, credentials }) => {
      // Allow all sign-ins for now
      return true
    },
  },
  pages: {
    signIn: '/auth/signin',
    verifyRequest: '/auth/verify-request',
  },
  debug: process.env.NODE_ENV === 'development',
  session: {
    strategy: 'database',
  },
}
