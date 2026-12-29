export type SceneId =
  | 'boot'
  | 'intro'
  | 'menu'
  | 'about'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'contact'
  | 'easter_egg'
  | 'end'
  | 'no'
  // Red path — Experience (tests: confidence)
  | 'red'
  | 'red_q2'
  | 'red_game_intro'
  | 'red_game'
  | 'red_win'
  | 'red_lose'
  // Green path — Builds (tests: values/character)
  | 'green'
  | 'green_a_q2' | 'green_a_q3' | 'green_a_q4' | 'green_a_q5'
  | 'green_b_q2' | 'green_b_q3' | 'green_b_q4' | 'green_b_q5'
  | 'green_c_q2' | 'green_c_q3' | 'green_c_q4' | 'green_c_q5'
  | 'green_win'
  | 'green_lose'
  // Marble maze
  | 'marble'
  | 'marble_game'
  | 'marble_win'

export interface Message {
  id: string
  role: 'system' | 'narrator' | 'robbie' | 'player'
  text: string
  timestamp: number
  animated: boolean
}

export interface Choice {
  id: string
  label: string
  action: string
  sets?: Record<string, string>
}

export interface GameState {
  currentScene: SceneId
  history: Message[]
  visitedScenes: Set<SceneId>
  playerName: string | null
  answeredQuestions: Record<string, string>
  konami: number
}
