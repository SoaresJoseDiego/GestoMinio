import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Renova a sessão do funcionário e manda cedo ao login quem não tem uma.
 * É só conveniência: a autorização real está em `requireStaff`.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });
  const { data, error } = await supabase.auth.getClaims();

  // Só navegações são redirecionadas: ações e leituras respondem por conta própria.
  const { pathname, search } = request.nextUrl;
  const isPageRequest = request.method === "GET" && pathname.startsWith("/dashboard");
  const isOffline = error !== null && isAuthRetryableFetchError(error);
  if (!isPageRequest || data?.claims || isOffline) return response;

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${search}`);
  const redirectResponse = NextResponse.redirect(loginUrl);
  for (const cookie of response.cookies.getAll()) redirectResponse.cookies.set(cookie);
  return redirectResponse;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/api/equipe/:path*"],
};
