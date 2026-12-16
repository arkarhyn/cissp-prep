// Domain 7 refreshers, objectives 7.1 to 7.8. Original; see docs/CONTENT.md.
REFRESH["7.1"] = {
  key: [
    "An investigation has a purpose: administrative (policy), criminal, civil or regulatory. The type sets the standard of proof and who leads. Criminal matters involve law enforcement; internal matters usually involve HR and legal.",
    "Preserve evidence before analysing it. Capture volatile data first (memory, running processes, network connections), then disk, because volatile data disappears at power off.",
    "Work on a forensic copy made with a write blocker, and verify it against the original with a cryptographic hash. The original stays sealed and untouched.",
    "Chain of custody records who held the evidence, when, where and why, from collection to disposal. A gap in the record weakens admissibility.",
    "Document everything as you go: actions, times, tools, findings. The report must be factual, repeatable by another examiner, and written for its audience (executives, legal, technical).",
    "Evidence must be relevant, reliable and properly obtained to be admissible. Seizing evidence without authority, or by an untrained person altering it, can make it useless.",
    "Artifacts exist on computers (file system, registry, browser history, deleted files), networks (flow records, packet captures, logs), mobile devices (messages, location, app data) and in cloud services.",
    "Investigative techniques include interviews, interrogation, log and timeline analysis, and surveillance, always within law, policy and privacy limits. Involve legal counsel early."
  ],
  lens: "ISC2 treats investigation as a controlled legal and procedural activity, not a technical hunt. The manager protects the evidence, brings in the right authority, and keeps the record clean.",
  traps: [
    "Logging in to look around the suspect system. It changes timestamps and state and taints the evidence; secure it and hand it to the trained examiner.",
    "Powering the machine off right away to be safe. Volatile evidence is lost; follow the order of volatility and the incident procedures.",
    "Analysing the original media. Examiners work on verified forensic copies, so the original remains unchanged."
  ],
  memo: [
    "Order of volatility: registers and cache, memory, network state, running processes, disk, remote logs, archives.",
    "Evidence handling: identify, preserve, collect, examine, analyze, report.",
    "Chain of custody: who, what, when, where, why, for every transfer.",
    "Forensic copy plus matching hash proves the copy equals the original.",
    "Admissible evidence is relevant, reliable and legally obtained."
  ],
  src: ["sp800-86"]
};

REFRESH["7.2"] = {
  key: [
    "An IDS detects and alerts; an IPS sits inline and can block. Network-based sensors watch traffic, host-based ones watch a single system. Detection uses signatures, behavior or anomalies.",
    "A SIEM collects, normalizes and correlates logs from many sources, giving one view for alerting, investigation and compliance reporting.",
    "Monitoring is continuous, and it needs tuning. Rules and thresholds are adjusted against baselines so that analysts see real events instead of noise.",
    "Egress monitoring watches traffic leaving the organization for data exfiltration, command-and-control traffic and policy violations. Data loss prevention is a common tool here.",
    "Log management covers generation, central collection, protection, retention and review. Logs need synchronized time, integrity protection, restricted access and a defined retention period.",
    "Threat intelligence supplies information about adversaries and their methods. Threat hunting is proactive: analysts search for activity that automated detection missed, starting from a hypothesis.",
    "UEBA (user and entity behavior analytics) baselines normal behavior for users and devices and flags deviations, which helps find insider threats and stolen credentials.",
    "Monitoring must respect privacy law and policy. Users are told through policy and banners that monitoring occurs."
  ],
  lens: "ISC2 sees monitoring as a managed, ongoing process that supports detection and accountability. The manager asks whether logs are complete, protected, retained and actually reviewed.",
  traps: [
    "Turning off noisy alerts. This creates blind spots; tune rules and prioritize by asset risk instead.",
    "Treating a SIEM as a purchase that solves detection. It only helps if the right sources feed it and people tune and act on it.",
    "Keeping logs on the same system they describe. An attacker with access can edit them; send copies to protected central storage."
  ],
  memo: [
    "IDS detects, IPS prevents (inline).",
    "Detection methods: signature, anomaly or behavior, heuristic.",
    "Log life cycle: generate, collect, store, protect, analyze, retain, dispose.",
    "False positive: alert with no real event. False negative: real event, no alert.",
    "Hunting is proactive and hypothesis driven; monitoring is continuous and rule driven."
  ],
  src: ["sp800-92"]
};

REFRESH["7.3"] = {
  key: [
    "Configuration management (CM) keeps systems in a known, approved, documented state, and controls how that state changes.",
    "A baseline is an approved reference configuration. Builds start from it, and changes and audits are measured against it.",
    "Provisioning is creating and configuring resources (accounts, servers, cloud assets) in a standard, authorized way, ideally from hardened images or templates.",
    "Automation, including infrastructure as code, makes builds repeatable, reduces manual error, and lets drift from the baseline be detected and corrected.",
    "A configuration item (CI) is anything under CM control. A configuration management database or inventory records the CIs and their relationships.",
    "Changes to baselines go through change management. CM and change management work together: CM records the state, change management authorizes movement.",
    "Hardening removes unneeded services, accounts and software, and applies secure settings to the baseline."
  ],
  lens: "ISC2 wants consistency and control: every system built from an approved baseline, every deviation detected and either approved or fixed. The manager prefers automation to heroics.",
  traps: [
    "Fixing drift by hand server by server. It never ends; correct the build process and automate enforcement.",
    "Treating the baseline as a one-time document. It must be maintained as threats and the business change, through change control.",
    "Giving admins freedom to tweak production for speed. Unapproved changes undermine both security and reliability."
  ],
  memo: [
    "CM cycle: identify, baseline, control changes, account for status, audit.",
    "Baseline = approved standard configuration.",
    "Drift = deviation from the baseline.",
    "Golden image = hardened, approved build template.",
    "Automation brings consistency, speed and an audit trail."
  ],
  src: ["sp800-53"]
};

REFRESH["7.4"] = {
  key: [
    "Need to know limits access to the information a person requires for their duties. Least privilege limits the rights and permissions to the minimum needed to do the job. They work together.",
    "Segregation of duties splits a sensitive process among several people so that no one can complete fraud or an error alone. Separation prevents it; collusion is the remaining risk.",
    "Privileged accounts (administrators, service and emergency accounts) get extra control: individual accountability, just-in-time or time-limited elevation, vaulting, strong authentication and session logging.",
    "Job rotation moves people between roles so that irregularities are more likely to be found. Mandatory vacation works the same way: someone else covers the role and may spot problems.",
    "Dual control and split knowledge require two or more people to act together or to each know part of a secret.",
    "A service level agreement (SLA) sets measurable service expectations (availability, response and recovery times) between a provider and a customer, with remedies when it is missed.",
    "Where full separation is impractical (a small team), use compensating controls such as increased logging and independent review."
  ],
  lens: "ISC2 starts from the premise that people make mistakes and some will abuse trust. Controls are designed so that no single person is a single point of failure or fraud.",
  traps: [
    "Granting broad access to save time and trusting staff to behave. Least privilege is a baseline control, not an insult.",
    "Assuming segregation of duties stops collusion. It raises the cost and risk of fraud; it does not remove it.",
    "Writing an SLA with vague terms. Measurable targets and remedies are what make it enforceable."
  ],
  memo: [
    "Need to know = information. Least privilege = permissions.",
    "Separation of duties: split a task so one person cannot finish a fraud alone.",
    "Job rotation and mandatory vacation detect fraud.",
    "Dual control: two people act. Split knowledge: each knows part.",
    "Privileged account controls: vault, time limit, log, review."
  ],
  src: ["sp800-53"]
};

REFRESH["7.5"] = {
  key: [
    "Media management covers the full life of storage media: marking, handling, access control, storage, transport, sanitization and destruction. Treat media according to the sensitivity of its data.",
    "Label media by classification, store it in controlled locations, track it with an inventory, and log its movement and transport.",
    "NIST SP 800-88 defines three sanitization levels: clear (logical techniques against simple recovery), purge (makes recovery infeasible even with laboratory techniques, often leaving the media reusable) and destroy (the media cannot be used again).",
    "Choose the level from the data's sensitivity and what happens to the media next. Verify the sanitization and record it.",
    "Cryptographic erase sanitizes encrypted media by destroying the keys. It depends on strong encryption having been used from the start.",
    "Data at rest is protected with encryption, access control and physical security. Data in transit is protected with encryption in the channel (such as TLS or VPN) and integrity checks.",
    "Remnants matter: data remanence is residual data after deletion. Simple deletion or formatting does not remove it."
  ],
  lens: "ISC2 asks the manager to protect data wherever it is, through its whole life, and to prove disposal happened. Policy and records matter as much as the technique.",
  traps: [
    "Deleting or formatting a drive before disposal. The data remains; use an approved sanitization method.",
    "Choosing the strongest method for everything. Match the level to the sensitivity and the media's next use, within policy.",
    "Encrypting transit only, since attackers sit on the network. Stored data is exposed through lost devices and stolen backups."
  ],
  memo: [
    "NIST 800-88 levels: clear, purge, destroy.",
    "Degaussing applies to magnetic media only.",
    "Cryptographic erase = destroy the keys.",
    "At rest: encrypt storage. In transit: encrypt the channel.",
    "Media life cycle: mark, store, transport, sanitize, dispose, record."
  ],
  src: ["sp800-88"]
};

REFRESH["7.6"] = {
  key: [
    "An incident is an event that actually or potentially harms confidentiality, integrity or availability, or violates policy. Not every event is an incident; triage decides.",
    "Typical phases: preparation, detection and analysis, containment, eradication and recovery, and post-incident activity. Preparation (plan, team, tools, training) comes first.",
    "Detection: alerts, user reports and monitoring. Analysts validate and classify the incident by type and impact, and begin documentation.",
    "Response and mitigation: contain to limit damage, then eradicate the cause. Choose containment by business impact and the need to preserve evidence.",
    "Reporting follows the plan: internal escalation to management, legal and communications, plus any external duties (regulators, law enforcement, affected parties) set by law and contract.",
    "Recovery restores systems to normal operation from known-good sources and confirms they are clean. Remediation fixes the root cause so the incident does not recur.",
    "Lessons learned review happens soon after, with all involved. It yields improvements to plans, controls and training, and is documented."
  ],
  lens: "ISC2 wants a managed process led by a defined team: follow the plan, protect people and evidence, communicate through designated roles, and learn afterward.",
  traps: [
    "Rebuilding the affected system at once. Evidence is lost and the root cause stays unknown; contain and preserve first where the plan says so.",
    "Letting each analyst talk to the press or customers. Communication goes through the roles named in the plan.",
    "Skipping lessons learned when the incident is over. That is where the improvement happens."
  ],
  memo: [
    "NIST phases: preparation; detection and analysis; containment, eradication and recovery; post-incident activity.",
    "ISC2 process: detect, respond, mitigate, report, recover, remediate, lessons learned.",
    "Containment: short-term then long-term.",
    "Document actions and times throughout.",
    "Human safety comes first."
  ],
  src: ["sp800-61"]
};

REFRESH["7.7"] = {
  key: [
    "Firewalls filter traffic by rule. Network firewalls use addresses and ports and may track connection state. A next-generation firewall (NGFW) adds application awareness, user identity and often built-in intrusion prevention. A web application firewall (WAF) inspects HTTP traffic to protect web applications.",
    "An IDS detects and alerts; an IPS is inline and can block. Inline devices can cause outages if they fail or are misconfigured, so test and plan failure behavior.",
    "Allow lists permit only approved items and deny everything else, which is stronger but needs upkeep. Deny lists block known bad items and miss the unknown.",
    "Third-party security services (managed detection, managed security service providers, cloud security) extend capacity but not accountability: the organization still owns the risk and must manage the contract.",
    "Sandboxing runs suspicious code or files in an isolated environment to observe behavior safely.",
    "Honeypots and honeynets are decoys that attract attackers to study methods or give early warning. They must be isolated, and legal advice covers the risks of entrapment and liability.",
    "Anti-malware uses signatures, heuristics and behavior analysis, and needs regular updates. It is one layer of defense in depth.",
    "ML and AI based tools find patterns and anomalies at scale. They need quality training data and tuning, produce false positives, and still require human review."
  ],
  lens: "ISC2 expects layered, managed controls. The manager selects tools by risk and business need, tests them before inline use, keeps them tuned and updated, and retains accountability for outsourced services.",
  traps: [
    "Buying the newest tool and expecting it to replace layered controls. Each control has gaps; defense in depth covers them.",
    "Deploying a blocking IPS straight to production. Tune in detect mode first to avoid blocking legitimate business traffic.",
    "Believing a managed service transfers the risk. The contract shifts work, not accountability."
  ],
  memo: [
    "Firewall types: packet filter, stateful, application, NGFW, WAF.",
    "IDS = detect. IPS = detect and block, inline.",
    "Allow list (default deny) beats deny list for known-good environments.",
    "Sandbox = isolate and observe. Honeypot = decoy.",
    "Detection methods: signature, heuristic, behavior, ML."
  ],
  src: ["sp800-53", "sp800-115"]
};

REFRESH["7.8"] = {
  key: [
    "Patch management is a lifecycle: inventory assets, monitor for vulnerabilities and patches, assess and prioritize, test, deploy, verify, and document. It is run as a standing process, not an event.",
    "Test patches before production deployment, in an environment resembling production, and have a rollback plan. A patch can break business-critical systems.",
    "Prioritize by risk: severity, exploitability, asset criticality, exposure and the data involved. A technical score alone is not enough.",
    "Vulnerability scanning identifies known weaknesses. Authenticated scans see more with fewer false positives; unauthenticated scans show the outside view. Scan with authorization and on a schedule.",
    "Scanner results need validation, since false positives happen. Findings are tracked to closure, with exceptions formally risk-accepted by the owner.",
    "When a patch cannot be applied quickly, use compensating measures such as segmentation, disabling the feature, or added monitoring, until it can.",
    "Unsupported or end-of-life systems cannot be patched. They need a plan: replace, isolate or formally accept the risk."
  ],
  lens: "ISC2 wants risk-based, tested and documented patching under change control. The manager balances exposure against availability and gets the business owner's input on delay or acceptance.",
  traps: [
    "Patching everything instantly. Untested patches can cause outages; follow test and change procedures, using the emergency route for urgent cases.",
    "Ranking by the scanner's severity score alone. Context about asset value and exposure decides real priority.",
    "Ignoring a finding because no patch exists. Apply compensating controls and track it."
  ],
  memo: [
    "Patch lifecycle: inventory, identify, assess, test, deploy, verify, document.",
    "Priority weighs severity, exploitability, asset criticality and exposure together.",
    "Authenticated scan = deeper view; unauthenticated = attacker view.",
    "No patch available: compensate, isolate, monitor.",
    "Exceptions need an owner's documented risk acceptance."
  ],
  src: ["sp800-40", "sp800-115"]
};
