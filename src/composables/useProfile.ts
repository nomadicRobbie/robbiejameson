import { reactive } from 'vue'

export type TraitLevel = 'high' | 'medium' | 'low'
export type DifficultyLevel = 'easy' | 'medium' | 'hard'
export type VerdictType = 'backed_up' | 'overconfident' | 'underestimated'

const traits = reactive<Record<string, string>>({})

const rank: Record<TraitLevel, number> = { low: 0, medium: 1, high: 2 }

export function useProfile() {
  function set(key: string, value: string) {
    traits[key] = value
  }

  function get(key: string): string | undefined {
    return traits[key]
  }

  function compareTraits(claimed: TraitLevel, demonstrated: TraitLevel): VerdictType {
    if (rank[demonstrated] > rank[claimed]) return 'underestimated'
    if (rank[demonstrated] < rank[claimed]) return 'overconfident'
    return 'backed_up'
  }

  return { traits, set, get, compareTraits }
}
