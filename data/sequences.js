// Sequence drills: processes whose order ISC2 expects you to know. Original wording; see docs/CONTENT.md.
// steps are in the right order. s = the step's name (the tile), d = what happens in it (the clue in Guided).
const SEQUENCES = [
{ id: "incident", obj: "7.6", title: "Incident management", src: "outline",
  note: "The ISC2 order. The classic NIST model groups the same work into four phases, so read which one a question is using.",
  steps: [
    { s: "Detection", d: "Notice the event and confirm it really is an incident." },
    { s: "Response", d: "Call in the team and work out what happened and how far it reaches." },
    { s: "Mitigation", d: "Limit the damage now, such as by isolating the affected systems." },
    { s: "Reporting", d: "Tell management, and any outside parties the law or a contract requires." },
    { s: "Recovery", d: "Return the affected systems to normal operation." },
    { s: "Remediation", d: "Fix the root cause afterward so the same incident cannot happen again." },
    { s: "Lessons learned", d: "Review how the incident was handled and improve the plan." }
  ] },
{ id: "volatility", obj: "7.1", title: "Order of volatility", src: "rfc3227",
  note: "Collect what disappears soonest first. This is the order in RFC 3227.",
  steps: [
    { s: "CPU registers and cache", d: "Changes with nearly every instruction the processor runs." },
    { s: "Memory, process table, network state", d: "Held in RAM: what is running and what is connected. Gone at power off." },
    { s: "Temporary file systems", d: "Scratch space the system may overwrite or clear at restart." },
    { s: "Disk", d: "Survives a power off, but normal use keeps changing it." },
    { s: "Remote logs and monitoring data", d: "Already copied to another system, so it outlives this one." },
    { s: "Physical configuration and topology", d: "How things are cabled and connected. Rarely changes." },
    { s: "Archival media", d: "Backups and write-once copies, kept for the long term." }
  ] },
{ id: "rmf", obj: "1.9", title: "NIST Risk Management Framework", src: "sp800-37",
  note: "Seven steps in SP 800-37 Revision 2, which added Prepare at the front.",
  steps: [
    { s: "Prepare", d: "Set roles, risk strategy and context before starting on a system." },
    { s: "Categorize", d: "Rate the system and its information by the impact of a loss." },
    { s: "Select", d: "Choose a control baseline and tailor it to the risk." },
    { s: "Implement", d: "Put the controls in place and document how they work." },
    { s: "Assess", d: "Test whether the controls work as intended." },
    { s: "Authorize", d: "A senior official accepts the risk and approves operation." },
    { s: "Monitor", d: "Track controls, changes and risk for as long as the system runs." }
  ] }
];
