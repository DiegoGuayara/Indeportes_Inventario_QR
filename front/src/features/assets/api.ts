import type { Asset, AssetInput } from './types'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api'
const API_ORIGIN = new URL(API_URL).origin

function assetForm(input: AssetInput, qrImage?: File) {
  const form = new FormData()
  Object.entries(input).forEach(([key, value]) => form.append(key, String(value)))
  if (qrImage) form.append('qrImage', qrImage)
  return form
}

export function assetImageUrl(path: string) {
  return `${API_ORIGIN}${path}`
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: init?.body instanceof FormData
      ? init.headers
      : { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as { message?: string }
    throw new Error(body.message ?? 'No se pudo completar la solicitud.')
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const assetApi = {
  list: () => request<Asset[]>('/assets'),
  create: (input: AssetInput, qrImage: File) => request<Asset>('/assets', { method: 'POST', body: assetForm(input, qrImage) }),
  update: (id: string, input: AssetInput, qrImage?: File) => request<Asset>(`/assets/${id}`, { method: 'PUT', body: assetForm(input, qrImage) }),
  remove: (id: string) => request<void>(`/assets/${id}`, { method: 'DELETE' }),
}
