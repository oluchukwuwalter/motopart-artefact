import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const token = request.cookies.get('accessToken')?.value;

  // 1. IGNORE API ROUTES
  if (path.startsWith('/api')) return NextResponse.next();

  const isVendorRoute = path.startsWith('/vendor');
  const isAdminRoute = path.startsWith('/admin');
  const isAuthRoute = path === '/signin' || path === '/signup';

  // 2. AUTH PROTECTION
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 3. PROTECTED ROUTES
  if (isVendorRoute || isAdminRoute) {
    if (!token) return NextResponse.redirect(new URL('/signin', request.url));

    try {
      // Decode JWT Payload
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = JSON.parse(decodeURIComponent(atob(base64)));
      const userRole = jsonPayload.role;

// --- LOGIC FIX: Admin Route Access ---
if (isAdminRoute) {
  // SUPERADMIN: Access to everything
  if (userRole === 'SUPERADMIN') return NextResponse.next();

  // MARKETADMIN: Strict Access Control
  if (userRole === 'MARKETADMIN') {
    // 1. Allow the dashboard landing page specifically
    const isDashboard = path === '/admin';

    // 2. Allow specific sub-directories (using startsWith)
    const isAllowedSection = 
      path.startsWith('/admin/managemarket') || 
      path.startsWith('/admin/setting');

    // 3. Combine checks
    if (isDashboard || isAllowedSection) {
      return NextResponse.next();
    }
  }

  // Block everything else for admins
  return NextResponse.redirect(new URL('/', request.url));
}

      // --- Vendor Route Access ---
      if (isVendorRoute) {
        if (userRole === 'VENDOR') return NextResponse.next();
        return NextResponse.redirect(new URL('/', request.url));
      }

    } catch (error) {
      const response = NextResponse.redirect(new URL('/signin', request.url));
      response.cookies.delete('accessToken');
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/vendor/:path*', '/signin', '/signup'],
};