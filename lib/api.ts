const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

type RequestConfig = RequestInit & {
  params?: Record<string, string | number | boolean | undefined>;
};

async function api<T>(
  path: string,
  config: RequestConfig = {}
): Promise<T> {
  const { params, ...init } = config;

  let url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  if (params) {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") search.set(k, String(v));
    });
    const qs = search.toString();
    if (qs) url += `?${qs}`;
  }

  const res = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg = data?.error ?? data?.message ?? `Request failed: ${res.status}`;
    throw new Error(msg);
  }

  return data as T;
}

export { api, API_BASE };
