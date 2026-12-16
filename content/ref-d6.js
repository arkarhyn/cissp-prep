// Domain 6 refreshers. Original; see docs/CONTENT.md.
REFRESH["6.1"] = {
  key: [
    "Assessment strategy starts with objectives: what must be assured, to whom, and how often. Scope, depth and frequency follow risk, regulatory duty and business change, and management approves the plan.",
    "Internal assessments are cheaper and faster and know the environment well. Their weakness is independence: the people who built or run a control are poorly placed to judge it objectively.",
    "External assessments are performed by outside parties engaged by you. They add independence and fresh perspective, and their results carry more weight with regulators and customers.",
    "Third-party assessments cover your suppliers, or are done by providers on your behalf. You are still accountable for the risk a supplier introduces, so contracts should grant audit rights or require independent reports.",
    "Location changes what you may test. On-premises you control everything; in the cloud the shared responsibility model and provider rules set what you can test and what you must rely on the provider's evidence for.",
    "In hybrid environments, assess the connections and identity integration as well as each side separately.",
    "Validate the strategy itself: confirm coverage of critical assets, qualified testers, safe methods and a path from findings to remediation. Testing that nobody acts on is wasted effort."
  ],
  lens: "ISC2 wants a risk-based, management-approved program with the right independence for the audience. The manager chooses internal, external or third-party by who must rely on the result.",
  traps: [
    "Using only internal staff for results meant for regulators or customers: independence matters, so outside assessors carry more credibility.",
    "Scanning a cloud provider's platform to gain assurance: testing is limited by the contract and shared responsibility, so request independent reports and audit evidence instead.",
    "Assuming a supplier's risk is the supplier's problem: you remain accountable for data and services you outsource, so require assessment rights or attestations."
  ],
  memo: [
    "Internal: low cost, knowledge, less independence.",
    "External: independent, higher credibility, higher cost.",
    "Third-party: assessing suppliers or testing performed by providers.",
    "Cloud: provider rules and shared responsibility limit testing.",
    "Written approval and defined scope come before any test."
  ],
  src: ["sp800-115", "outline"]
};
REFRESH["6.2"] = {
  key: [
    "A vulnerability assessment identifies and ranks weaknesses, usually with scanners, without exploiting them. A penetration test goes further and attempts to exploit them to show real impact, under written authorization and rules of engagement.",
    "Red teams emulate attackers, blue teams defend and detect, and purple teaming has both share results openly so detection improves. The goal is better defense, not winning.",
    "Log reviews check that events are recorded, protected and examined for misuse. A control that nobody reviews offers little assurance.",
    "Synthetic transactions are scripted, simulated user actions that measure availability and behavior of a live service continuously.",
    "Code review and testing include manual review, static analysis (without running the code) and dynamic analysis (running it). Misuse case testing asks how a feature could be abused, not only used.",
    "Coverage analysis measures how much of the code, interfaces or assets your testing actually touches, revealing blind spots. Interface testing checks the APIs, user interfaces and system boundaries for correct and safe behavior.",
    "Breach and attack simulation automates attacker techniques to test controls continuously. Compliance checks compare the environment with a policy or standard, which is not the same as being secure.",
    "Testing carries risk: get authorization, define scope, schedule it and have a rollback or stop plan."
  ],
  lens: "ISC2 treats testing as a managed activity with written authorization, defined scope and results that feed risk decisions. The manager picks the technique that answers the assurance question at acceptable risk.",
  traps: [
    "Starting a test on verbal approval or without scope: written authorization and rules of engagement come first, even for internal testers.",
    "Equating a scan result with a penetration test: scanners identify possible weaknesses while exploitation shows what an attacker can actually reach.",
    "Treating compliance as security: passing a checklist shows alignment to a standard, not resistance to current threats."
  ],
  memo: [
    "Vulnerability assessment: find and rank. Penetration test: exploit with permission.",
    "Red attacks, blue defends, purple shares.",
    "Static analysis reads code; dynamic analysis runs it.",
    "Synthetic transactions: scripted user actions against a live service.",
    "Coverage analysis shows what testing missed."
  ],
  src: ["sp800-115", "owasp-asvs"]
};
REFRESH["6.3"] = {
  key: [
    "Security process data is the evidence that controls operate. It comes from technical sources (logs, scans, configuration) and administrative ones (approvals, training records, review minutes).",
    "Account management data shows joiner, mover and leaver handling, privileged account counts and the results of access reviews. Dormant or orphaned accounts are a leading signal of process failure.",
    "Management review and approval show that leaders examine risk, accept residual risk and direct improvement. Recorded decisions are the evidence.",
    "Key performance indicators (KPIs) show how well a process performs; key risk indicators (KRIs) give early warning that risk exposure is rising. Choose measures that connect to business objectives and can be repeated.",
    "Backup verification means test restores, not just job success messages. A backup that cannot be restored is not a control.",
    "Training and awareness data (completion, test and phishing results, trends) shows whether people behavior is changing.",
    "Disaster recovery and business continuity data comes from exercises and tests: recovery times achieved against objectives, gaps found and fixes tracked.",
    "Data must be accurate, timely and traceable to a source, or leaders will make decisions from false comfort."
  ],
  lens: "ISC2 wants measurement that proves controls work and informs management decisions. The manager asks what evidence would convince an auditor, and collects it routinely rather than just before an audit.",
  traps: [
    "Accepting a green backup dashboard as proof: only a successful restore test shows the backups are usable.",
    "Reporting activity counts such as scans run: measures should show outcomes against objectives, like time to remediate or recovery time achieved.",
    "Treating training completion as effective awareness: completion shows attendance, so test behavior with exercises and track trends."
  ],
  memo: [
    "KPI: how well a process performs. KRI: early warning of rising risk.",
    "Verify backups by restoring them.",
    "Evidence: technical (logs, scans) and administrative (approvals, records).",
    "Exercise results compare achieved recovery to objectives.",
    "Good metrics are repeatable, accurate and tied to business goals."
  ],
  src: ["sp800-100", "sp800-34"]
};
REFRESH["6.4"] = {
  key: [
    "Raw test output is not a result. Analysis validates findings (removing false positives), removes duplicates, groups related issues and rates them by exploitability, asset value and business impact.",
    "Reports must fit the audience: executives need business risk, decisions and cost in plain language; technical teams need reproducible detail and fix guidance.",
    "Remediation assigns each finding an owner, a priority and a due date by risk. After the fix, retest to confirm the weakness is actually closed.",
    "Exception handling is for findings that cannot be fixed now. A formal exception records the business reason, the compensating controls, the risk owner's approval, an expiry and a review date.",
    "Residual risk after remediation or exception is accepted only by the accountable business owner, never by the tester or the security team on their own.",
    "Ethical (responsible) disclosure means reporting a vulnerability privately to the affected party, allowing reasonable time to fix, and avoiding exploitation or public release of details that would harm users.",
    "Report truthfully and completely. Findings are never hidden, softened or removed at the request of the people responsible for the area.",
    "Protect the report: it is a roadmap to your weaknesses, so limit distribution and store it securely."
  ],
  lens: "ISC2 expects honest, audience-appropriate reporting and decisions on risk made by the people who own it. The manager turns findings into prioritized, owned and verified actions, and documents every exception.",
  traps: [
    "Patching immediately regardless of business impact: findings are prioritized by risk, and a fragile system may need a documented exception and compensating controls instead.",
    "Sending the full technical scan output to executives: they need risk, impact and a decision, while engineers need the detail.",
    "Leaving out an embarrassing finding when asked: integrity and the ISC2 Code of Ethics require complete and honest reporting."
  ],
  memo: [
    "Validate, deduplicate, prioritize, assign, fix, retest.",
    "Exception = documented reason, compensating control, owner approval, expiry.",
    "Risk acceptance belongs to the accountable business owner.",
    "Ethical disclosure: private first, time to fix, no harm.",
    "Tailor the report to the audience."
  ],
  src: ["sp800-115", "isc2-ethics"]
};
REFRESH["6.5"] = {
  key: [
    "An audit is a structured, evidence-based examination of controls against criteria such as policy, standards or law. It is planned, scoped, evidenced, reported and followed up.",
    "Internal audit is organizationally independent from the areas it examines and reports to senior leadership or an audit committee, not to the managers it audits.",
    "External audits are done by outside firms or regulators, either as required by law or contract or engaged for credibility. Third-party audits cover suppliers and are often delivered as reports you review.",
    "SOC 1 reports address controls relevant to financial reporting. SOC 2 reports address security, availability, processing integrity, confidentiality and privacy criteria. SOC 3 is a general-use summary.",
    "A Type 1 report describes the design of controls at a point in time. A Type 2 report also tests operating effectiveness over a period, so it gives the most assurance.",
    "When reading a SOC report, check the scope, the period covered, the exceptions noted and the complementary user entity controls that you must supply yourself.",
    "Location matters: auditing cloud services usually relies on provider reports and contractual audit rights, while on-premises audits allow direct inspection.",
    "Auditors need independence, objectivity, professional competence, and access. Findings go to management with recommendations, and management owns the response."
  ],
  lens: "ISC2 values independence and truthful reporting above convenience. The manager supports the audit, supplies evidence, owns the response and never pressures auditors or alters findings.",
  traps: [
    "Accepting a Type 1 report as evidence that controls worked all year: only a Type 2 report tests operation over a period.",
    "Assuming the SOC report covers everything: it covers only the described scope and period, and your own responsibilities remain.",
    "Letting the audited team edit or suppress findings: independence is lost, so management responds to findings but does not change them."
  ],
  memo: [
    "SOC 1: financial reporting controls. SOC 2: trust services criteria. SOC 3: public summary.",
    "Type 1: design at a date. Type 2: operating effectiveness over a period.",
    "Internal audit reports to senior leadership or audit committee.",
    "Audit cycle: plan, scope, evidence, report, follow up.",
    "Complementary user entity controls are your job."
  ],
  src: ["sp800-53", "sp800-115"]
};
