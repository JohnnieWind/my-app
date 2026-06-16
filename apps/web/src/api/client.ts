export const apiClient = {
  path(pathname: string) {
    return `/api${pathname}`;
  },
  async get<T>(pathname: string): Promise<T> {
    const response = await fetch(this.path(pathname));
    if (!response.ok) throw new Error(`GET ${pathname} failed`);
    return response.json() as Promise<T>;
  },
  async post<T>(pathname: string, body: unknown): Promise<T> {
    const response = await fetch(this.path(pathname), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!response.ok) throw new Error(`POST ${pathname} failed`);
    return response.json() as Promise<T>;
  }
};
