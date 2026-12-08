import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Primeira barreira BARATA (edge: sem BD): sem cookie de sessão → /login. NÃO é controlo de acesso suficiente:
 * cada página, acção e rota volta a validar a sessão no servidor (lib/server/context.ts).
 */
export function middleware(req: NextRequest) {
  const has = req.cookies.has("__Host-asvath_session") || req.cookies.has("asvath_session");
  if (has) return NextResponse.next();
  if (req.method !== "GET") return new NextResponse(null, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/health|api/csp-report|login).*)"],
};
