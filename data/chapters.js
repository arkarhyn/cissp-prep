/* The audiobook: Sybex (ISC)2 CISSP Official Study Guide, 9th edition.
 * Chapter titles and running times are from the Audible edition. The map from
 * chapters to objectives is our own, by topic; the 9th edition was written for
 * the 2021 outline, so objective ids here are the 2024 ones it covers best.
 * GAPS lists topics the 2024 outline added or expanded, which a 2021 book may
 * cover briefly or not at all. Each gap is a topic string from data/outline.js,
 * or "*" for an objective that is new as a whole. tools/check.mjs checks both. */
const BOOK = {
  title: "CISSP Official Study Guide, 9th edition",
  by: "Chapple, Stewart, Gibson",
  outline: "2021",
  intro: "2:20:10"
};

const CHAPTERS = [
  { n: 1,  len: "2:38:12", title: "Security Governance Through Principles and Policies", objs: ["1.2", "1.3", "1.6", "1.10", "1.11"] },
  { n: 2,  len: "4:33:43", title: "Personnel Security and Risk Management Concepts", objs: ["1.8", "1.9", "1.12"] },
  { n: 3,  len: "1:47:58", title: "Business Continuity Planning", objs: ["1.7"] },
  { n: 4,  len: "2:13:06", title: "Laws, Regulations, and Compliance", objs: ["1.4"] },
  { n: 5,  len: "2:32:43", title: "Protecting Security of Assets", objs: ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"] },
  { n: 6,  len: "2:27:56", title: "Cryptography and Symmetric Key Algorithms", objs: ["3.6"] },
  { n: 7,  len: "2:32:14", title: "PKI and Cryptographic Applications", objs: ["3.6", "3.7"] },
  { n: 8,  len: "2:37:18", title: "Principles of Security Models, Design, and Capabilities", objs: ["3.1", "3.2", "3.3", "3.4"] },
  { n: 9,  len: "6:22:59", title: "Security Vulnerabilities, Threats, and Countermeasures", objs: ["3.5"] },
  { n: 10, len: "3:04:46", title: "Physical Security Requirements", objs: ["3.8", "3.9", "7.14"] },
  { n: 11, len: "5:36:44", title: "Secure Network Architecture and Components", objs: ["4.1", "4.2"] },
  { n: 12, len: "3:37:29", title: "Secure Communications and Network Attacks", objs: ["4.3", "4.1"] },
  { n: 13, len: "2:28:01", title: "Managing Identity and Authentication", objs: ["5.1", "5.2", "5.3", "5.5"] },
  { n: 14, len: "2:59:13", title: "Controlling and Monitoring Access", objs: ["5.4", "5.6", "3.7"] },
  { n: 15, len: "1:54:53", title: "Security Assessment and Testing", objs: ["6.1", "6.2", "6.3", "6.4", "6.5"] },
  { n: 16, len: "2:13:20", title: "Managing Security Operations", objs: ["7.3", "7.4", "7.5", "7.8", "7.9", "7.15"] },
  { n: 17, len: "3:33:43", title: "Preventing and Responding to Incidents", objs: ["7.2", "7.6", "7.7"] },
  { n: 18, len: "2:41:59", title: "Disaster Recovery Planning", objs: ["7.10", "7.11", "7.12", "7.13"] },
  { n: 19, len: "1:44:09", title: "Investigations and Ethics", objs: ["1.1", "1.5", "7.1"] },
  { n: 20, len: "2:50:37", title: "Software Development Security", objs: ["8.1", "8.2", "8.3", "8.4", "3.10"] },
  { n: 21, len: "2:45:59", title: "Malicious Code and Application Attacks", objs: ["8.5", "7.7"] }
];

const GAPS = {
  "1.4": ["Privacy law: GDPR, CCPA, PIPL, POPIA"],
  "1.11": ["Silicon root of trust and physically unclonable functions", "Software bill of materials (SBOM)"],
  "1.12": ["Periodic content review (AI, blockchain, cryptocurrency)"],
  "3.1": ["Secure access service edge (SASE)"],
  "3.10": ["*"],
  "4.1": ["Transport architecture and planes", "Performance metrics", "Traffic flows: north-south, east-west", "Physical and logical segmentation", "Edge networks", "Network monitoring and management"],
  "4.3": ["Data communications (backhaul, satellite)", "Third-party connectivity"],
  "5.2": ["AAA, MFA and passwordless"],
  "5.4": ["Policy decision and enforcement points"],
  "5.5": ["Service account management"],
  "6.1": ["Location: on-premises, cloud, hybrid"],
  "6.5": ["Location: on-premises, cloud, hybrid"],
  "7.15": ["Training: insider threat, social media, MFA fatigue"]
};
