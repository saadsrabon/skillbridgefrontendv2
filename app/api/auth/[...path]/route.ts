import { NextRequest, NextResponse } from "next/server";

const BACKEND_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

async function proxy(req: NextRequest, pathParts: string[]) {
  const path = pathParts.join("/");
  const url = `${BACKEND_BASE}/api/auth/${path}${req.nextUrl.search}`;

  // Forward most headers, including cookies, so backend session works.
  const headers = new Headers(req.headers);
  headers.delete("host");
  headers.delete("content-length");

  const hasBody = !["GET", "HEAD"].includes(req.method);
  const body = hasBody ? await req.arrayBuffer() : undefined;

  const upstream = await fetch(url, {
    method: req.method,
    headers,
    body,
    redirect: "manual",
  });

  // Copy headers back, preserving Set-Cookie so cookies land on localhost:3000
  const resHeaders = new Headers();
  upstream.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    resHeaders.set(key, value);
  });

  const setCookies =
    // Node/Undici provides getSetCookie() in some runtimes
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (upstream.headers as any).getSetCookie?.() ??
    (upstream.headers.get("set-cookie")
      ? [upstream.headers.get("set-cookie")]
      : []);

  for (const cookie of setCookies) {
    if (cookie) resHeaders.append("set-cookie", cookie);
  }

  const buf = await upstream.arrayBuffer();
  return new NextResponse(buf, { status: upstream.status, headers: resHeaders });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxy(req, path);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxy(req, path);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxy(req, path);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxy(req, path);
}

