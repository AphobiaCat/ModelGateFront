import { get } from './client'
import type { ListModelsResponse } from './types'

export function listModels(keyword?: string) {
  const q = keyword?.trim()
    ? `?keyword=${encodeURIComponent(keyword.trim())}`
    : ''
  return get<ListModelsResponse>(`model/list${q}`)
}
