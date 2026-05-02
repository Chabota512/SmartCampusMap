import { QueryClient } from "@tanstack/react-query";

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown,
): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  if (!res.ok) {
    const text = await res.text();
    let message = text;
    try {
      const json = JSON.parse(text);
      message = json.message || text;
    } catch {
      /* empty */
    }
    throw new Error(message);
  }

  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";

export const getQueryFn =
  <T>(options?: { on401?: UnauthorizedBehavior }) =>
  async ({ queryKey }: { queryKey: readonly unknown[] }): Promise<T | null> => {
    const url = queryKey[0] as string;
    const params = queryKey[1] as Record<string, string> | undefined;

    let fullUrl = url;
    if (params) {
      const searchParams = new URLSearchParams(params as Record<string, string>);
      fullUrl = `${url}?${searchParams.toString()}`;
    }

    const res = await fetch(fullUrl, { credentials: "include" });

    if (res.status === 401) {
      if (options?.on401 === "returnNull") return null;
      throw new Error("Unauthorized");
    }

    if (!res.ok) {
      const text = await res.text();
      let message = text;
      try {
        const json = JSON.parse(text);
        message = json.message || text;
      } catch {
        /* empty */
      }
      throw new Error(message);
    }

    return res.json() as Promise<T>;
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }) as any,
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
