// The working name lives here only. "Dash me" is Nigerian Pidgin for "give me a gift".
export const BRAND = "Dashme";
export const TAGLINE = "Give something. Receive something. Make someone's day.";
export const DESCRIPTION = "Send one wish to all your friends, each with their own name inside. Get sweet messages, airtime, data or money gifts back. Free, no account needed.";

/** Browsers offer to install the app once, often before the page is interactive. The root layout runs this early to keep the offer. */
export const KEEP_OFFER = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.installOffer=e;dispatchEvent(new Event("installoffer"))})`;
export const MESSAGE_MAX = 500;
export const BIO_MAX = 140;

export const OCCASIONS = {
  general: { title: "A little something", label: "Just because", theme: "blue", ideas: ["Thinking of you today. Hope something small makes you smile.", "No reason. You just deserve a nice message."] },
  birthday: { title: "Happy birthday!", label: "Birthday", theme: "coral", ideas: ["Happy birthday! I hope this year is kind to you.", "Another year of you is worth celebrating. Eat plenty cake."] },
  christmas: { title: "Merry Christmas!", label: "Christmas", theme: "leaf", ideas: ["Merry Christmas! Wishing you rest, good food and good company.", "May your Christmas be warm and your jollof never burn."] },
  love: { title: "With love", label: "Love", theme: "rose", ideas: ["You make ordinary days feel special.", "I like you more than I usually say out loud."] },
  friendship: { title: "To my friend", label: "Friendship", theme: "sky", ideas: ["Thank you for being the friend I can always call.", "Life is better with you in it."] },
  appreciation: { title: "Thank you!", label: "Thank you", theme: "marigold", ideas: ["What you did mattered to me. Thank you.", "I see how hard you work, and I appreciate you."] },
  congratulations: { title: "Big congrats!", label: "Congrats", theme: "blue", ideas: ["You did it! I'm so proud of you.", "This win is well deserved. Enjoy it."] },
  graduation: { title: "You graduated!", label: "Graduation", theme: "sky", ideas: ["All those late nights paid off. Congratulations, graduate!", "The next chapter is lucky to have you."] },
  wedding: { title: "To the happy couple", label: "Wedding", theme: "rose", ideas: ["Wishing you both a lifetime of laughter.", "Congratulations on finding your person."] },
  newyear: { title: "Happy New Year!", label: "New Year", theme: "blue", ideas: ["Happy New Year! May this one be gentle and generous to you.", "New year, same amazing you. I'm glad we made it."] },
  eid: { title: "Eid Mubarak!", label: "Eid", theme: "leaf", ideas: ["Eid Mubarak! May your home be full of joy and good food.", "Wishing you and your family peace and blessings this Eid."] },
} as const;
export type Occasion = keyof typeof OCCASIONS;
export const isOccasion = (v: unknown): v is Occasion => typeof v === "string" && Object.hasOwn(OCCASIONS, v);

// bg, ink, and two flat illustration colours
export const THEMES = {
  blue: { label: "Blue", bg: "#1f4fd8", ink: "#ffffff", a: "#ffd02b", b: "#cfe0ff" },
  marigold: { label: "Marigold", bg: "#ffb81c", ink: "#2b1a00", a: "#d8342c", b: "#fff1c9" },
  coral: { label: "Coral", bg: "#ff7a5c", ink: "#2d0b04", a: "#5a1fb0", b: "#ffe0d6" },
  rose: { label: "Rose", bg: "#ffc4d6", ink: "#4a0a24", a: "#d01c56", b: "#fff0f5" },
  sky: { label: "Sky", bg: "#a9dcff", ink: "#06283f", a: "#1746b8", b: "#ffffff" },
  leaf: { label: "Leaf", bg: "#0f5c43", ink: "#ffffff", a: "#ffcf4a", b: "#e5483d" },
} as const;
export type Theme = keyof typeof THEMES;
export const isTheme = (v: unknown): v is Theme => typeof v === "string" && Object.hasOwn(THEMES, v);

// Wishes a member can send to many people with one link: /@name/<key>. Each reader's name goes after "hello".
export const WISHES = {
  christmas: { hello: "Merry Christmas", label: "Merry Christmas", occasion: "christmas", text: "I'm grateful to have you in my life. I hope today brings you rest, good food and plenty of laughter." },
  newyear: { hello: "Happy New Year", label: "Happy New Year", occasion: "newyear", text: "Thank you for being part of my year. I pray the new one brings you good news, good health and more reasons to smile." },
  birthday: { hello: "Come celebrate with me", label: "It's my birthday", occasion: "birthday", text: "It's my birthday, and you're one of the people I'm thankful for. May your own joy never run dry!" },
  eid: { hello: "Eid Mubarak", label: "Eid Mubarak", occasion: "eid", text: "May your home be full of peace, joy and good food. Thank you for being good to me." },
  love: { hello: "You are loved", label: "You are loved", occasion: "love", text: "I don't say it enough, but you matter to me. I hope something beautiful finds you today." },
  thanks: { hello: "Thank you", label: "Thank you", occasion: "appreciation", text: "You showed up for me, and I haven't forgotten. May people show up for you the same way." },
  friend: { hello: "Hey, my friend", label: "To my friends", occasion: "friendship", text: "Life is sweeter with you in it. Take care of yourself today, and don't forget to rest." },
  smile: { hello: "This is for you", label: "Just to smile", occasion: "general", text: "No special reason. I only wanted you to know someone is thinking about you and wishing you well." },
} as const satisfies Record<string, { hello: string; label: string; occasion: Occasion; text: string }>;
export type Wish = keyof typeof WISHES;
export const isWish = (v: unknown): v is Wish => typeof v === "string" && Object.hasOwn(WISHES, v);

// Gifts go straight from the giver to the receiver. The app never holds or moves money.
export const GIFTS = {
  money: { label: "Money", hint: "Bank transfer", noun: "money" },
  airtime: { label: "Airtime", hint: "Recharge card or top-up", noun: "airtime" },
  data: { label: "Data", hint: "Internet bundle", noun: "data" },
} as const;
export type GiftKind = keyof typeof GIFTS;
export const isGiftKind = (v: unknown): v is GiftKind => typeof v === "string" && Object.hasOwn(GIFTS, v);
export const NETWORKS = ["MTN", "Airtel", "Glo", "T2 (9mobile)"] as const;
export const BANKS = ["Access Bank", "Ecobank", "FCMB", "Fidelity Bank", "First Bank", "GTBank", "Jaiz Bank", "Keystone Bank", "Kuda", "Moniepoint", "OPay", "PalmPay", "Polaris Bank", "Providus Bank", "Stanbic IBTC", "Sterling Bank", "UBA", "Union Bank", "Unity Bank", "Wema Bank (ALAT)", "Zenith Bank"];
export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

// What a member asks for when they share their link. The key travels in the link (?p=).
export const PROMPTS = {
  surprise: { text: "Send me a surprise", occasion: "general", theme: "blue" },
  nice: { text: "Say something nice about me", occasion: "appreciation", theme: "marigold" },
  birthday: { text: "Drop me a birthday wish", occasion: "birthday", theme: "coral" },
  christmas: { text: "Send me some Christmas love", occasion: "christmas", theme: "leaf" },
  untold: { text: "Tell me what you never said", occasion: "love", theme: "rose" },
  friends: { text: "What makes us good friends?", occasion: "friendship", theme: "sky" },
  hype: { text: "Hype me up today", occasion: "congratulations", theme: "blue" },
  advice: { text: "Give me your best advice", occasion: "graduation", theme: "marigold" },
} as const satisfies Record<string, { text: string; occasion: Occasion; theme: Theme }>;
export type Prompt = keyof typeof PROMPTS;
export const isPrompt = (v: unknown): v is Prompt => typeof v === "string" && Object.hasOwn(PROMPTS, v);

export const REPORT_REASONS = {
  harassment: "Harassment or bullying",
  threat: "Threat of harm",
  sexual: "Unwanted sexual content",
  impersonation: "Pretending to be someone else",
  spam: "Spam or scam",
  other: "Something else",
} as const;
export const isReason = (v: unknown): v is keyof typeof REPORT_REASONS => typeof v === "string" && Object.hasOwn(REPORT_REASONS, v);
