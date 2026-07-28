declare interface Fetcher { fetch(request: Request): Promise<Response> }
declare interface D1Result<T = unknown> { results?: T[]; success?: boolean; meta?: unknown }
declare interface D1PreparedStatement { bind(...values: unknown[]): D1PreparedStatement; all<T = Record<string, unknown>>(): Promise<D1Result<T>>; first<T = Record<string, unknown>>(): Promise<T | null>; run<T = Record<string, unknown>>(): Promise<D1Result<T>> }
declare interface D1Database { prepare(query: string): D1PreparedStatement; batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]> }
declare module "cloudflare:workers" { export const env: { DB?: D1Database; [key: string]: unknown } }
