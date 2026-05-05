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
  | 'bypass'
  | 'bypass_confirm'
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
  // Yellow path — About
  | 'yellow'
  | 'y_a_reaction' | 'y_b_reaction' | 'y_c_reaction'
  | 'yellow_q2'
  | 'y2_a_reaction' | 'y2_b_reaction' | 'y2_c_reaction'
  | 'yellow_q3'
  | 'y3_a_reaction' | 'y3_b_reaction' | 'y3_c_reaction'
  | 'yellow_final'
  | 'yellow_win'
  | 'yellow_lose'
  // Blue path — Skills (tests: problem-solving approach)
  | 'blue'
  | 'blue_q2'
  | 'blue_maze_intro'
  | 'blue_game'
  | 'blue_win'
  | 'blue_lose'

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
  points?: number
  disabled?: boolean
  sets?: Record<string, string>
}

export interface GameState {
  currentScene: SceneId
  history: Message[]
  visitedScenes: Set<SceneId>
  playerName: string | null
  answeredQuestions: Record<string, string>
  konami: number
  score: number
}
