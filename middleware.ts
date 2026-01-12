// import { NextResponse, NextRequest } from 'next/server'

// // This function can be marked `async` if using `await` inside
// export function middleware(request: NextRequest) {
//   // return NextResponse.redirect(new URL('/home', request.url))
//   return NextResponse.next()
// }
// export { default } from "next-auth/middleware"
// export const config = {
//   matcher: '/dashboard',
// }


import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export default withAuth(
  function middleware(req) {
    return NextResponse.next()
  },
  {
    // Matches the pages config in `[...nextauth]`
    pages: {
      signIn: "/signin",
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/signin (login API route)
     * - api/register (register API route)
     * - api/auth (NextAuth API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api/signin|api/register|api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
}

