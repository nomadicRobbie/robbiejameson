import type { Message, Choice, SceneId } from "@/types/game";

let _msgId = 0;
function mkId() {
  return `m_${++_msgId}`;
}

function msg(role: Message["role"], text: string, animated = true): Message {
  return { id: mkId(), role, text, timestamp: Date.now(), animated };
}

export type YellowScene = Extract<
  SceneId,
  | "yellow"
  | "y_a_reaction" | "y_b_reaction" | "y_c_reaction"
  | "yellow_q2"
  | "y2_a_reaction" | "y2_b_reaction" | "y2_c_reaction"
  | "yellow_q3"
  | "y3_a_reaction" | "y3_b_reaction" | "y3_c_reaction"
  | "yellow_final"
  | "yellow_win"
  | "yellow_lose"
>;

export function useYellow() {
  const scenes: Record<YellowScene, () => { messages: Message[]; nextChoices: Choice[] }> = {
    yellow: () => ({
      messages: [
        msg("robbie", "the ask."),
        msg("narrator", "someone you respect shows you work they've poured themselves into."),
        msg("narrator", "it has real problems."),
        msg("narrator", "they're asking what you think."),
        msg("narrator", "what do you say?"),
      ],
      nextChoices: [
        { id: "y_a", label: "the truth. specifically, and kindly.", action: "y_a_reaction", points: 3 },
        { id: "y_b", label: "lead with what's working. work toward the concerns.", action: "y_b_reaction", points: 2 },
        { id: "y_c", label: "focus on the positives. they need the confidence right now.", action: "y_c_reaction", points: 1 },
      ],
    }),

    y_a_reaction: () => ({
      messages: [
        msg("robbie", "the hardest version."),
        msg("robbie", "and the most useful thing you could do for them."),
      ],
      nextChoices: [{ id: "y_a_next", label: "continue.", action: "yellow_q2" }],
    }),

    y_b_reaction: () => ({
      messages: [
        msg("robbie", "careful."),
        msg("robbie", "depends on whether they actually hear the concerns."),
      ],
      nextChoices: [{ id: "y_b_next", label: "continue.", action: "yellow_q2" }],
    }),

    y_c_reaction: () => ({
      messages: [
        msg("robbie", "kind."),
        msg("robbie", "the problems are still there though."),
      ],
      nextChoices: [{ id: "y_c_next", label: "continue.", action: "yellow_q2" }],
    }),

    yellow_q2: () => ({
      messages: [
        msg("robbie", "the gap."),
        msg("narrator", "in a meeting, a question is directed at you."),
        msg("narrator", "it's outside your area."),
        msg("narrator", "everyone's waiting."),
        msg("narrator", "what do you do?"),
      ],
      nextChoices: [
        { id: "y2_a", label: "say you don't know. offer to find out by end of day.", action: "y2_a_reaction", points: 3 },
        { id: "y2_b", label: "redirect to someone closer to it.", action: "y2_b_reaction", points: 2 },
        { id: "y2_c", label: "give your best read. you can confirm later.", action: "y2_c_reaction", points: 1 },
      ],
    }),

    y2_a_reaction: () => ({
      messages: [
        msg("robbie", "the cleanest answer."),
        msg("robbie", "most people find it the hardest."),
      ],
      nextChoices: [{ id: "y2_a_next", label: "continue.", action: "yellow_q3" }],
    }),

    y2_b_reaction: () => ({
      messages: [
        msg("robbie", "useful."),
        msg("robbie", "as long as you follow up."),
      ],
      nextChoices: [{ id: "y2_b_next", label: "continue.", action: "yellow_q3" }],
    }),

    y2_c_reaction: () => ({
      messages: [
        msg("robbie", "confident."),
        msg("robbie", "hope you were close."),
      ],
      nextChoices: [{ id: "y2_c_next", label: "continue.", action: "yellow_q3" }],
    }),

    yellow_q3: () => ({
      messages: [
        msg("robbie", "the feedback."),
        msg("narrator", "you receive pointed criticism on work you're proud of."),
        msg("narrator", "your first instinct is to defend it."),
        msg("narrator", "what do you actually do?"),
      ],
      nextChoices: [
        { id: "y3_a", label: "listen fully. sit with it before you say anything.", action: "y3_a_reaction", points: 3 },
        { id: "y3_b", label: "ask questions to understand what they're reacting to.", action: "y3_b_reaction", points: 2 },
        { id: "y3_c", label: "explain your reasoning. they may have missed the intent.", action: "y3_c_reaction", points: 1 },
      ],
    }),

    y3_a_reaction: () => ({
      messages: [
        msg("robbie", "the rare version."),
        msg("robbie", "most people are already forming their reply."),
      ],
      nextChoices: [{ id: "y3_a_next", label: "continue.", action: "yellow_final" }],
    }),

    y3_b_reaction: () => ({
      messages: [
        msg("robbie", "good instinct."),
        msg("robbie", "turns feedback into a conversation."),
      ],
      nextChoices: [{ id: "y3_b_next", label: "continue.", action: "yellow_final" }],
    }),

    y3_c_reaction: () => ({
      messages: [
        msg("robbie", "possible."),
        msg("robbie", "also possible you just didn't want to hear it."),
      ],
      nextChoices: [{ id: "y3_c_next", label: "continue.", action: "yellow_final" }],
    }),

    yellow_final: () => ({
      messages: [
        msg("narrator", "one last question."),
        msg("narrator", "you're running a project and it's falling behind."),
        msg("narrator", "the client hasn't noticed yet."),
        msg("narrator", "what do you do?"),
      ],
      nextChoices: [
        { id: "yf_a", label: "tell them before they have to ask.", action: "yellow_win", points: 3 },
        { id: "yf_b", label: "get it back on track first. then tell them.", action: "yellow_win", points: -1 },
        { id: "yf_c", label: "manage it quietly. they're paying for outcomes.", action: "yellow_win", points: -1 },
      ],
    }),

    yellow_win: () => ({
      messages: [
        msg("robbie", "before they have to ask."),
        msg("robbie", "that's the whole thing."),
        msg("narrator", "the door opens."),
      ],
      nextChoices: [],
    }),

    yellow_lose: () => ({
      messages: [
        msg("narrator", "the door stays shut."),
        msg("robbie", "not quite."),
        msg("narrator", "think about what it costs when they find out on their own."),
      ],
      nextChoices: [
        { id: "yl_retry", label: "try again.", action: "yellow" },
        { id: "yl_back", label: "try a different door.", action: "intro" },
      ],
    }),
  };

  return { scenes };
}
