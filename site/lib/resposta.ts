import { NextResponse } from "next/server";

export const ok = (dados: unknown, status = 200) => NextResponse.json(dados, { status });
export const erro = (mensagem: string, status = 400) => NextResponse.json({ erro: mensagem }, { status });

export async function corpoJson<T>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}
