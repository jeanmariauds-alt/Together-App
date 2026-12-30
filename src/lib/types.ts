export type Slot = 1 | 2
export type Json = any // eslint-disable-line -- contenido jsonb validado en el servidor

export interface Room { id: string; code: string; name: string; active_session: string | null; timer: Timer | null; music: Music | null; seen?: Record<string, string[]> }
export interface Timer { endsAt: number; total: number; label: string }
export interface Music { url: string }
export interface Member { room_id: string; slot: Slot; user_id: string | null; name: string; tz: string; favorites: string[]; points: number; last_seen: string | null; place: Place | null; avatar?: Record<string, string> }
export interface Place { lat: number; lng: number; at: number }
export interface Session {
  id: string; room_id: string; parent_id: string | null; replaces?: string | null; kind: string; title: string; config: Json; state: Json
  marks: Record<string, Slot[]>; version: number; status: 'active' | 'done'; summary: string | null; created_by: Slot; created_at: string
}
export interface Message { id: number; slot: Slot; body: string; created_at: string }
export type ItemKind = 'dream' | 'date' | 'memory' | 'letter' | 'capsule' | 'question' | 'plan' | 'story'
export interface Item { id: string; kind: ItemKind; slot: Slot; body: Json; unlock_at: string | null; created_at: string }
export interface Sealed { id: string; kind: 'letter' | 'capsule'; slot: Slot; title: string | null; unlock_at: string; created_at: string }
export const other = (s: Slot): Slot => (s === 1 ? 2 : 1)
