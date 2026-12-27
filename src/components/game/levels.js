import { profile } from "@/data/profile";

// One section of the page is one level. Strings are plain text; objects are
// the bright words, which release a power-up when they break.
const b = (text, href) => ({ text, href });

export const levels = [
  {
    id: "hello",
    title: profile.name,
    text: [
      "I'm a backend engineer in New Delhi with five years in ", b("Node.js"), " and ", b("TypeScript"),
      ". I build ", b("payment systems"), ": wallets, payouts, and the checks that make sure money arrives exactly once.",
    ],
  },
  {
    id: "baanknet",
    title: "BAANKNET",
    text: [
      "The Government of India's auction platform for ", b("public sector banks", "https://baanknet.com"),
      ". I built its wallet and payout engine, which has paid out ", b("₹3,800 crore"),
      " with zero fund-loss incidents. Row locks and ", b("idempotency keys"), " keep any payout from happening twice.",
    ],
  },
  {
    id: "techjockey",
    title: "More at Techjockey",
    text: [
      "I re-architected BAANKNET for ", b("insolvency auctions", "https://ibbi.baanknet.com"),
      ", now 580+ auctions worth over ₹6,300 crore. Before that I led the company CRM from ", b("PHP to Node.js"),
      " and halved its page load time. I joined in 2024 and became ", b("SDE-2"), " in 2025.",
    ],
  },
  {
    id: "before",
    title: "Before that",
    text: [
      "Two and a half years at Oodles: ", b("Success.ai", "https://success.ai"),
      " and its AI email replies, withdrawals for a ", b("crypto exchange"),
      ", and smart contracts in Solidity. My first job was an internship, splitting search out of a ", b("Java monolith"), ".",
    ],
  },
  {
    id: "contact",
    title: "Say hello",
    text: [
      "My everyday tools are Kafka, MySQL, Redis, React and AWS. Write to me at ", b(profile.email, `mailto:${profile.email}`),
      ", or find me on ", b("LinkedIn", profile.linkedin), " and ", b("GitHub", profile.github), ".",
    ],
  },
];
