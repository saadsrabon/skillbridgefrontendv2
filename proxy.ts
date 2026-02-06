import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
 import {authClient} from './lib/auth-client';
// This function can be marked `async` if using `await` inside
export async function proxy(request: NextRequest) {
 const result= await authClient.getSession()
 console.log(result)
}
 
// Alternatively, you can use a default export:
// export default function proxy(request: NextRequest) { ... }
 
export const config = {
  matcher: '/dashboard/:path*',
}