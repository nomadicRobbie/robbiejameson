import type { Message, Choice, SceneId } from "@/types/game";
import { useProfile, type TraitLevel, type VerdictType } from "./useProfile";

let _msgId = 0;
function mkId() {
  return `m_${++_msgId}`;
}

function msg(role: Message["role"], text: string, animated = true): Message {
  return { id: mkId(), role, text, timestamp: Date.now(), animated };
}

export type RedScene = Extract<
  SceneId,
  "red" | "red_q2" | "red_game_intro" | "red_game" | "red_win" | "red_lose"
>;

// ── Verdict matrix: claimed × demonstrated ─────────────────────────────────
// 9 combinations, each with a distinct read on the user

const verdictMessages: Record<VerdictType, Record<TraitLevel, Message[]>> = {
  backed_up: {
    high: [
      msg("robbie", "you said you were confident."),
      msg("robbie", "the clock agreed."),
      msg("robbie", "that's not puffery. that's just accurate self-knowledge."),
    ],
    medium: [
      msg("robbie", "you said it depends."),
      msg("robbie", "turns out, it doesn't."),
      msg("robbie", "you're more consistent than you think."),
    ],
    low: [
      msg("robbie", "you said you weren't confident."),
      msg("robbie", "and you were right."),
      msg("robbie", "at least you know yourself. that's not nothing."),
    ],
  },
  overconfident: {
    high: [
      msg("robbie", "you called it confidence."),
      msg("robbie", "the numbers called it something else."),
      msg("robbie", "there's a gap between what we believe and what we can do."),
      msg("robbie", "closing it is the work."),
    ],
    medium: [
      msg("robbie", "you said it depends."),
      msg("robbie", "today, it depended on the wrong side."),
      msg("robbie", "still — you showed up."),
    ],
    low: [
      msg("robbie", "you had doubts."),
      msg("robbie", "turns out, reasonable ones."),
      msg("robbie", "that kind of honesty is useful."),
    ],
  },
  underestimated: {
    high: [
      msg("robbie", "you said confident."),
      msg("robbie", "you were faster than that implies."),
      msg("robbie", "interesting."),
    ],
    medium: [
      msg("robbie", "you said it depends."),
      msg("robbie", "today it didn't."),
      msg("robbie", "you undersold yourself."),
    ],
    low: [
      msg("robbie", "you said you weren't confident."),
      msg("robbie", "your reactions didn't get that note."),
      msg("robbie", "maybe reconsider what you're capable of."),
    ],
  },
};

export function useRed() {
  const { get, compareTraits } = useProfile();

  const scenes: Record<RedScene, () => { messages: Message[]; nextChoices: Choice[] }> = {

    // ── Q1: self-assessment — sets confidence_claim ──────────────────────────
    red: () => ({
      messages: [
        msg("robbie", "confidence "),
        msg("narrator", "a simple question."),
        msg("narrator", "are you a confident person?"),
      ],
      nextChoices: [
        { id: "rc_yes",     label: "yes.",     action: "red_q2", sets: { confidence_claim: "high"   } },
        { id: "rc_no",      label: "no.",      action: "red_q2", sets: { confidence_claim: "low"    } },
        { id: "rc_depends", label: "depends.", action: "red_q2", sets: { confidence_claim: "medium" } },
      ],
    }),

    // ── Q2: reaction self-assessment — sets red_difficulty ───────────────────
    red_q2: () => {
      const claim = get("confidence_claim");

      const intro: Message[] =
        claim === "high"   ? [msg("robbie", "confident."), msg("robbie", "let's test that.")] :
        claim === "low"    ? [msg("robbie", "not confident."), msg("robbie", "its just a game, dont overthink it.")] :
                             [msg("robbie", "depends."), msg("robbie", "fair enough. let's find out.")];

      return {
        messages: [
          ...intro,
          msg("narrator", "are you confident your reactions are quick?"),
        ],
        nextChoices: [
          { id: "rq2_yes",   label: "yes.",   action: "red_game_intro", sets: { red_difficulty: "hard"   } },
          { id: "rq2_no",    label: "no.",    action: "red_game_intro", sets: { red_difficulty: "easy"   } },
          { id: "rq2_maybe", label: "maybe.", action: "red_game_intro", sets: { red_difficulty: "medium" } },
        ],
      };
    },

    // ── Game intro — primes the player ───────────────────────────────────────
    red_game_intro: () => {
      const difficulty = get("red_difficulty") ?? "medium";

      const setup =
        difficulty === "hard"   ? msg("robbie", "you backed yourself. lets see...") :
        difficulty === "easy"   ? msg("robbie", "well no pressure then...") :
                                  msg("robbie", "let's see what maybe looks like...");

      return {
        messages: [
          setup,
          msg("narrator", "it's simple."),
          msg("narrator", "a button will light up."),
          msg("narrator", "press it as fast as you can."),
          msg("narrator", "use the keys or the mouse, whatever you like."),
          msg("narrator", "ready?"),
        ],
        nextChoices: [
          { id: "rgi_go", label: "go", action: "red_game" },
        ],
      };
    },

    // ── Reaction game — rendered by ReactionGame.vue in GameView ────────────
    // GameView detects currentScene === 'red_game' and mounts the component.
    // On complete, GameView calls completeGame('red_win', { confidence_demonstrated: level }).
    red_game: () => ({ messages: [], nextChoices: [] }),

    // ── Win — dynamic verdict based on claim vs demonstrated ─────────────────
    red_win: () => {
      const claimed      = (get("confidence_claim")       ?? "medium") as TraitLevel;
      const demonstrated = (get("confidence_demonstrated") ?? "medium") as TraitLevel;
      const verdict      = compareTraits(claimed, demonstrated);

      const ms = Number(get("confidence_demonstrated_ms") ?? "-1");
      const timeMsg = ms < 0
        ? msg("narrator", "you didn't tap in time.")
        : msg("narrator", `average reaction: ${ms}ms — ${ms < 300 ? "quick." : ms < 600 ? "average." : "slow."}`);

      return {
        messages: [
          timeMsg,
          ...verdictMessages[verdict][claimed],
          msg("narrator", "────────────────────────"),
        ],
        nextChoices: [],
      };
    },

    red_lose: () => ({
      messages: [
        msg("narrator", "the door stays shut."),
        msg("robbie", "try again."),
      ],
      nextChoices: [
        { id: "rl_retry", label: "try again.",          action: "red"  },
        { id: "rl_back",  label: "try a different door.", action: "intro" },
      ],
    }),
  };

  return { scenes };
}
