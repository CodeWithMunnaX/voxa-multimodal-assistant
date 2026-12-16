// Shapes returned by the Voxa API (see Backend-/app/views)

export type Role = "user" | "assistant" | "system"

export interface ApiMessage {
  id?: string
  chat_id?: string
  role: Role | string
  content: string
  created_at?: string
}

export interface ApiChat {
  id: string
  title?: string | null
  created_at: string
  messages?: ApiMessage[]
}

export interface ApiDocument {
  id: string
  filename: string
  file_size?: number | null
  file_type?: string | null
  chat_id?: string | null
  cloudinary_url?: string | null
  cloudinary_public_id?: string | null
  created_at: string
}

export interface ApiNote {
  id: string
  title: string
  content: string
  created_at: string
}

export interface UsageDay {
  name: string
  queries: number
  storage: number
}

/** Older endpoints wrap lists in { data }; newer ones are unwrapped by api.ts */
export function asList<T>(res: T[] | { data?: T[] } | null | undefined): T[] {
  if (Array.isArray(res)) return res
  return res?.data ?? []
}
