// Single source of truth for every view (lamp, tin, game), the JSON-LD,
// the sitemap and llms.txt. Edit facts here and all of them update.

export const profile = {
  name: "Vishal Prajapati",
  firstName: "Vishal",
  role: "Software Development Engineer 2",
  headline: "Backend engineer for payments and distributed systems",
  company: { name: "Techjockey Infotech", url: "https://techjockey.com" },
  location: "New Delhi, India",
  email: "vishalp3212890@gmail.com",
  linkedin: "https://linkedin.com/in/vishalprajapati18",
  github: "https://github.com/vishalprajapati18",
  yearsFrom: 2022,
  description:
    "Vishal Prajapati is a backend engineer in New Delhi with 5 years in Node.js, TypeScript and Kafka. Vishal built the wallet and payments behind BAANKNET, India's bank e-auction platform.",
};

export const about = [
  "I'm a backend engineer. For the last five years I've built systems in Node.js and TypeScript, and most of what I do now involves money moving between banks, wallets and people who would very much like it to arrive exactly once.",
  "At Techjockey I'm a core engineer on BAANKNET, the Government of India's e-auction platform for public sector banks. I helped take it from the first commit to production, and I built its wallet, payments, login, KYC and notification services.",
  "I started out in Java, spent about a year and a half on smart contracts and crypto products, then moved to backend on purpose. Designing reliable systems is the work I enjoy most.",
];

export const projects = [
  {
    id: "baanknet",
    no: "01",
    name: "BAANKNET",
    kind: "Payments, GovTech",
    when: "2025 to now",
    url: "https://baanknet.com",
    line: "The Government of India's e-auction platform for public sector banks.",
    summary:
      "Banks use BAANKNET to auction property and vehicles recovered from loans. More than 2.3 lakh bidders and 70 banks and financial institutions are on it, with over ₹19,000 crore in auction volume so far.",
    points: [
      "Designed and built the wallet and payout engine on Razorpay and Indian Bank APIs: top-ups, earnest money deposits, refunds, NEFT and virtual-account webhooks.",
      "Stopped duplicate payouts and race conditions with ACID transactions, row-level locking and idempotency keys. Payouts have passed ₹3,800 crore with zero fund-loss incidents.",
      "Built Kafka consumers with dead-letter queues, retries and alerting, including a notification service that sends 20,000+ emails a day.",
      "Built login (OTP and biometric), role-based access, eKYC and vehicle-registration checks, and worked through the government's STQC security audits.",
      "Owned the property onboarding service behind 200,000+ listings, and published the internal npm package that all 10+ services use.",
    ],
    stack: ["Node.js", "TypeScript", "MySQL", "Kafka", "Redis", "Next.js", "Docker", "AWS"],
  },
  {
    id: "ibbi",
    no: "02",
    name: "IBBI e-Auction",
    kind: "Insolvency auctions",
    when: "Techjockey",
    url: "https://ibbi.baanknet.com",
    line: "BAANKNET, re-architected for insolvency and liquidation auctions.",
    summary:
      "A version of BAANKNET for auctions under the Insolvency and Bankruptcy Board of India. It has run 580+ auctions worth more than ₹6,300 crore.",
    points: [
      "Re-architected the BAANKNET microservices for the insolvency domain and deployed them to production.",
      "Built wallet flows that forfeit deposits to auctioneer accounts and re-initiate failed remittances through dead-letter recovery.",
      "Built single sign-on for insolvency professionals, with IP allowlisting and encrypted payloads.",
      "Built the non-compliance tracking module and sped up slow MySQL reporting queries.",
    ],
    stack: ["Node.js", "TypeScript", "MySQL", "Kafka", "SSO"],
  },
  {
    id: "crm",
    no: "03",
    name: "Techjockey CRM",
    kind: "Legacy migration",
    when: "2024 to 2025",
    line: "Moving an internal CRM from PHP to Node.js and React.",
    summary:
      "The internal CRM that 50+ people at Techjockey work in every day. I led its migration off a legacy PHP system.",
    points: [
      "Led the move from PHP to Node.js and React, which improved UX by 40% and cut server costs by 20%.",
      "Turned a multi-page app into a single-page one and cut page load time by 50%.",
      "Moved background jobs from Gearman to RabbitMQ.",
      "Connected ClickUp to the CRM, so creating a task takes 30% less time.",
    ],
    stack: ["Node.js", "React", "RabbitMQ", "MySQL"],
  },
  {
    id: "success-ai",
    no: "04",
    name: "Success.ai",
    kind: "AI, B2B SaaS",
    when: "Oodles",
    url: "https://success.ai",
    line: "Cold email outreach that writes its own replies.",
    summary:
      "An outreach platform covering email warmup, lead discovery and campaigns at scale.",
    points: [
      "Built the cold email engine: scheduling, personalised templates, batch sending, and delivery and reply tracking.",
      "Used the OpenAI API to write context-aware replies to prospects.",
      "Connected RocketReach for lead discovery, and built login and registration.",
    ],
    stack: ["Node.js", "Express", "React", "MongoDB", "OpenAI API"],
  },
  {
    id: "bluechain",
    no: "05",
    name: "Bluechain",
    kind: "Crypto exchange",
    when: "Oodles",
    line: "A centralised exchange with 300+ cryptocurrencies.",
    summary:
      "Live market data and trading through OKX APIs, with bot trading and a fiat gateway.",
    points: [
      "Built the withdrawal module: requests, approval workflows, status tracking and retries for failed transfers.",
      "Worked on security with 2FA and authenticator-app support.",
    ],
    stack: ["Node.js", "Express", "React", "MongoDB", "Docker"],
  },
  {
    id: "misterz",
    no: "06",
    name: "MisterZ",
    kind: "ICO platform",
    when: "Jan to Jun 2023",
    line: "Token projects list, people invest, auditors vote.",
    summary:
      "An ICO platform where ERC20 projects list themselves, users invest in them, and auditors review and vote on each one.",
    points: [
      "Built on NestJS and React in TypeScript.",
      "Part of a wider run of blockchain work: ERC20, ERC721 and staking contracts in Solidity, tested and deployed with Hardhat to Ethereum, Polygon and Binance Smart Chain.",
    ],
    stack: ["TypeScript", "NestJS", "React", "MongoDB"],
  },
  {
    id: "discord-bot",
    no: "07",
    name: "Discord quest bot",
    kind: "Community bot",
    when: "Jan to Feb 2023",
    url: "https://github.com/vishalprajapati18/discord-bot",
    line: "Finish a quest, earn tokens.",
    summary:
      "Admins set quests and Twitter tasks for a Discord community, and members earn tokens for finishing them.",
    points: [
      "Grants rewards automatically from reactions, roles and NFT holdings.",
      "The source is on GitHub.",
    ],
    stack: ["JavaScript", "discord.js", "MongoDB"],
  },
  {
    id: "resume-to-portfolio",
    no: "08",
    name: "ResumeToPortfolio",
    kind: "Personal project",
    when: "never launched",
    line: "Upload a resume, get a website.",
    summary:
      "A personal project that turns an uploaded resume into a portfolio site. I built it but never launched it.",
    points: [
      "Uses AI parsing to turn a resume into structured JSON.",
      "Takes Razorpay payments for paid plans, with feature-based access control.",
    ],
    stack: ["TypeScript", "NestJS", "MongoDB", "React", "Nginx"],
  },
];

export const journey = [
  {
    id: "techjockey",
    company: "Techjockey Infotech",
    place: "New Delhi",
    title: "Software Development Engineer 2",
    dates: "May 2024 to now",
    note: "Joined as SDE-1, promoted to SDE-2 in April 2025",
    text: "I started on the internal CRM, then moved to BAANKNET and later adapted it for IBBI. Alongside the code I lead system design discussions, review the backend team's pull requests, mentor junior engineers and own production releases.",
  },
  {
    id: "oodles",
    company: "Oodles Technologies",
    place: "Gurugram",
    title: "Software Engineer",
    dates: "January 2022 to May 2024",
    note: "10+ server-side applications for clients",
    text: "Client work in Express, NestJS, MongoDB and React. The first year and a half was mostly blockchain. After that came B2B SaaS and performance work: a 70% gain in API performance from better data models and aggregation pipelines, and database query times halved with Redis caching.",
  },
  {
    id: "deldure",
    company: "Deldure.com",
    place: "Remote",
    title: "Software Engineer Intern",
    dates: "September to December 2021",
    note: "Java and Spring Boot",
    text: "Pulled the search module out of a monolithic Java application and turned it into its own Spring Boot service. Splitting modules out this way made the site 20% faster.",
  },
];

export const education = {
  degree: "Bachelor of Computer Applications",
  school: "Manipal University Jaipur",
  dates: "2023 to 2026",
  note: "CGPA 7.71, completed while working full-time",
};

export const toolkit = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "SQL"] },
  { group: "Backend", items: ["Node.js", "Express", "NestJS", "Kafka", "RabbitMQ", "Redis", "Microservices"] },
  { group: "Data", items: ["MySQL", "Sequelize", "MongoDB"] },
  { group: "Frontend", items: ["React", "Next.js", "Redux Toolkit", "Tailwind CSS"] },
  { group: "Cloud", items: ["AWS", "Docker", "Prometheus"] },
  { group: "Security", items: ["JWT", "SSO", "RBAC", "AES-256 and RSA", "eKYC"] },
  { group: "AI coding agents", items: ["Claude Code", "Gemini", "GitHub Copilot"] },
];
export const familiar = ["Java", "Spring Boot", "Solidity", "PHP", "PostgreSQL", "Nginx"];
export const learning = ["Go", "RAG and vector search", "change data capture"];

export const figures = [
  { label: "Daily transaction volume", value: "₹20 Cr+" },
  { label: "Total payouts", value: "₹3,800 Cr+" },
  { label: "Fund-loss incidents", value: "0" },
  { label: "Registered bidders", value: "2.3 lakh+" },
  { label: "Properties listed", value: "200,000+" },
  { label: "Emails sent per day", value: "20,000+" },
];
