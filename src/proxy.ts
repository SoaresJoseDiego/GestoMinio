import { createServerClient } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { RESIDENT_COOKIE } from "@/lib/auth/resident-cookie";

/** Manda à entrada, guardando a página pedida. */
function redirectToEntry(request: NextRequest, entryPath: "/" | "/login") {
  const { pathname, search } = request.nextUrl;
  const entryUrl = new URL(entryPath, request.url);
  entryUrl.searchParams.set("next", `${pathname}${search}`);
  return NextResponse.redirect(entryUrl);
}

/**
 * Renova a sessão do funcionário e manda cedo à entrada quem não tem sessão.
 * É só conveniência: a autorização real está em `requireStaff` e `requireResident`.
 */
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/ocorrencias")) {
    const isAnonymousVisit = request.method === "GET" && !request.cookies.has(RESIDENT_COOKIE);
    return isAnonymousVisit ? redirectToEntry(request, "/") : NextResponse.next();
  }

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
  const isPageRequest =
    request.method === "GET" && request.nextUrl.pathname.startsWith("/dashboard");
  const isOffline = error !== null && isAuthRetryableFetchError(error);
  if (!isPageRequest || data?.claims || isOffline) return response;

  const redirectResponse = redirectToEntry(request, "/login");
  for (const cookie of response.cookies.getAll()) redirectResponse.cookies.set(cookie);
  return redirectResponse;
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/api/equipe/:path*", "/ocorrencias/:path*"],
};
