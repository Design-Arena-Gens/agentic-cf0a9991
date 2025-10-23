import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface GameScore {
  id?: string
  player_name: string
  opponent_name: string
  winner: 'player' | 'opponent' | 'draw'
  moves: number
  duration_seconds?: number
  created_at?: string
}
