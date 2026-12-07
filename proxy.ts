import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { isAdminRole } from "./lib/auth/rbac";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const sessionResponse = new NextResponse();
  const authHeaders = new Headers();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://example.supabase.co";
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "dummy-anon-key";

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          sessionResponse.cookies.set(name, value, options);
        });
        Object.entries(headers).forEach(([name, value]) => authHeaders.set(name, value));
      },
    },
  });

  function withSession(response: NextResponse) {
    sessionResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
    authHeaders.forEach((value, name) => response.headers.set(name, value));
    return response;
  }

  if (!isAdminRoute) {
    // Only refresh cookies here. Server consumers still authenticate with getUser().
    await supabase.auth.getSession();
    return withSession(NextResponse.next({ request }));
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return withSession(NextResponse.redirect(loginUrl));
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .single();

  if (!isAdminRole(profile?.role)) {
    return withSession(NextResponse.redirect(new URL("/forbidden", request.url)));
  }

  return withSession(NextResponse.next({ request }));
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
