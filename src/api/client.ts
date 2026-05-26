import axios, { type AxiosInstance } from 'axios'
import type { ApiResponse } from './types'

const baseURL = import.meta.env.VITE_API_BASE || '/api'

export const http: AxiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export class ApiError extends Error {
  code: number

  constructor(message: string, code = -1) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

export function unwrap<T>(res: ApiResponse<T>): T {
  if (res.code === 0 && res.data !== undefined) {
    return res.data
  }
  if (res.code === -429) {
    throw new ApiError(res.error || '请求过于频繁，请稍后再试', res.code)
  }
  throw new ApiError(res.error || '请求失败', res.code)
}

export async function get<T>(url: string, token?: string): Promise<T> {
  const headers = token ? { token } : undefined
  const { data } = await http.get<ApiResponse<T>>(url, { headers })
  return unwrap(data)
}

export async function post<T>(url: string, body: unknown, token?: string): Promise<T> {
  const headers = token ? { token } : undefined
  const { data } = await http.post<ApiResponse<T>>(url, body, { headers })
  return unwrap(data)
}
