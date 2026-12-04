import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

// Routes that require authentication
const isProtectedRoute = createRouteMatcher([
  '/feed(.*)',
  '/discover(.*)',
  '/impact(.*)',
  '/issues(.*)',
  '/onboarding(.*)',
  '/profile(.*)',
  '/saved(.*)',
  '/admin(.*)',
])

// Routes that should always be public
const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/about(.*)',
  '/community(.*)',
  '/api/webhooks(.*)',
])

const liveMiddleware = clerkMiddleware(async (auth, req) => {
  // Always allow public routes
  if (isPublicRoute(req)) {
    return NextResponse.next()
  }

  // Protect authenticated routes
  if (isProtectedRoute(req)) {
    try {
      const { userId } = await auth()
      if (!userId) {
        const signInUrl = new URL('/sign-in', req.url)
        return NextResponse.redirect(signInUrl)
      }
    } catch {
      const signInUrl = new URL('/sign-in', req.url)
      return NextResponse.redirect(signInUrl)
    }
  }

  return NextResponse.next()
})

const isApiRoute = createRouteMatcher(['/api(.*)', '/trpc(.*)'])

export default function middleware(...args: Parameters<typeof liveMiddleware>) {
  const [request] = args
  if (process.env.RALLYPOINT_MOCK_MODE !== 'true') return liveMiddleware(...args)

  if (isApiRoute(request) || !['GET', 'HEAD'].includes(request.method)) {
    return new NextResponse(null, { status: 404 })
  }

  if (request.nextUrl.pathname === '/demo') return NextResponse.next()
  return NextResponse.redirect(new URL('/demo', request.url), 307)
}

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
