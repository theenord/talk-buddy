/**
 * Talk Buddy vocabulary — the single source of truth for every button.
 *
 * Color coding follows the Modified Fitzgerald Key (the AAC standard):
 * pronouns yellow, verbs green, nouns orange, describing words blue,
 * social words pink, negation/emergency red, questions purple — all in
 * soft pastel shades (many autistic kids are sensitive to saturated color).
 *
 * Motor-planning rule: a word that appears on more than one screen keeps the
 * SAME grid index everywhere, so kids can learn the layout by muscle memory.
 *   - "park"          → index 1 in both Play and Places
 *   - "I need a break" → index 14 in both Feelings and Body & Help
 *
 * Levels: `beginner` words are the only ones shown in Beginner mode
 * (8 per screen); `advanced` words appear only in Advanced mode.
 */

export type WordType =
  | "pronoun"
  | "verb"
  | "noun"
  | "describe"
  | "social"
  | "negation"
  | "question";

export interface Word {
  /** Stable unique id ("category.slug") — overrides key off this. */
  id: string;
  /** Text shown under the pictogram. */
  label: string;
  /** What the speech engine says (full phrase for phrase buttons). */
  speak: string;
  /** Pictogram slug in /public/pictograms, or a data: URI for photos. */
  icon: string;
  type: WordType;
  /** Shown in Beginner mode (max 8 per screen). */
  beginner?: boolean;
  /** Only shown in Advanced mode. */
  advanced?: boolean;
}

export interface Category {
  id: string;
  label: string;
  /** Pictogram slug for the bottom tab icon. */
  icon: string;
  words: Word[];
}

export const WORD_COLORS: Record<
  WordType,
  { bg: string; border: string; chip: string }
> = {
  pronoun: { bg: "#FFF3C4", border: "#E3CD7C", chip: "#FFF8DC" },
  verb: { bg: "#D7F0DB", border: "#9CCFA7", chip: "#E7F6EA" },
  noun: { bg: "#FFE4CC", border: "#EBBC8B", chip: "#FFEEDD" },
  describe: { bg: "#D6E9F8", border: "#99C4E4", chip: "#E4F1FB" },
  social: { bg: "#FBDDE7", border: "#E8A8C0", chip: "#FCE9F0" },
  negation: { bg: "#FAD4D4", border: "#E49C9C", chip: "#FCE3E3" },
  question: { bg: "#E6DDF6", border: "#BCA7E0", chip: "#EFE9F9" },
};

const w = (
  id: string,
  label: string,
  speak: string,
  icon: string,
  type: WordType,
  flags: { beginner?: boolean; advanced?: boolean } = {}
): Word => ({ id, label, speak, icon, type, ...flags });

/** Home screen — the 20 core words, in this exact order. */
export const CORE_WORDS: Word[] = [
  w("home.i", "I", "I", "i", "pronoun", { beginner: true }),
  w("home.you", "you", "you", "you", "pronoun"),
  w("home.want", "want", "want", "want", "verb", { beginner: true }),
  w("home.like", "like", "like", "like", "verb"),
  w("home.dont-like", "don't like", "don't like", "dont-like", "negation"),
  w("home.more", "more", "more", "more", "describe", { beginner: true }),
  w("home.all-done", "all done", "all done", "all-done", "describe", { beginner: true }),
  w("home.go", "go", "go", "go", "verb"),
  w("home.stop", "stop", "stop", "stop", "negation"),
  w("home.help", "help", "help", "help", "negation", { beginner: true }),
  w("home.eat", "eat", "eat", "eat", "verb", { beginner: true }),
  w("home.drink", "drink", "drink", "drink", "verb", { beginner: true }),
  w("home.play", "play", "play", "play", "verb", { beginner: true }),
  w("home.open", "open", "open", "open", "verb"),
  w("home.give-me", "give me", "give me", "give-me", "verb"),
  w("home.it", "it", "it", "it", "pronoun"),
  w("home.that", "that", "that", "that", "pronoun"),
  w("home.come", "come", "come", "come", "verb"),
  w("home.look", "look", "look", "look", "verb"),
  w("home.turn", "turn", "turn", "turn", "verb"),
  // Advanced-only core words (classic AAC prepositions/positions)
  w("home.up", "up", "up", "up", "describe", { advanced: true }),
  w("home.down", "down", "down", "down", "describe", { advanced: true }),
  w("home.in", "in", "in", "in", "describe", { advanced: true }),
  w("home.out", "out", "out", "out", "describe", { advanced: true }),
  w("home.on", "on", "on", "on", "describe", { advanced: true }),
  w("home.off", "off", "off", "off", "describe", { advanced: true }),
];

export const CATEGORIES: Category[] = [
  {
    id: "home",
    label: "Home",
    icon: "star",
    words: CORE_WORDS,
  },
  {
    id: "feelings",
    label: "Feelings",
    icon: "happy",
    words: [
      w("feelings.happy", "happy", "I feel happy", "happy", "describe", { beginner: true }),
      w("feelings.sad", "sad", "I feel sad", "sad", "describe", { beginner: true }),
      w("feelings.mad", "mad", "I feel mad", "mad", "describe", { beginner: true }),
      w("feelings.scared", "scared", "I feel scared", "scared", "describe", { beginner: true }),
      w("feelings.tired", "tired", "I feel tired", "tired", "describe", { beginner: true }),
      w("feelings.sick", "sick", "I feel sick", "sick", "describe"),
      w("feelings.hurt", "hurt", "I am hurt", "hurt", "negation", { beginner: true }),
      w("feelings.excited", "excited", "I feel excited", "excited", "describe"),
      w("feelings.silly", "silly", "I feel silly", "silly", "describe"),
      w("feelings.calm", "calm", "I feel calm", "calm", "describe"),
      w("feelings.hungry", "hungry", "I am hungry", "hungry", "describe", { beginner: true }),
      w("feelings.thirsty", "thirsty", "I am thirsty", "thirsty", "describe", { beginner: true }),
      w("feelings.hot", "hot", "I feel hot", "hot", "describe"),
      w("feelings.cold", "cold", "I feel cold", "cold", "describe"),
      // index 14 — same position as in Body & Help (motor planning)
      w("feelings.need-a-break", "I need a break", "I need a break", "need-a-break", "social"),
      w("feelings.need-a-hug", "I need a hug", "I need a hug", "need-a-hug", "social"),
      w("feelings.bored", "bored", "I feel bored", "bored", "describe", { advanced: true }),
      w("feelings.proud", "proud", "I feel proud", "proud", "describe", { advanced: true }),
    ],
  },
  {
    id: "food",
    label: "Food",
    icon: "food",
    words: [
      w("food.water", "water", "water", "water", "noun", { beginner: true }),
      w("food.juice", "juice", "juice", "juice", "noun", { beginner: true }),
      w("food.milk", "milk", "milk", "milk", "noun", { beginner: true }),
      w("food.snack", "snack", "snack", "snack", "noun", { beginner: true }),
      w("food.cookie", "cookie", "cookie", "cookie", "noun", { beginner: true }),
      w("food.cracker", "cracker", "cracker", "cracker", "noun"),
      w("food.apple", "apple", "apple", "apple", "noun", { beginner: true }),
      w("food.banana", "banana", "banana", "banana", "noun", { beginner: true }),
      w("food.pizza", "pizza", "pizza", "pizza", "noun"),
      w("food.chicken-nuggets", "chicken nuggets", "chicken nuggets", "chicken-nuggets", "noun"),
      w("food.mac-and-cheese", "mac and cheese", "mac and cheese", "mac-and-cheese", "noun"),
      w("food.cereal", "cereal", "cereal", "cereal", "noun"),
      w("food.ice-cream", "ice cream", "ice cream", "ice-cream", "noun", { beginner: true }),
      w("food.candy", "candy", "candy", "candy", "noun"),
      w("food.im-hungry", "I'm hungry", "I'm hungry", "hungry", "describe"),
      w("food.im-thirsty", "I'm thirsty", "I'm thirsty", "thirsty", "describe"),
      w("food.more-please", "more please", "more please", "more", "social"),
      w("food.all-done-eating", "all done eating", "all done eating", "all-done-eating", "describe"),
      w("food.sandwich", "sandwich", "sandwich", "sandwich", "noun", { advanced: true }),
      w("food.yogurt", "yogurt", "yogurt", "yogurt", "noun", { advanced: true }),
    ],
  },
  {
    id: "play",
    label: "Play",
    icon: "ball",
    words: [
      w("play.outside", "outside", "outside", "outside", "noun", { beginner: true }),
      // index 1 — same position as in Places (motor planning)
      w("play.park", "park", "park", "park", "noun"),
      w("play.swing", "swing", "swing", "swing", "noun", { beginner: true }),
      w("play.slide", "slide", "slide", "slide", "noun", { beginner: true }),
      w("play.ball", "ball", "ball", "ball", "noun", { beginner: true }),
      w("play.bubbles", "bubbles", "bubbles", "bubbles", "noun", { beginner: true }),
      w("play.blocks", "blocks", "blocks", "blocks", "noun"),
      w("play.cars", "cars", "cars", "cars", "noun"),
      w("play.dolls", "dolls", "dolls", "dolls", "noun"),
      w("play.tablet", "tablet", "tablet", "tablet", "noun", { beginner: true }),
      w("play.tv", "TV", "TV", "tv", "noun"),
      w("play.music", "music", "music", "music", "noun", { beginner: true }),
      w("play.dance", "dance", "dance", "dance", "verb"),
      w("play.book", "book", "book", "book", "noun", { beginner: true }),
      w("play.swim", "swim", "swim", "swim", "verb"),
      w("play.trampoline", "trampoline", "trampoline", "trampoline", "noun"),
      w("play.my-turn", "my turn", "my turn", "my-turn", "pronoun"),
      w("play.your-turn", "your turn", "your turn", "your-turn", "pronoun"),
      w("play.again", "again!", "again", "again", "describe"),
      w("play.i-want-to-play", "I want to play", "I want to play", "i-want-to-play", "verb"),
      w("play.puzzle", "puzzle", "puzzle", "puzzle", "noun", { advanced: true }),
      w("play.paint", "paint", "paint", "paint", "verb", { advanced: true }),
    ],
  },
  {
    id: "people",
    label: "People",
    icon: "family",
    words: [
      w("people.mom", "mom", "mom", "mom", "noun", { beginner: true }),
      w("people.dad", "dad", "dad", "dad", "noun", { beginner: true }),
      w("people.grandma", "grandma", "grandma", "grandma", "noun", { beginner: true }),
      w("people.grandpa", "grandpa", "grandpa", "grandpa", "noun", { beginner: true }),
      w("people.brother", "brother", "brother", "brother", "noun", { beginner: true }),
      w("people.sister", "sister", "sister", "sister", "noun", { beginner: true }),
      w("people.teacher", "teacher", "teacher", "teacher", "noun"),
      w("people.friend", "friend", "friend", "friend", "noun"),
      w("people.baby", "baby", "baby", "baby", "noun", { beginner: true }),
      w("people.dog", "dog", "dog", "dog", "noun"),
      w("people.cat", "cat", "cat", "cat", "noun"),
      w("people.me", "me", "me", "me", "pronoun", { beginner: true }),
    ],
  },
  {
    id: "places",
    label: "Places",
    icon: "home",
    words: [
      w("places.home", "home", "home", "home", "noun", { beginner: true }),
      // index 1 — same position as in Play (motor planning)
      w("places.park", "park", "park", "park", "noun", { beginner: true }),
      w("places.school", "school", "school", "school", "noun", { beginner: true }),
      w("places.bathroom", "bathroom", "bathroom", "bathroom", "noun", { beginner: true }),
      w("places.bedroom", "bedroom", "bedroom", "bedroom", "noun", { beginner: true }),
      w("places.kitchen", "kitchen", "kitchen", "kitchen", "noun", { beginner: true }),
      w("places.car", "car", "car", "car", "noun", { beginner: true }),
      w("places.store", "store", "store", "store", "noun"),
      w("places.grandmas-house", "grandma's house", "grandma's house", "grandmas-house", "noun"),
      w("places.doctor", "doctor", "doctor", "doctor", "noun", { beginner: true }),
    ],
  },
  {
    id: "body",
    label: "Body",
    icon: "body",
    words: [
      w("body.it-hurts", "it hurts", "it hurts", "it-hurts", "negation", { beginner: true }),
      w("body.head", "head", "head", "head", "noun", { beginner: true }),
      w("body.tummy", "tummy", "tummy", "tummy", "noun", { beginner: true }),
      w("body.ear", "ear", "ear", "ear", "noun", { beginner: true }),
      w("body.mouth", "mouth", "mouth", "mouth", "noun", { beginner: true }),
      w("body.teeth", "teeth", "teeth", "teeth", "noun"),
      w("body.hand", "hand", "hand", "hand", "noun", { beginner: true }),
      w("body.foot", "foot", "foot", "foot", "noun", { beginner: true }),
      w("body.i-feel-sick", "I feel sick", "I feel sick", "i-feel-sick", "describe"),
      w("body.need-bathroom", "I need the bathroom", "I need the bathroom", "need-bathroom", "negation", { beginner: true }),
      w("body.too-loud", "too loud", "it is too loud", "too-loud", "describe"),
      w("body.too-bright", "too bright", "it is too bright", "too-bright", "describe"),
      w("body.medicine", "medicine", "medicine", "medicine", "noun"),
      w("body.band-aid", "band-aid", "band-aid", "band-aid", "noun"),
      // index 14 — same position as in Feelings (motor planning)
      w("body.need-a-break", "I need a break", "I need a break", "need-a-break", "social"),
    ],
  },
  {
    id: "social",
    label: "Social",
    icon: "talk",
    words: [
      w("social.hello", "hello", "hello", "hello", "social", { beginner: true }),
      w("social.bye-bye", "bye-bye", "bye bye", "bye-bye", "social", { beginner: true }),
      w("social.please", "please", "please", "please", "social", { beginner: true }),
      w("social.thank-you", "thank you", "thank you", "thank-you", "social", { beginner: true }),
      w("social.sorry", "sorry", "sorry", "sorry", "social", { beginner: true }),
      w("social.i-love-you", "I love you", "I love you", "i-love-you", "social", { beginner: true }),
      w("social.good-morning", "good morning", "good morning", "good-morning", "social", { beginner: true }),
      w("social.good-night", "good night", "good night", "good-night", "social", { beginner: true }),
      w("social.how-are-you", "how are you?", "how are you?", "how-are-you", "question"),
      w("social.whats-that", "what's that?", "what's that?", "whats-that", "question"),
      w("social.watch-this", "watch this!", "watch this!", "watch-this", "social"),
      w("social.leave-me-alone", "leave me alone please", "leave me alone please", "leave-me-alone", "negation"),
    ],
  },
];

/** Sidebar quick-access buttons (always visible, never move). */
export interface SidebarAction {
  id: string;
  label: string;
  speak: string;
  icon: "check" | "cross" | string; // "check"/"cross" render inline SVGs
  bg: string;
  border: string;
  /** Extra behavior beyond speaking. */
  action?: "undo" | "chime";
}

export const SIDEBAR_ACTIONS: SidebarAction[] = [
  { id: "sb.yes", label: "YES", speak: "yes", icon: "check", bg: "#C9EBCF", border: "#8CC79A" },
  { id: "sb.no", label: "NO", speak: "no", icon: "cross", bg: "#F8C9C9", border: "#DE9494" },
  { id: "sb.help", label: "HELP", speak: "I need help", icon: "help", bg: "#FAD4D4", border: "#E49C9C" },
  { id: "sb.oops", label: "Oops", speak: "I made a mistake", icon: "oops", bg: "#FFF3C4", border: "#E3CD7C", action: "undo" },
  { id: "sb.look", label: "Look!", speak: "Look at me please", icon: "look-at-me", bg: "#D6E9F8", border: "#99C4E4", action: "chime" },
];

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
