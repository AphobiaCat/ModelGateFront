import { get, post } from './client'
import type {
  CancelApiRequest,
  CancelApiResponse,
  ConfigApiModelRequest,
  ConfigApiModelResponse,
  CreateApiRequest,
  CreateApiResponse,
  CreateUserRequest,
  CreateUserResponse,
  GetUserInfoResponse,
  UserLoginResponse,
} from './types'

export function createUser(body: CreateUserRequest) {
  return post<CreateUserResponse>('user/create', body)
}

export function login(username: string, password: string) {
  const q = `?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
  return get<UserLoginResponse>(`user/login${q}`)
}

export function getUserInfo(token: string) {
  return get<GetUserInfoResponse>('user/info', token)
}

export function createApiKey(body: CreateApiRequest, token: string) {
  return post<CreateApiResponse>('user/api/create', body, token)
}

export function cancelApiKey(body: CancelApiRequest, token: string) {
  return post<CancelApiResponse>('user/api/cancel', body, token)
}

export function configApiModel(body: ConfigApiModelRequest, token: string) {
  return post<ConfigApiModelResponse>('user/api/config/model', body, token)
}
