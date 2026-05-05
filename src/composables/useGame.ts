import { ref, reactive, nextTick } from "vue";
import { useRouter } from "vue-router";
import type { Message, Choice, SceneId, GameState } from "@/types/game";
import { useApi } from "./useApi";
import { useUnlocked, SECTIONS } from "./useUnlocked";
import { useCompleted } from "./useCompleted";
import { useRed } from "./useRed";
import { useGreen } from "./useGreen";
import { useYellow } from "./useYellow";
import { useBlue } from "./useBlue";
import { useProfile, type TraitLevel } from "./useProfile";
import { CHAR_MS } from "@/config";

let _msgId = 0;
function mkId() {
  return `m_${++_msgId}`;
}

function msg(role: Message["role"], text: string, animated = true): Message {
  return { id: mkId(), role, text, timestamp: Date.now(), animated };
}

export function useGame() {
  const { submitAnswer } = useApi();
  const router = useRouter();
  const { unlock, unlocked } = useUnlocked();
  const { markCompleted } = useCompleted();

  const { scenes: redScenes } = useRed();
  const { scenes: greenScenes } = useGreen();
  const { scenes: yellowScenes } = useYellow();
  const { scenes: blueScenes } = useBlue();
  const { set: setTrait, get, compareTraits } = useProfile();

  const state = reactive<GameState>({
    currentScene: "boot",
    history: [],
    visitedScenes: new Set(),
    playerName: null,
    answeredQuestions: {},
    konami: 0,
    score: 0,
  });

  const choices = ref<Choice[]>([]);
  const isTyping = ref(false);
  const bootComplete = ref(false);
  const awaitingInput = ref<null | { key: string; question: string }>(null);

  // ── Scenes ────────────────────────────────────────────────────────────────

  const scenes: Record<SceneId, () => { messages: Message[]; nextChoices: Choice[] }> = {
    boot: () => ({
      messages: [
        msg("narrator", "────────────────────────"),
        msg("robbie", "hello"),
        msg("robbie", "welcome"),
        msg("robbie", "i'm Robbie."),
        msg("robbie", "a developer. Dunedin, NZ."),
        msg("robbie", "you must be here for a reason."),
        msg("robbie", "hopefully this will be worth your time."),
        msg("robbie", "i built this to be a different experience for you."),
        msg("robbie", "you probably spend a bit of time on portfolios."),
        msg("robbie", "maybe you don't."),
        msg("robbie", "either way, it's simple and weird and maybe a little fun."),
        msg("robbie", "humour me, play the short games and you will find out evrything i have to share."),
        msg("robbie", "maybe more..."),
        msg("robbie", "and if you find a bug, i would be glad to hear about it."),
        msg("narrator", "────────────────────────"),
        msg("narrator", "would you like to play?"),

      ],
      nextChoices: [
        { id: "c1", label: "let's go.", action: "intro" },
        { id: "c_bypass", label: "no, i came here for the work.", action: "bypass_confirm" },
      ],
    }),

    intro: () => {
      const colorDefs = [
        { id: "c_red",    label: "red",    action: "red",    path: "/experience" },
        { id: "c_green",  label: "green",  action: "green",  path: "/builds"     },
        { id: "c_yellow", label: "yellow", action: "yellow", path: "/about"      },
        { id: "c_blue",   label: "blue",   action: "blue",   path: "/skills"     },
      ];

      const done = colorDefs.filter((c) => unlocked.has(c.path)).length;

      let messages: Message[];
      if (done === 0) {
        messages = [
          msg("robbie", "i don't know what a standard portfolio should be."),
          msg("robbie", "but i know what i want it to be."),
          msg("robbie", "something i would enjoy exploring."),
          msg("narrator", "four sections. each one locked."),
          msg("narrator", "unlock sections by answering questions and making choices."),
          msg("narrator", "unlock them all to see everything."),
          msg("robbie", "will you pick one."),
        ];
      } else if (done === 1) {
        messages = [
          msg("narrator", "one open."),
          msg("robbie", "three left."),
          msg("robbie", "which one?"),
        ];
      } else if (done === 2) {
        messages = [
          msg("narrator", "two open."),
          msg("robbie", "halfway."),
          msg("robbie", "which one?"),
        ];
      } else if (done === 3) {
        messages = [
          msg("narrator", "three open."),
          msg("robbie", "last one."),
          msg("robbie", "make it count."),
        ];
      } else {
        messages = [
          msg("robbie", "you got them all."),
          msg("narrator", "nothing left to unlock."),
        ];
      }

      const nextChoices: Choice[] = colorDefs.map((c) =>
        unlocked.has(c.path)
          ? { id: c.id, label: `${c.label} — done`, action: c.action, disabled: true }
          : { id: c.id, label: c.label, action: c.action },
      );

      return { messages, nextChoices };
    },

    bypass_confirm: () => ({
      messages: [
        msg("robbie", "oh. shame."),
        msg("robbie", "you're going to skip it."),
        msg("robbie", "the interesting part"),
        msg("robbie", "are you sure?")
      ],
      nextChoices: [
        { id: "by_yes", label: "yes. just the work.", action: "bypass" },
        { id: "by_no", label: "fine. let's play.", action: "intro" },
      ],
    }),

    bypass: () => ({
      messages: [msg("robbie", "noted."), msg("narrator", "the plain version is through there.")],
      nextChoices: [{ id: "bypass_nav", label: "through there", action: "goto:/bypass" }],
    }),

    no: () => ({ messages: [], nextChoices: [] }),

    easter_egg: () => ({
      messages: [
        msg("robbie", "You found it."),
        msg("robbie", "Most people don't look."),
        msg("robbie", "That's exactly the kind of person I want to work with."),
        msg("robbie", "And exactly the kind I am."),
      ],
      nextChoices: [{ id: "back", label: "Go back.", action: "intro" }],
    }),

    end: () => ({
      messages: [msg("narrator", "End of file.")],
      nextChoices: [],
    }),

    // ── Game lines (imported from composables) ──────────────────────────────
    ...redScenes,
    ...greenScenes,
    ...yellowScenes,
    ...blueScenes,

    // ── Placeholders needed by SceneId type ──────────────────────────────
    menu: () => ({ messages: [], nextChoices: [] }),
    about: () => ({ messages: [], nextChoices: [] }),
    skills: () => ({ messages: [], nextChoices: [] }),
    experience: () => ({ messages: [], nextChoices: [] }),
    projects: () => ({ messages: [], nextChoices: [] }),
    contact: () => ({ messages: [], nextChoices: [] }),
  };

  // ── Win routes ────────────────────────────────────────────────────────────

  const winRoutes: Partial<Record<SceneId, string>> = {
    red_win: "/experience",
    green_win: "/builds",
    yellow_win: "/about",
    blue_win: "/skills",
  };

  // ── Engine ────────────────────────────────────────────────────────────────

  async function typeMessages(messages: Message[]) {
    isTyping.value = true;
    for (const m of messages) {
      state.history.push(m);
      await nextTick();
      const typeDuration = m.animated ? m.text.length * CHAR_MS : 0;
      const breath = m.role === "narrator" ? 180 : 120;
      await sleep(typeDuration + breath);
    }
    isTyping.value = false;
  }

  async function goTo(action: string) {
    if (action.startsWith("goto:")) {
      const dest = action.slice(5);
      if (dest === "/landing") markCompleted();
      router.push(dest);
      return;
    }

    if (action === "ask_about") {
      await askQuestion("about", "What's one thing you genuinely want to know about me?");
      return;
    }

    const sceneId = action as SceneId;
    if (!(sceneId in scenes)) return;

    state.currentScene = sceneId;
    state.visitedScenes.add(sceneId);

    const { messages: msgs, nextChoices } = scenes[sceneId]();
    await typeMessages(msgs);

    if (winRoutes[sceneId]) {
      const dest = winRoutes[sceneId]!;

      const sectionPaths = SECTIONS.map((s) => s.path);
      const isLastSection = sectionPaths.includes(dest) && sectionPaths.filter((p) => unlocked.has(p)).length === 3;

      unlock(dest);

      if (isLastSection) {
        await sleep(600);
        await typeMessages(getVerdict());
        await sleep(400);
        choices.value = [{ id: "win_nav", label: "open the portfolio", action: "goto:/landing" }];
      } else {
        await sleep(400);
        choices.value = [{ id: "win_nav", label: "open the page", action: `goto:${dest}` }];
      }
      return;
    }

    choices.value = nextChoices;
  }

  async function handleChoice(choice: Choice) {
    if (choice.points !== undefined) state.score += choice.points;
    if (choice.sets) {
      for (const [key, value] of Object.entries(choice.sets)) {
        setTrait(key, value);
      }
    }
    choices.value = [];
    state.history.push(msg("player", choice.label));
    await sleep(180);
    await goTo(choice.action);
  }

  async function askQuestion(key: string, question: string) {
    state.history.push(msg("narrator", question));
    awaitingInput.value = { key, question };
  }

  async function submitTextAnswer(answer: string) {
    if (!awaitingInput.value) return;

    const { key, question } = awaitingInput.value;
    awaitingInput.value = null;
    state.answeredQuestions[key] = answer;

    state.history.push(msg("player", answer));
    await submitAnswer(question, answer);

    await sleep(300);
    await typeMessages([msg("narrator", "He reads it."), msg("robbie", "That's a good question.")]);

    choices.value = [
      { id: "c_red", label: "red", action: "red" },
      { id: "c_green", label: "green", action: "green" },
      { id: "c_yellow", label: "yellow", action: "yellow" },
      { id: "c_blue", label: "blue", action: "blue" },
    ];
  }

  const KONAMI = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];
  function handleKonami(code: number) {
    if (code === KONAMI[state.konami]) {
      state.konami++;
      if (state.konami === KONAMI.length) {
        state.konami = 0;
        choices.value = [];
        goTo("easter_egg");
      }
    } else {
      state.konami = 0;
    }
  }

  async function startGame() {
    await sleep(300);
    if (localStorage.getItem("porto_booted")) {
      await goTo("intro");
    } else {
      await goTo("boot");
      localStorage.setItem("porto_booted", "1");
    }
    bootComplete.value = true;
  }

  async function completeGame(scene: string, traits?: Record<string, string>) {
    if (traits) {
      for (const [key, value] of Object.entries(traits)) setTrait(key, value);
    }
    await goTo(scene);
  }

  function getVerdict(): Message[] {
    const claimed      = (get("confidence_claim")       ?? "medium") as TraitLevel;
    const demonstrated = (get("confidence_demonstrated") ?? "medium") as TraitLevel;
    const confVerdict  = compareTraits(claimed, demonstrated);
    const greenTrack   = get("green_track") ?? "b";
    const mazeResult   = get("blue_maze_result");
    const comms        = state.score >= 9 ? "high" : state.score >= 5 ? "medium" : "low";

    const lines: Message[] = [];

    // confidence: self-assessment vs performance
    if (confVerdict === "backed_up") {
      lines.push(msg("robbie", "you know yourself."));
      if (claimed === "high")   lines.push(msg("robbie", "and you backed it up."));
      else if (claimed === "low") lines.push(msg("robbie", "you called it accurately. that kind of self-awareness is useful."));
      else                      lines.push(msg("robbie", "you said it depends. it did."));
    } else if (confVerdict === "overconfident") {
      lines.push(msg("robbie", "the numbers landed a little differently than expected."));
      lines.push(msg("robbie", "that happens. it's still useful data."));
    } else {
      lines.push(msg("robbie", "you sold yourself short."));
      lines.push(msg("robbie", "your reactions had more in them than you gave yourself credit for."));
    }

    // green track: what the money question revealed
    if (greenTrack === "a") {
      lines.push(msg("robbie", "you know what you want. that's not as common as it sounds."));
    } else if (greenTrack === "b") {
      lines.push(msg("robbie", "the money went to the people around you first."));
      lines.push(msg("robbie", "that's a specific kind of instinct."));
    } else {
      lines.push(msg("robbie", "money as a concept doesn't move you much."));
      lines.push(msg("robbie", "that's a certain kind of clarity."));
    }

    // yellow: communication under pressure
    if (comms === "high") {
      lines.push(msg("robbie", "you lean into the honest conversation, even when it's uncomfortable."));
    } else if (comms === "medium") {
      lines.push(msg("robbie", "you pick your moments with honesty. thoughtful about it."));
    } else {
      lines.push(msg("robbie", "you lead with care for the other person."));
      lines.push(msg("robbie", "there's real value in that."));
    }

    // blue: maze approach
    if (mazeResult === "clean") {
      lines.push(msg("robbie", "you moved through the maze clean. minimal backtracking."));
    } else if (mazeResult === "explorer") {
      lines.push(msg("robbie", "you explored. dead ends and all."));
      lines.push(msg("robbie", "some people call that inefficient. i call it thorough."));
    }

    // synthesis
    if (confVerdict === "backed_up" && comms === "high") {
      lines.push(msg("robbie", "self-aware and direct. that's a good combination to work with."));
    } else if (confVerdict === "overconfident" && comms === "low") {
      lines.push(msg("robbie", "you lean toward optimism in both directions. there are worse traits."));
    } else if (confVerdict === "underestimated" && comms === "high") {
      lines.push(msg("robbie", "you hold yourself to a higher standard than you'd hold others. i respect that."));
    } else {
      lines.push(msg("robbie", "that's the picture."));
    }

    lines.push(msg("robbie", "now go look at the work."));

    return lines;
  }

  return {
    state,
    choices,
    isTyping,
    bootComplete,
    awaitingInput,
    startGame,
    handleChoice,
    submitTextAnswer,
    handleKonami,
    completeGame,
    goTo,
  };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

