// Six sample questions of the mock kind, outside the pool and never loaded by the site.
const MOCK_SAMPLES = [];
MOCK_SAMPLES.push(
{ id: "sample-1", obj: "1.9", set: "sample", lv: 2, best: true, trap: false,
  q: "A risk in a university's enrollment process has sat in the register for months. The registrar's office runs enrollment, IT operates the systems and finance collects the fees, and each assumes another will act. What should the security manager do FIRST?",
  c: ["Have the registrar named as risk owner, with the others supporting",
      "Make the three department heads joint owners with their own actions",
      "Assign the risk to the IT director, who can fix the affected systems",
      "Escalate to senior leadership and ask them to choose an owner"],
  why: "A risk needs one accountable owner with authority over the affected business process. Others contribute, but ownership is not split.",
  no: ["Each department has work to do, but split ownership leaves nobody answerable for the whole risk.",
       "IT can carry out technical treatment, but it is not accountable for the enrollment process.",
       "Escalation is useful if ownership is refused, but the process has a natural owner who can be asked."] }
);
MOCK_SAMPLES.push(
{ id: "sample-2", obj: "2.6", set: "sample", lv: 2, best: true, trap: false,
  q: "An insurer is about to deploy data loss prevention on outbound email. Data owners have approved the rules, but the rules are untested against real traffic, and management insists that claim processing must not be interrupted. What should happen FIRST?",
  c: ["Run the rules in monitor-only mode and tune them before turning on blocking",
      "Turn on blocking for every rule and handle false alarms as staff report them",
      "Block only the claims department's messages, since it handles the most sensitive data",
      "Train all staff on the email rules and then enable blocking on a set date"],
  why: "Observing real traffic shows false positives before they can stop business, so blocking can be enabled with confidence.",
  no: ["Protects immediately, but untested rules may stop legitimate claim messages.",
       "Focuses on sensitive data, but puts untested blocking on the very process that must not stop.",
       "Awareness is valuable, but training does not show whether the rules wrongly match legitimate mail."] }
);
MOCK_SAMPLES.push(
{ id: "sample-4", obj: "4.1", set: "sample", lv: 2, best: true, trap: false,
  q: "A chemical plant's safety shutdown controllers share switches with the office network, separated by VLANs. A failure or compromise there could injure people, the controllers need no office data, and capital for new hardware is approved. Which design is BEST?",
  c: ["Move the safety controllers to their own physically separate network",
      "Keep the VLANs and add a firewall that denies all traffic between them",
      "Apply micro-segmentation policies around each safety controller on the shared switches",
      "Monitor the safety VLAN with an intrusion detection sensor tuned for control traffic"],
  why: "Where lives are at stake and no connectivity is needed, physical separation removes shared failure and attack paths.",
  no: ["Strict filtering blocks routed traffic, but the safety system still depends on shared switches and their configuration.",
       "Fine-grained policy limits lateral movement, but shared hardware remains a common point of failure.",
       "Detection adds valuable visibility, but does not separate the safety system from office risks."] }
);
