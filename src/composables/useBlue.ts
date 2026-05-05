import type { Message, Choice, SceneId } from "@/types/game";
import { useProfile } from "./useProfile";

let _msgId = 0;
function mkId() {
  return `m_${++_msgId}`;
}

function msg(role: Message["role"], text: string, animated = true): Message {
  return { id: mkId(), role, text, timestamp: Date.now(), animated };
}

export type BlueScene = Extract<
  SceneId,
  | "blue"
  | "blue_q2"
  | "blue_maze_intro"
  | "blue_game"
  | "blue_win"
  | "blue_lose"
>;

// ── Verdict matrix: approach × maze_result ────────────────────────────────

const verdicts: Record<string, Record<string, Message[]>> = {
  push: {
    clean: [
      msg("robbie", "you said you keep pushing."),
      msg("robbie", "turns out you barely needed to."),
      msg("robbie", "efficient."),
    ],
    explorer: [
      msg("robbie", "you said you push through."),
      msg("robbie", "the maze confirms it."),
      msg("robbie", "you tried everything until one worked."),
    ],
  },
  think: {
    clean: [
      msg("robbie", "you said you think before you try."),
      msg("robbie", "the route you found suggests that's true."),
    ],
    explorer: [
      msg("robbie", "you said you think first."),
      msg("robbie", "the maze caught you a few times anyway."),
      msg("robbie", "they do that."),
    ],
  },
  pivot: {
    clean: [
      msg("robbie", "you said you look for different paths."),
      msg("robbie", "found the right one quickly."),
      msg("robbie", "that tracks."),
    ],
    explorer: [
      msg("robbie", "you said you look for different paths."),
      msg("robbie", "you found all of them."),
      msg("robbie", "that's one way to do it."),
    ],
  },
};

export function useBlue() {
  const { get } = useProfile();

  const scenes: Record<BlueScene, () => { messages: Message[]; nextChoices: Choice[] }> = {

    // ── Q1: approach ─────────────────────────────────────────────────────────
    blue: () => ({
      messages: [
        msg("robbie", "problem solving."),
        msg("narrator", "you hit something you can't immediately solve."),
        msg("narrator", "what do you do?"),
      ],
      nextChoices: [
        { id: "b_a", label: "keep going until something gives.", action: "blue_q2", sets: { blue_approach: "push"  } },
        { id: "b_b", label: "step back, think, then try again.", action: "blue_q2", sets: { blue_approach: "think" } },
        { id: "b_c", label: "look for a completely different path.", action: "blue_q2", sets: { blue_approach: "pivot" } },
      ],
    }),

    // ── Q2: lost ─────────────────────────────────────────────────────────────
    blue_q2: () => {
      const approach = get("blue_approach");
      const reaction =
        approach === "push"  ? [msg("robbie", "push through."), msg("robbie", "noted.")] :
        approach === "think" ? [msg("robbie", "step back."), msg("robbie", "deliberate.")] :
                               [msg("robbie", "different path."), msg("robbie", "interesting.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "when you get lost — what's your first move?"),
        ],
        nextChoices: [
          { id: "b2_a", label: "retrace my steps.", action: "blue_maze_intro", sets: { blue_lost: "retrace"  } },
          { id: "b2_b", label: "push forward anyway.", action: "blue_maze_intro", sets: { blue_lost: "forward" } },
          { id: "b2_c", label: "try all directions until one works.", action: "blue_maze_intro", sets: { blue_lost: "explore" } },
        ],
      };
    },

    // ── Maze intro ───────────────────────────────────────────────────────────
    blue_maze_intro: () => ({
      messages: [
        msg("robbie", "good."),
        msg("narrator", "let's see that in practice."),
        msg("narrator", "find the exit."),
      ],
      nextChoices: [
        { id: "bmi_go", label: "enter", action: "blue_game" },
      ],
    }),

    // ── Maze game — rendered by MazeGame.vue in GameView ─────────────────────
    blue_game: () => ({ messages: [], nextChoices: [] }),

    // ── Win — verdict based on approach × maze result ─────────────────────────
    blue_win: () => {
      const approach = (get("blue_approach") ?? "think") as string;
      const result   = (get("blue_maze_result") ?? "explorer") as string;
      const verdict  = verdicts[approach]?.[result] ?? [msg("robbie", "you made it.")];

      return {
        messages: [
          ...verdict,
          msg("narrator", "the door opens."),
        ],
        nextChoices: [],
      };
    },

    blue_lose: () => ({
      messages: [
        msg("narrator", "the door stays shut."),
        msg("robbie", "not quite."),
      ],
      nextChoices: [
        { id: "bl_retry", label: "try again.",            action: "blue"  },
        { id: "bl_back",  label: "try a different door.", action: "intro" },
      ],
    }),
  };

  return { scenes };
}
