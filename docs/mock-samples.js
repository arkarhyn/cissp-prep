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
  q: "An insurer is about to add data loss prevention to outbound email. Data owners approved the rules after reviewing them on paper. Claim messages carry payment deadlines, and management will not accept delays to them. What should happen FIRST?",
  c: ["Run the rules in monitor-only mode on live mail and tune them before blocking",
      "Test the rules on sample messages written by the data owners, then turn on blocking",
      "Turn on blocking with a user override, and tune the rules from the reasons staff give",
      "Hold matched messages for rapid security review, and tune the rules from what is released"],
  why: "Observing real traffic shows false positives without touching delivery, so blocking can later be enabled with confidence.",
  no: ["Controlled testing catches obvious faults, but invented samples miss the variety of real claim mail.",
       "Work can continue, but users are still stopped and prompted, and can override real leaks while rules are unproven.",
       "Nothing risky leaves and mistakes get fixed, but every false match delays a message while it waits."] }
);
MOCK_SAMPLES.push(
{ id: "sample-3", obj: "3.6", set: "sample", lv: 2, best: true, trap: true,
  q: "A retailer's checkout service has failed twice this year because a certificate expired unnoticed. Each time, the engineer who installed it had changed teams. Certificates are issued by several departments. What is the BEST improvement?",
  c: ["Keep a central certificate inventory with accountable owners and managed renewal",
      "Add expiry alerts to the monitoring of each server that is known to hold a certificate",
      "Request certificates with the longest validity that the issuing authority will grant",
      "Replace the separate certificates with one wildcard certificate renewed by the network team"],
  why: "Outages from expiry are a key management lifecycle failure. Knowing every certificate and who owns it, with a renewal process, fixes the cause.",
  no: ["Alerts help for known servers, but miss unrecorded certificates and do not assign anyone to act.",
       "Longer validity makes renewals rarer and ownership easier to forget, while extending key exposure.",
       "One certificate is easier to track, but shares a private key widely and concentrates the failure."] }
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
MOCK_SAMPLES.push({ id: "sample-5", obj: "5.2", set: "sample", lv: 2, best: true, trap: false,
  q: "A school district can afford phishing-resistant security keys for only a small group this year. Its risk assessment says the worst loss would be an intruder wiping student records beyond any chance of recovery. Who should get keys FIRST?",
  c: ["Administrators of the directory and storage platforms",
      "Records office staff who can edit or delete student records",
      "Senior leaders who are frequently impersonated by email",
      "Payroll staff who can change where salaries are paid"],
  why: "Strong authentication should go first where a takeover could cause the loss the assessment ranks worst. Platform administrators can destroy data and the means of restoring it.",
  no: ["They can damage records through the application, but such changes can normally be restored from copies they do not control.",
       "Leaders are attractive targets, but their accounts usually cannot destroy data or the means of restoring it.",
       "Payroll takeover causes real financial harm, but it is not the loss ranked worst."] });
MOCK_SAMPLES.push({ id: "sample-6", obj: "6.2", set: "sample", lv: 2, best: true, trap: false,
  q: "A bank's testers must reproduce defects that appear only with realistic combinations of account data. They ask for a copy of the live customer database in the test environment, which has weaker access controls than production. What is BEST?",
  c: ["Provide masked data that preserves the formats and relationships the tests depend on",
      "Provide the live copy after raising the test environment to production level controls",
      "Provide randomly generated records that contain no information derived from customers",
      "Provide the live copy to named testers who sign confidentiality agreements, then delete it"],
  why: "Well masked data keeps the characteristics testing needs while removing the exposure of real customer information.",
  no: ["It protects the copy and keeps full realism, but it still spreads real data and costs far more.",
       "It carries the least privacy risk, but random records may not reproduce the realistic combinations behind the defects.",
       "It limits and records access, but agreements do not strengthen the weak environment holding real data."] });
