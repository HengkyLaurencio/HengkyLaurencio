// Copied from the portfolio's content/*.ts. Only figures stated there.
export const login = "HengkyLaurencio";

export const person = {
  name: "Hengky Laurencio",
  role: "Fullstack Developer",
  tagline: "I build backends, web apps and mobile apps that run in production.",
  short: "Backends, web and mobile apps.",
};

// Newest first. lane 0 = main. active branches stay open up to HEAD.
export const log = [
  { slug: "head", lane: 0, ref: "(HEAD -> main)", title: "open to opportunities", detail: "final-year Computer Science @ Universitas Tarumanagara, Jakarta", short: "final-year CS @ Untar, Jakarta", stat: ["3.96", "GPA"] },
  { slug: "mtm", lane: 1, status: "active", ref: "feat/mtm", title: "MTM Healthcare", detail: "platform from scratch: NestJS, Next.js, Flutter, Linux servers", short: "platform built from scratch", stat: ["19", "backend modules"] },
  { slug: "pharos", lane: 2, status: "active", ref: "feat/pharos", title: "Pharos Group", detail: "Django monolith -> FastAPI + Next.js, zero data loss", short: "Django -> FastAPI, 0 data loss", stat: ["100+", "bugs fixed"] },
  { slug: "spade", lane: 1, status: "merged", ref: "feat/spade", title: "Spade Production", detail: "company website: faster loads with SSR and code-splitting", short: "website: SSR, code-splitting" },
  { slug: "untar-assistant", lane: 1, status: "merged", ref: "teach/untar", title: "Lecturer Assistant", detail: "taught 10 classes in 9 courses", short: "10 classes in 9 courses", stat: ["400+", "students taught"] },
  { slug: "init", lane: 0, ref: "init", title: "Bachelor of Computer Science", detail: "git init, August 2023", short: "git init, August 2023" },
];

export const tags = ["ieee-paper-2026", "1st-competitive-programming-2025", "runner-up-android-2025", "gemastik-2024-2025"];

export const projects = [
  { slug: "soalnya", title: "Soalnya", badge: "IEEE", lines: ["textbook PDFs -> practice questions", "generate, validate, self-refine pipeline"], tech: "FastAPI · LangGraph · ChromaDB · Next.js" },
  { slug: "mtm-tracking", title: "MTM Tracking", badge: "WORK", lines: ["driver's phone -> live map with ETA", "background GPS, photo proof of delivery"], tech: "Flutter · Socket.IO · NestJS · Leaflet" },
  { slug: "berbagidec", title: "BerbagiDec", badge: "SDG 2", lines: ["surplus restaurant food, found nearby", "led a team of 4 as Scrum Master"], tech: "React Native · Express · PostgreSQL" },
  { slug: "duitdec", title: "DuitDec", lines: ["accounts, budgets and debts in one place", "controller / service / repository API"], tech: "Node.js · Express · PostgreSQL · Vite" },
  { slug: "godec", title: "GoDec", lines: ["bike and car rides on a live map", "wallet, promos and transit info"], tech: "Flutter · BLoC · Firebase" },
  { slug: "belidec", title: "BeliDec", lines: ["marketplace: anyone can open a shop", "cart, orders, reviews, admin panel"], tech: "Laravel · Blade · PostgreSQL" },
];
