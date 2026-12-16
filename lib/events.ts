export interface EventItem {
  slug: string;
  month: string;
  day: string;
  title: string;
  location: string;
  time: string;
  category: string;
  description: string;
  highlights: string[];
  registerUrl: string;
}

export const EVENTS_DATA: EventItem[] = [
  {
    slug: "gdg-open-day",
    month: "AUG",
    day: "04",
    title: "GDG Open Day",
    location: "Nethaji Auditorium",
    time: "All Day",
    category: "Flagship Open-House",
    description:
      "GDG Open Day is ATOM Robotics Club's flagship open-house event where curious minds get a first-hand look at ongoing projects, live demos, and the vibrant culture of the club. Interact with current members, explore our three pillars — AIoT, Robotics & Automation, and Cloud & Infrastructure — and figure out where you fit in. Whether you're a beginner or an experienced builder, this day is designed to inspire and onboard the next wave of innovators.",
    highlights: [
      "Live robotics & AI project demos",
      "Meet current core team & leads",
      "In-depth pillar overviews & tech tracks",
      "Interactive Q&A & recruitment info",
    ],
    registerUrl: "https://forms.gle/atomrobotics",
  },
  {
    slug: "game-arcade",
    month: "AUG",
    day: "28",
    title: "Game Arcade",
    location: "Kasturba Hall",
    time: "All Day",
    category: "Gaming & Community",
    description:
      "Game Arcade is a fun-filled inter-club gaming extravaganza organised by ATOM Robotics Club. Compete in classic and retro arcade-style games, participate in team challenges, and win exciting prizes. A perfect way to unwind, network with peers from different departments, and experience the lighter side of the tech club ecosystem.",
    highlights: [
      "Team & solo game tournaments",
      "Exciting prize pool & club swag",
      "Open to all departments & batches",
      "Snacks, music & networking zones",
    ],
    registerUrl: "https://forms.gle/atomrobotics-arcade",
  },
  {
    slug: "web2-web3-hackathon",
    month: "SEP",
    day: "11",
    title: "Web2 + Web3 Hackathon",
    location: "Nethaji Auditorium",
    time: "10:00 AM",
    category: "24h Hackathon",
    description:
      "A 24-hour hackathon bridging the gap between traditional web development and blockchain technology. Build full-stack Web2 apps, decentralised Web3 dApps, or hybrid solutions. Mentors from industry will guide your team, and top teams get a chance to present to a panel of expert judges. Prizes, swag, and internship referrals await the best builders.",
    highlights: [
      "24-hour non-stop build sprint",
      "Dual tracks: Web2 Full-Stack & Web3 dApps",
      "Hands-on mentorship from industry experts",
      "Cash prizes, trophies & internship referrals",
    ],
    registerUrl: "https://forms.gle/atomrobotics-hackathon",
  },
  {
    slug: "figma-workshop",
    month: "SEP",
    day: "18",
    title: "Figma Workshop",
    location: "Nethaji Auditorium",
    time: "All Day",
    category: "UI/UX Masterclass",
    description:
      "A hands-on, beginner-friendly UI/UX design workshop using Figma. Learn the fundamentals of design systems, component libraries, auto-layout, and prototyping. By the end of the day you will have designed and prototyped a complete mobile app interface. No prior design experience required — just bring your laptop and curiosity.",
    highlights: [
      "Figma fundamentals & shortcuts",
      "Design systems, tokens & components",
      "Live prototyping & micro-interaction challenge",
      "Verified Certificate of Participation",
    ],
    registerUrl: "https://forms.gle/atomrobotics-figma",
  },
  {
    slug: "ai-product-management-summit",
    month: "OCT",
    day: "05",
    title: "AI Product Management Summit",
    location: "Nethaji Auditorium",
    time: "10:00 AM",
    category: "Keynotes & Panel",
    description:
      "Bringing together AI enthusiasts, student entrepreneurs, and product thinkers, this summit explores how AI is reshaping product management. Hear from guest speakers, participate in workshops on roadmapping AI-powered products, and pitch your AI product idea to a panel. Ideal for anyone interested in the intersection of technology, strategy, and user experience.",
    highlights: [
      "Keynote sessions with AI product leaders",
      "Hands-on AI product roadmapping workshop",
      "Live pitch competition with judges",
      "Networking dinner & 1-on-1 mentor access",
    ],
    registerUrl: "https://forms.gle/atomrobotics-aipm",
  },
  {
    slug: "flutter-wars",
    month: "OCT",
    day: "12",
    title: "Flutter Wars",
    location: "Nethaji Auditorium",
    time: "10:00 AM",
    category: "App Dev Challenge",
    description:
      "Flutter Wars is a competitive app-building contest where teams race to develop the best cross-platform mobile application using Flutter & Dart within a set time limit. Whether your app solves a real-world problem or showcases stunning UI animations, all that matters is creativity and execution. Judged on design, functionality, and presentation.",
    highlights: [
      "Cross-platform app development challenge",
      "Flutter & Dart focused code sprint",
      "Time-boxed hack with live scoring",
      "Prizes for Best UI and Best Functional App",
    ],
    registerUrl: "https://forms.gle/atomrobotics-flutter",
  },
  {
    slug: "algo-wars",
    month: "OCT",
    day: "20",
    title: "Algo Wars",
    location: "Nethaji Auditorium",
    time: "10:00 AM",
    category: "Competitive Coding",
    description:
      "Algo Wars is ATOM Robotics Club's competitive programming event. Tackle a curated set of algorithmic challenges ranging from data structures and dynamic programming to graph theory and combinatorics. Compete individually or in pairs, race the clock, and climb the leaderboard. Top performers will be recognised with prizes and featured in club publications.",
    highlights: [
      "Curated challenges across all difficulty tiers",
      "Live real-time leaderboard & test runner",
      "Solo & pair participation options",
      "Prizes, certificates & hall-of-fame badges",
    ],
    registerUrl: "https://forms.gle/atomrobotics-algo",
  },
];
