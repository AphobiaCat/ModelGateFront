export interface ApiResponse<T> {
  code: number
  data?: T
  error?: string
}

export interface CreateUserRequest {
  username: string
  password: string
}

export interface CreateUserResponse {
  user_id: number
  username: string
}

export interface UserLoginResponse {
  token: string
  user_id: number
  username: string
}

export interface CreateApiRequest {
  name?: string
}

export interface CreateApiResponse {
  key_id: number
  name: string
  api_key: string
}

export interface CancelApiRequest {
  key_id: number
}

export interface CancelApiResponse {
  key_id: number
}

export interface ApiKeyItem {
  key_id: number
  name: string
  model: string
  api_key: string
  status: number
}

export interface ConfigApiModelRequest {
  key_id: number
  model: string
}

export interface ConfigApiModelResponse {
  key_id: number
  model: string
}

export interface GetUserInfoResponse {
  user_id: number
  username: string
  api_keys: ApiKeyItem[]
}

export const ApiKeyStatusActive = 1
export const ApiKeyStatusCancelled = 0

export interface ListModelsResponse {
  models: string[]
}
