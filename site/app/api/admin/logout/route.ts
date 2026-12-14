import { NextResponse } from "next/server";
import { COOKIE_ADMIN } from "@/lib/admin";

export async function POST(req: Request) {
  const r = NextResponse.redirect(new URL("/admin/entrar", req.url), 303);
  r.cookies.delete(COOKIE_ADMIN);
  return r;
}
