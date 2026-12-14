import { NextResponse } from "next/server";
import { COOKIE_ADMIN, senhaConfere, tokenAdmin } from "@/lib/admin";

export async function POST(req: Request) {
  const form = await req.formData();
  const senha = String(form.get("senha") ?? "");
  const destino = new URL("/admin", req.url);
  if (!senhaConfere(senha)) return NextResponse.redirect(new URL("/admin/entrar?erro=1", req.url), 303);
  const r = NextResponse.redirect(destino, 303);
  r.cookies.set(COOKIE_ADMIN, tokenAdmin(), { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 12 });
  return r;
}
