import type { Message, Choice, SceneId } from "@/types/game";
import { useProfile } from "./useProfile";

let _msgId = 0;
function mkId() {
  return `m_${++_msgId}`;
}

function msg(role: Message["role"], text: string, animated = true): Message {
  return { id: mkId(), role, text, timestamp: Date.now(), animated };
}

export type GreenScene = Extract<
  SceneId,
  | "green"
  | "green_a_q2" | "green_a_q3" | "green_a_q4" | "green_a_q5"
  | "green_b_q2" | "green_b_q3" | "green_b_q4" | "green_b_q5"
  | "green_c_q2" | "green_c_q3" | "green_c_q4" | "green_c_q5"
  | "green_win"
  | "green_lose"
>;

// ── Verdict matrix: track × q5 answer ─────────────────────────────────────

const verdicts: Record<string, Record<string, Message[]>> = {
  a: {
    a: [
      msg("robbie", "you knew what you wanted."),
      msg("robbie", "you got it."),
      msg("robbie", "no guilt. that's clean."),
    ],
    b: [
      msg("robbie", "the purchase happened."),
      msg("robbie", "the certainty didn't quite follow."),
      msg("robbie", "worth sitting with."),
    ],
    c: [
      msg("robbie", "spent first, questioned after."),
      msg("robbie", "the honesty is more interesting than the decision."),
    ],
  },
  b: {
    a: [
      msg("robbie", "you made the generosity visible."),
      msg("robbie", "that's a specific kind of warmth."),
    ],
    b: [
      msg("robbie", "the money was just the door."),
      msg("robbie", "what mattered was what walked through it."),
    ],
    c: [
      msg("robbie", "the count, not the cost."),
      msg("robbie", "that's a good thing to remember."),
    ],
  },
  c: {
    a: [
      msg("robbie", "you resisted the reflex."),
      msg("robbie", "that's harder than it sounds and you know it."),
    ],
    b: [
      msg("robbie", "the philosophy and the feeling didn't quite align."),
      msg("robbie", "that's honest."),
    ],
    c: [
      msg("robbie", "you set up the test and passed it."),
      msg("robbie", "i believe you."),
    ],
  },
};

export function useGreen() {
  const { get } = useProfile();

  const scenes: Record<GreenScene, () => { messages: Message[]; nextChoices: Choice[] }> = {

    // ── Q1: track selector ───────────────────────────────────────────────────
    green: () => ({
      messages: [
        msg("narrator", "a question."),
        msg("narrator", "if you won a million dollars right now"),
        msg("narrator", "what would you do with it first?"),
      ],
      nextChoices: [
        { id: "g_a", label: "buy something on my wish list.", action: "green_a_q2", sets: { green_track: "a" } },
        { id: "g_b", label: "treat my friends to a celebratory dinner.", action: "green_b_q2", sets: { green_track: "b" } },
        { id: "g_c", label: "nothing. money isn't everything.", action: "green_c_q2", sets: { green_track: "c" } },
      ],
    }),

    // ── Track A: wish list ───────────────────────────────────────────────────

    green_a_q2: () => ({
      messages: [
        msg("robbie", "the list."),
        msg("robbie", "most people have one."),
        msg("narrator", "what's at the top of yours?"),
      ],
      nextChoices: [
        { id: "ga2_a", label: "something big. house, car — the obvious one.", action: "green_a_q3", sets: { green_q2: "a" } },
        { id: "ga2_b", label: "something i've quietly wanted for years.", action: "green_a_q3", sets: { green_q2: "b" } },
        { id: "ga2_c", label: "honestly? not sure i know anymore.", action: "green_a_q3", sets: { green_q2: "c" } },
      ],
    }),

    green_a_q3: () => {
      const q2 = get("green_q2");
      const reaction =
        q2 === "a" ? [msg("robbie", "the big ones."), msg("robbie", "everyone understands those.")] :
        q2 === "b" ? [msg("robbie", "the quiet ones are usually the real ones.")] :
                     [msg("robbie", "interesting."), msg("robbie", "maybe the money surfaced the question.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "do you buy anything for someone else while you're at it?"),
        ],
        nextChoices: [
          { id: "ga3_a", label: "yes. someone specific comes to mind immediately.", action: "green_a_q4", sets: { green_q3: "a" } },
          { id: "ga3_b", label: "maybe. if something seems right.", action: "green_a_q4", sets: { green_q3: "b" } },
          { id: "ga3_c", label: "no. this one's for me.", action: "green_a_q4", sets: { green_q3: "c" } },
        ],
      };
    },

    green_a_q4: () => {
      const q3 = get("green_q3");
      const reaction =
        q3 === "a" ? [msg("robbie", "someone in mind."), msg("robbie", "those purchases tend to stay with you.")] :
        q3 === "b" ? [msg("robbie", "open to it."), msg("robbie", "fair enough.")] :
                     [msg("robbie", "fair."), msg("robbie", "it's yours.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "what do you do with the rest?"),
        ],
        nextChoices: [
          { id: "ga4_a", label: "invest it. make it work.", action: "green_a_q5", sets: { green_q4: "a" } },
          { id: "ga4_b", label: "half now, half later.", action: "green_a_q5", sets: { green_q4: "b" } },
          { id: "ga4_c", label: "spend it. that's what it's for.", action: "green_a_q5", sets: { green_q4: "c" } },
        ],
      };
    },

    green_a_q5: () => {
      const q4 = get("green_q4");
      const reaction =
        q4 === "a" ? [msg("robbie", "patient."), msg("robbie", "money as infrastructure.")] :
        q4 === "b" ? [msg("robbie", "balanced."), msg("robbie", "most people land here.")] :
                     [msg("robbie", "spent."), msg("robbie", "at least it moved.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "the thing you bought first —"),
          msg("narrator", "was it worth it?"),
        ],
        nextChoices: [
          { id: "ga5_a", label: "absolutely. no hesitation.", action: "green_win", sets: { green_q5: "a" } },
          { id: "ga5_b", label: "probably. ask me in a year.", action: "green_win", sets: { green_q5: "b" } },
          { id: "ga5_c", label: "i'm not sure it was.", action: "green_win", sets: { green_q5: "c" } },
        ],
      };
    },

    // ── Track B: dinner ──────────────────────────────────────────────────────

    green_b_q2: () => ({
      messages: [
        msg("robbie", "the dinner."),
        msg("robbie", "before you even think about the reservation —"),
        msg("narrator", "what kind of place are you picturing?"),
      ],
      nextChoices: [
        { id: "gb2_a", label: "somewhere with a michelin star. the full experience.", action: "green_b_q3", sets: { green_q2: "a" } },
        { id: "gb2_b", label: "a local favourite. somewhere that already means something.", action: "green_b_q3", sets: { green_q2: "b" } },
        { id: "gb2_c", label: "i cook for them. the feast comes to them.", action: "green_b_q3", sets: { green_q2: "c" } },
      ],
    }),

    green_b_q3: () => {
      const q2 = get("green_q2");
      const reaction =
        q2 === "a" ? [msg("robbie", "going all in."), msg("robbie", "the occasion deserves it, maybe.")] :
        q2 === "b" ? [msg("robbie", "a local spot."), msg("robbie", "somewhere with a story already.")] :
                     [msg("robbie", "a home feast."), msg("robbie", "that's a different kind of effort.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "who's on the guest list?"),
        ],
        nextChoices: [
          { id: "gb3_a", label: "everyone i can think of.", action: "green_b_q4", sets: { green_q3: "a" } },
          { id: "gb3_b", label: "a small group. the ones who'd actually appreciate it.", action: "green_b_q4", sets: { green_q3: "b" } },
          { id: "gb3_c", label: "just the closest few.", action: "green_b_q4", sets: { green_q3: "c" } },
        ],
      };
    },

    green_b_q4: () => {
      const q3 = get("green_q3");
      const reaction =
        q3 === "a" ? [msg("robbie", "everyone."), msg("robbie", "big table.")] :
        q3 === "b" ? [msg("robbie", "carefully chosen."), msg("robbie", "those dinners tend to go well.")] :
                     [msg("robbie", "the inner circle."), msg("robbie", "makes sense.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "the bill comes."),
          msg("narrator", "how do you handle it?"),
        ],
        nextChoices: [
          { id: "gb4_a", label: "i cover it. that was always the plan.", action: "green_b_q5", sets: { green_q4: "a" } },
          { id: "gb4_b", label: "i cover it — quietly. no announcement.", action: "green_b_q5", sets: { green_q4: "b" } },
          { id: "gb4_c", label: "we split it. the gesture was the invitation, not the tab.", action: "green_b_q5", sets: { green_q4: "c" } },
        ],
      };
    },

    green_b_q5: () => {
      const q4 = get("green_q4");
      const reaction =
        q4 === "a" ? [msg("robbie", "decisive."), msg("robbie", "they'll remember you paid.")] :
        q4 === "b" ? [msg("robbie", "generous and low-key."), msg("robbie", "the best kind.")] :
                     [msg("robbie", "casual about it."), msg("robbie", "fair enough.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "a month later —"),
          msg("narrator", "what do you remember most about that night?"),
        ],
        nextChoices: [
          { id: "gb5_a", label: "the look when i said don't worry about the bill.", action: "green_win", sets: { green_q5: "a" } },
          { id: "gb5_b", label: "a specific conversation. something real.", action: "green_win", sets: { green_q5: "b" } },
          { id: "gb5_c", label: "that everyone showed up.", action: "green_win", sets: { green_q5: "c" } },
        ],
      };
    },

    // ── Track C: nothing / philosophy ────────────────────────────────────────

    green_c_q2: () => ({
      messages: [
        msg("robbie", "interesting answer."),
        msg("narrator", "so what would you actually do with it?"),
      ],
      nextChoices: [
        { id: "gc2_a", label: "nothing for now. i'd know when the time is right.", action: "green_c_q3", sets: { green_q2: "a" } },
        { id: "gc2_b", label: "give most of it away.", action: "green_c_q3", sets: { green_q2: "b" } },
        { id: "gc2_c", label: "keep working. the number changes, not the work.", action: "green_c_q3", sets: { green_q2: "c" } },
      ],
    }),

    green_c_q3: () => {
      const q2 = get("green_q2");
      const reaction =
        q2 === "a" ? [msg("robbie", "patience."), msg("robbie", "most people can't do that.")] :
        q2 === "b" ? [msg("robbie", "give it away."), msg("robbie", "to who, though?")] :
                     [msg("robbie", "keep working."), msg("robbie", "the discipline thing.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "is money something you think about much?"),
        ],
        nextChoices: [
          { id: "gc3_a", label: "enough to know it's a tool, not a goal.", action: "green_c_q4", sets: { green_q3: "a" } },
          { id: "gc3_b", label: "less than most people probably do.", action: "green_c_q4", sets: { green_q3: "b" } },
          { id: "gc3_c", label: "yeah. but not the way people usually mean.", action: "green_c_q4", sets: { green_q3: "c" } },
        ],
      };
    },

    green_c_q4: () => {
      const q3 = get("green_q3");
      const reaction =
        q3 === "a" ? [msg("robbie", "the tool framing."), msg("robbie", "practical.")] :
        q3 === "b" ? [msg("robbie", "not much."), msg("robbie", "that's either freedom or avoidance.")] :
                     [msg("robbie", "differently."), msg("robbie", "i'm curious what you mean.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "if you could only keep one thing the million could buy —"),
          msg("narrator", "what would it be?"),
        ],
        nextChoices: [
          { id: "gc4_a", label: "time. less of the grind.", action: "green_c_q5", sets: { green_q4: "a" } },
          { id: "gc4_b", label: "options. just having them.", action: "green_c_q5", sets: { green_q4: "b" } },
          { id: "gc4_c", label: "the ability to say no to things.", action: "green_c_q5", sets: { green_q4: "c" } },
        ],
      };
    },

    green_c_q5: () => {
      const q4 = get("green_q4");
      const reaction =
        q4 === "a" ? [msg("robbie", "time."), msg("robbie", "expensive, but worth it apparently.")] :
        q4 === "b" ? [msg("robbie", "options."), msg("robbie", "freedom without commitment.")] :
                     [msg("robbie", "saying no."), msg("robbie", "that one's underrated.")];
      return {
        messages: [
          ...reaction,
          msg("narrator", "a year passes and you haven't touched it."),
          msg("narrator", "how does that feel?"),
        ],
        nextChoices: [
          { id: "gc5_a", label: "good. exactly right.", action: "green_win", sets: { green_q5: "a" } },
          { id: "gc5_b", label: "a little restless, honestly.", action: "green_win", sets: { green_q5: "b" } },
          { id: "gc5_c", label: "like the point.", action: "green_win", sets: { green_q5: "c" } },
        ],
      };
    },

    // ── Win — verdict based on track × q5 ───────────────────────────────────
    green_win: () => {
      const track = get("green_track") ?? "b";
      const q5    = get("green_q5")    ?? "b";
      const verdict = verdicts[track]?.[q5] ?? [msg("robbie", "that's it.")];

      return {
        messages: [
          ...verdict,
          msg("narrator", "the door opens."),
        ],
        nextChoices: [],
      };
    },

    green_lose: () => ({
      messages: [
        msg("narrator", "the door stays shut."),
        msg("robbie", "not quite."),
      ],
      nextChoices: [
        { id: "gl_retry", label: "try again.", action: "green" },
        { id: "gl_back",  label: "try a different door.", action: "intro" },
      ],
    }),
  };

  return { scenes };
}
