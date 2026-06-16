type RequestMethod = "GET" | "POST";

type ApiErrorOptions = {
  method: RequestMethod;
  pathname: string;
  status: number;
  statusText: string;
  body: unknown;
};

export class ApiError extends Error {
  readonly method: RequestMethod;
  readonly pathname: string;
  readonly status: number;
  readonly statusText: string;
  readonly body: unknown;

  constructor({ method, pathname, status, statusText, body }: ApiErrorOptions) {
    super(`${method} ${pathname} failed with ${status}`);
    this.name = "ApiError";
    this.method = method;
    this.pathname = pathname;
    this.status = status;
    this.statusText = statusText;
    this.body = body;
  }
}

function normalizePath(pathname: string) {
  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

function path(pathname: string) {
  return `/api${normalizePath(pathname)}`;
}

async function parseErrorBody(response: Response) {
  const text = await response.text();
  if (!text) return undefined;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

async function request<T>(
  method: RequestMethod,
  pathname: string,
  init?: RequestInit
): Promise<T> {
  const normalizedPathname = normalizePath(pathname);
  const response = await fetch(path(normalizedPathname), init);

  if (!response.ok) {
    throw new ApiError({
      method,
      pathname: normalizedPathname,
      status: response.status,
      statusText: response.statusText,
      body: await parseErrorBody(response)
    });
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  path,
  get<T>(pathname: string): Promise<T> {
    return request<T>("GET", pathname);
  },
  post<T>(pathname: string, body: unknown): Promise<T> {
    return request<T>("POST", pathname, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
  }
};
