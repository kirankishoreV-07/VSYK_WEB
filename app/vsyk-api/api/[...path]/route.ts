import { portalRole } from '@/portal/lib/portalHost';
import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';
const base = process.env.VSYK_BACKEND_URL || 'https://p01--vsykbackend--mrhmnzsy2ytf.code.run';
const roots = new Set(['health','account','admin','auctions','auth','collections','memberships','payments','reports','staff']);

// Same-origin browser client for the mobile API. Only the caller's bearer
// token is forwarded. Authentication and role checks remain in Express.
async function handle(req: NextRequest, {params}: {params: {path: string[]}}) {
  const parts = params.path;
  if (parts[0] === 'auth') {
    const role = portalRole(req.headers.get('host') || '');
    const entry = role === 'member' ? 'otp' : role;
    if (parts[1] !== entry) {
      return Response.json({error:'Unknown endpoint.'}, {status:404});
    }
  }
  const origin = req.headers.get('origin');
  if ((origin && !['https://'+req.headers.get('host'),'http://'+req.headers.get('host')].includes(origin)) ||
      ['cross-site','same-site'].includes(req.headers.get('sec-fetch-site') || '')) {
    return Response.json({error:'Invalid request origin.'},{status:403});
  }
  if (!roots.has(parts[0]) || parts.some(p=>!/^[-a-zA-Z0-9_]+$/.test(p)) || parts.includes('webhook')) {
    return Response.json({error:'Unknown endpoint.'},{status:404});
  }
  const headers = new Headers({accept:'application/json'});
  const token = req.headers.get('authorization');
  if(token?.startsWith('Bearer '))headers.set('authorization',token);
  const hasBody=req.method!=='GET';
  if(hasBody && !req.headers.get('content-type')?.startsWith('application/json')){
    return Response.json({error:'JSON required.'},{status:415});
  }
  if(hasBody)headers.set('content-type','application/json');
  const target = new URL('/api/'+parts.join('/'),base);
  target.search=req.nextUrl.search;
  try {
    const upstream=await fetch(target,{
      method:req.method,headers,body:hasBody?await req.text():undefined,
      cache:'no-store',redirect:'error',signal:AbortSignal.timeout(55000),
    });
    return new Response(upstream.body,{status:upstream.status,headers:{
      'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff',
    }});
  } catch {
    return Response.json({error:'The service is temporarily unavailable. Please try again.'},{status:502});
  }
}
export {handle as GET,handle as POST,handle as DELETE};
