import { ref, reactive, nextTick } from "vue";
import { useRouter } from "vue-router";
import type { Message, Choice, SceneId, GameState } from "@/types/game";
import { useApi } from "./useApi";
import { useUnlocked } from "./useUnlocked";
import { useRed } from "./useRed";
import { useGreen } from "./useGreen";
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

  const { scenes: redScenes } = useRed();
  const { scenes: greenScenes } = useGreen();
  const { set: setTrait, get, compareTraits } = useProfile();

  const state = reactive<GameState>({
    currentScene: "boot",
    history: [],
    visitedScenes: new Set(),
    playerName: null,
    answeredQuestions: {},
    konami: 0,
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
        msg("robbie", "this is what i do when procrastinating."),
        msg("robbie", "it's simple and weird and maybe a little fun."),
        msg("robbie", "procrastinate a little. play the short games."),
        msg("robbie", "maybe more..."),
        msg("robbie", "and if you find a bug, i would be glad to hear about it."),
        msg("narrator", "────────────────────────"),
        msg("narrator", "would you like to play?"),

      ],
      nextChoices: [
        { id: "c1", label: "let's go.", action: "intro" },
        { id: "c_bypass", label: "no, i have work to do.", action: "goto:/" },
      ],
    }),

    intro: () => {
      const colorDefs = [
        { id: "c_red",    label: "reaction test", action: "red",    path: "/experience" },
        { id: "c_green",  label: "million dollar question", action: "green",  path: "/builds"     },
      ];

      const done = colorDefs.filter((c) => unlocked.has(c.path)).length;

      let messages: Message[];
      if (done === 0) {
        messages = [
          msg("robbie", "three short games. pick any one."),
          msg("narrator", "finish the first two to get a verdict."),
          msg("narrator", "the marble maze is just for fun."),
        ];
      } else if (done === 1) {
        messages = [
          msg("narrator", "one down."),
          msg("robbie", "one more for the verdict."),
        ];
      } else {
        messages = [
          msg("robbie", "you got them both."),
          msg("narrator", "play any of them again, as often as you like."),
        ];
      }

      // every game stays open; the tick just shows what you have finished
      const nextChoices: Choice[] = colorDefs.map((c) => ({
        id: c.id,
        label: unlocked.has(c.path) ? `${c.label} ✓` : c.label,
        action: c.action,
      }));
      // the extra game: replayable, and not part of the verdict
      nextChoices.push({ id: "c_marble", label: "marble maze", action: "marble" });

      return { messages, nextChoices };
    },

    marble: () => ({
      messages: [
        msg("narrator", "marble maze."),
        msg("narrator", "tilt the board to roll the marble into the glowing ring."),
        msg("narrator", "you start with 1000 points. each hole you fall in costs 100."),
        msg("narrator", "hit a wall hard and you wake the snatcher. run until it fades."),
        msg("narrator", "shortcuts squeeze past a hole. hug the far side."),
      ],
      nextChoices: [
        { id: "mm_go", label: "start", action: "marble_game" },
        { id: "mm_back", label: "back to the games", action: "intro" },
      ],
    }),

    marble_game: () => ({ messages: [], nextChoices: [] }),

    marble_win: () => {
      const falls = Number(get("marble_falls"));
      const fallsText = falls === 0 ? "without a single fall." : `with ${falls} ${falls === 1 ? "fall" : "falls"}.`;
      return {
        messages: [
          msg("narrator", `you made it in ${get("marble_seconds")} seconds, ${fallsText}`),
          msg("narrator", `snatched: ${get("marble_snatched")}.`),
          msg("narrator", `score: ${get("marble_points")} out of 1000.`),
        ],
        nextChoices: [
          { id: "mm_again", label: "play again", action: "marble_game" },
          { id: "mm_done", label: "back to the games", action: "intro" },
        ],
      };
    },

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

      // the verdict follows the first time both games have been finished, not every replay
      const isLastSection = !unlocked.has(dest) && Object.values(winRoutes).filter((p) => unlocked.has(p!)).length === 1;
      const replay: Choice[] = [
        { id: "win_again", label: "play again", action: sceneId.replace("_win", "") },
        { id: "win_games", label: "back to the games", action: "intro" },
      ];

      unlock(dest);

      if (isLastSection) {
        await sleep(600);
        await typeMessages(getVerdict());
        await sleep(400);
        choices.value = [...replay, { id: "win_nav", label: "back to the site", action: "goto:/" }];
      } else {
        await sleep(400);
        choices.value = [{ id: "win_nav", label: "open the page", action: `goto:${dest}` }, ...replay];
      }
      return;
    }

    choices.value = nextChoices;
  }

  async function handleChoice(choice: Choice) {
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

    lines.push(msg("robbie", "that's the picture."));
    lines.push(msg("robbie", "now get back to work."));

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

