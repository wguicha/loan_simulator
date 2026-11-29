import { NextResponse, type NextRequest } from 'next/server';
import { marketFromAcceptLanguage } from '@/lib/markets';

/** Solo en la raíz: lleva a cada visitante a su mercado según el idioma del navegador. */
export function middleware(request: NextRequest) {
    const market = marketFromAcceptLanguage(request.headers.get('accept-language'));
    if (!market) return NextResponse.next();
    const response = NextResponse.redirect(new URL(`/${market}`, request.url), 307);
    response.headers.set('Vary', 'Accept-Language');
    return response;
}

export const config = { matcher: '/' };
