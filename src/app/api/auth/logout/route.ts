import { NextResponse } from 'next/server';
import { COOKIE_NAME, UI_COOKIE_NAME } from '@/lib/token';

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE_NAME);
  response.cookies.delete(UI_COOKIE_NAME);
  return response;
}
