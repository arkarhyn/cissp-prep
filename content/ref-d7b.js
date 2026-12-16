// Domain 7 refreshers, objectives 7.9 to 7.15. Original; see docs/CONTENT.md.
REFRESH["7.9"] = {
  key: [
    "Change management keeps modifications to systems controlled, so that availability and security are not damaged by well-meant but untested changes.",
    "The usual flow is request, review, approve, test, implement, document. Skipping a step, especially review or testing, is the classic failure.",
    "Each request should state the reason, the affected systems, the security and business impact, a test result and a back-out (rollback) plan.",
    "A change advisory board (CAB) brings together IT, security, operations and business representatives to assess impact and schedule changes.",
    "Testing happens outside production first, in an environment that is as close to production as practical.",
    "Emergency changes follow a faster, pre-defined path with an authorized approver, and are documented and reviewed after the fact.",
    "Documentation closes the loop: the configuration baseline and asset records are updated so later changes, audits and recoveries start from the truth."
  ],
  lens: "ISC2 wants the process followed, even under pressure. The manager protects the business from uncontrolled change and still allows a defined emergency path.",
  traps: [
    "Making a small fix directly in production because it seems low risk. Small changes still need a record, approval and a back-out plan.",
    "Skipping the CAB for any urgent problem. Urgency uses the emergency procedure; it does not remove authorization or later review.",
    "Treating documentation as optional paperwork. Without updated baselines, the next change or a disaster rebuild starts from a wrong picture."
  ],
  memo: [
    "Flow: request, review, approve, test, implement, document",
    "Every change needs a back-out plan",
    "CAB: cross-functional review of impact, risk and schedule",
    "Emergency change: authorized, then documented and reviewed afterward",
    "Close a change by updating the baseline and records"
  ],
  src: ["sp800-53", "sp800-100"]
};
REFRESH["7.10"] = {
  key: [
    "A full backup copies everything. An incremental copies what changed since the last backup of any type; a differential copies what changed since the last full backup.",
    "Restoring from incrementals needs the last full plus every incremental in order. Differentials need the last full plus only the latest differential, at the cost of larger daily backups.",
    "Store copies in more than one place: onsite for fast restores, offsite or cloud for survival of a site loss. Protect them with encryption and access control, and test restores.",
    "Recovery sites differ by readiness: a hot site is ready to run with current data, a warm site has equipment but needs data and configuration, a cold site offers space and utilities only.",
    "A mobile site is a transportable facility. A reciprocal agreement relies on another organization, which raises doubts about capacity, compatibility and priority in a regional event.",
    "Multiple processing sites spread work across locations so that losing one does not stop the service.",
    "Resilience techniques include high availability (clustering, failover), quality of service to prioritize critical traffic, fault tolerance and RAID (mirroring or parity across disks).",
    "The business impact analysis sets the recovery time and recovery point objectives; the strategy and its cost must match them."
  ],
  lens: "The strategy follows the business need. A manager picks the cheapest option that still meets the RTO and RPO from the BIA, and proves it works by testing.",
  traps: [
    "Buying the fastest recovery option for everything. Cost must match the criticality shown in the BIA.",
    "Treating RAID as a backup. RAID protects against disk failure, not deletion, corruption, malware or site loss.",
    "Assuming backups work because they ran. Only a restore test shows the data is usable."
  ],
  memo: [
    "Incremental: since last backup of any type; differential: since last full",
    "Hot, warm, cold: faster recovery means higher cost",
    "RAID 1 mirrors; RAID 5 stripes with parity and survives one disk failure",
    "RTO is time to restore; RPO is acceptable data loss",
    "Keep at least one backup copy offsite and test restores"
  ],
  src: ["sp800-34"]
};
REFRESH["7.11"] = {
  key: [
    "The disaster recovery process runs from response through restoration. Each step needs an owner, a procedure and a trigger.",
    "Response begins with protecting life and safety, then detecting and reporting the event and activating the plan.",
    "Assessment determines the scope and expected duration of the damage, and informs whether to declare a disaster and move to the alternate site.",
    "Personnel need named roles, alternates for each key person and a way to reach them. Staff and their families are cared for first.",
    "Communications follow the plan: who tells staff, customers, regulators and the media, with approved messages and designated spokespeople.",
    "Restoration brings systems and data back in a planned order, driven by criticality. Returning to the primary site is its own controlled step.",
    "Training and awareness make sure everyone knows their part before the event, including new hires and alternates.",
    "Lessons learned close the cycle: review what worked, record gaps and feed corrections into the plan."
  ],
  lens: "ISC2 sees DR as a managed process under management authority: people first, the plan followed, communication controlled, and improvement captured afterward.",
  traps: [
    "Starting technical recovery before the event is assessed and declared. Acting outside the plan can cause further damage and confusion.",
    "Letting technical staff speak to the press or customers. Only designated spokespeople communicate externally.",
    "Skipping lessons learned once systems are back. Without it the same gaps remain for the next event."
  ],
  memo: [
    "Phases: response, personnel, communications, assessment, restoration, training, lessons learned",
    "Human safety comes first",
    "Only designated spokespeople speak externally",
    "Restore critical systems at the alternate site first; move back to the primary site in a controlled order",
    "Lessons learned update the plan"
  ],
  src: ["sp800-34"]
};
REFRESH["7.12"] = {
  key: [
    "Testing shows whether the plan works and where it fails, while the cost of failure is still small.",
    "A read-through (checklist review) has participants read the plan and check it against current needs. It is low cost and has no effect on operations.",
    "A walkthrough (often called a tabletop) has team members discuss a scenario and step through their own procedures in detail, checking that the steps are current and complete.",
    "A simulation plays out a realistic scenario in which teams carry out their recovery tasks, without switching production over.",
    "A parallel test brings up the alternate site and processes data there while the primary site continues to run production.",
    "A full interruption test shuts down the primary and runs on the alternate. It is the most realistic and the riskiest, so it needs strong preparation and management approval.",
    "Results are reported to senior management with findings, owners and deadlines. The plan is updated and weak areas retested."
  ],
  lens: "Mature programs test in steps of rising realism and risk. The manager keeps production safe, tells senior management the truth about results, and makes sure fixes happen.",
  traps: [
    "Jumping to a full interruption test first. Start with lower-risk tests and build up.",
    "Treating a passed test as proof of readiness. Plans age, so retest after significant change.",
    "Fixing found problems quietly within the team. Results go to management, with tracked corrective actions."
  ],
  memo: [
    "Order by realism and risk: read-through, walkthrough, simulation, parallel, full interruption",
    "Parallel: alternate site processes while primary stays live",
    "Full interruption: primary is shut down; highest risk",
    "Report results to senior management, then correct and retest"
  ],
  src: ["sp800-34"]
};
REFRESH["7.13"] = {
  key: [
    "Senior management owns the business continuity program and provides its authority and resources. Everyone else works under that mandate.",
    "A BC coordinator or manager runs the program day to day; business unit owners supply recovery requirements; teams carry out their assigned tasks.",
    "Plans decay quickly. Maintenance means scheduled reviews plus updates after significant changes such as new systems, mergers, reorganizations, staff turnover or test findings.",
    "Plan changes go through change control, with version control and a managed distribution list so every holder has the current copy.",
    "Exercises build skill and expose gaps. They need defined objectives, scope, participants from IT and the business, and a debrief with recorded actions.",
    "Awareness and training for plan roles keep people ready, including alternates who may have to act."
  ],
  lens: "Continuity is a business responsibility led from the top. The manager keeps the plan current, owned, tested and understood, rather than treating it as a one-time document.",
  traps: [
    "Letting IT alone own continuity. The business owns the processes and sets the priorities.",
    "Updating plans only at the annual review. Major changes trigger an immediate update.",
    "Keeping personal copies of the plan. Uncontrolled copies go stale and cause conflicting actions."
  ],
  memo: [
    "Senior management: ultimate responsibility and resources",
    "Business unit owners supply requirements; the coordinator runs the program",
    "Update after significant change, not only on a schedule",
    "Exercise: objectives, participants, debrief, recorded actions"
  ],
  src: ["sp800-34"]
};
REFRESH["7.14"] = {
  key: [
    "Physical security uses layers (defense in depth): outer perimeter, building, interior areas and individual assets. Each layer delays and detects an intruder.",
    "Perimeter controls include fencing, lighting, bollards, gates, guards, signage and surveillance. They deter, delay and detect.",
    "Crime prevention through environmental design (CPTED) shapes the site with natural surveillance, controlled access and clear territorial boundaries.",
    "Internal controls include badge and biometric access, access vestibules (mantraps), visitor management, escorts, locks on wiring closets and key control.",
    "Sensitive areas such as data centers, wiring closets and media storage need stronger controls and logged access.",
    "Environmental and fire protections matter too, and the safety of people overrides protection of equipment when the two conflict.",
    "Physical access follows least privilege, is reviewed regularly, and is audited through logs and video."
  ],
  lens: "ISC2 treats physical security as the base layer of all other controls, designed in layers, risk-based, and always subordinate to human safety.",
  traps: [
    "Relying on one strong control, such as a badge reader. Layers matter, and people can bypass a single control by tailgating.",
    "Buying hardware to fix a people or process gap, such as unescorted visitors. Policy, escort rules and awareness come first.",
    "Placing equipment protection ahead of life safety, for example doors that lock people in."
  ],
  memo: [
    "Perimeter controls: deter, delay, detect",
    "Mantrap (access vestibule) defeats tailgating",
    "CPTED: natural surveillance, access control, territorial reinforcement",
    "Visitors: sign in, badge, escort, log",
    "Life safety overrides asset protection"
  ],
  src: ["sp800-53"]
};
REFRESH["7.15"] = {
  key: [
    "People are both the asset to protect and a source of risk. Personnel safety and security programs cover both.",
    "Travel needs risk briefings for the destination, minimal data on devices (or loaner devices), encryption, safe use of networks and a way to report problems.",
    "Insider threat training teaches staff to recognize concerning behaviors and report them through the proper channel, without accusation or self-investigation.",
    "Social media awareness covers what staff may share about the organization, colleagues, locations and work, since oversharing helps social engineering.",
    "MFA fatigue is an attack that floods a user with approval prompts hoping they accept one. Training says to deny and report unexpected prompts.",
    "Emergency management uses plans such as an occupant emergency plan for evacuation and shelter, with wardens, drills and clear communication.",
    "Duress mechanisms, such as a silent alarm or a coded phrase, let a person signal coercion without alerting the aggressor. Staff must be trained and the response defined."
  ],
  lens: "Human safety is the highest priority in ISC2 reasoning. Awareness, clear reporting paths and practiced plans reduce both harm to people and risk to the organization.",
  traps: [
    "Treating awareness as a once a year slideshow. Training must be role based, repeated and practiced.",
    "Relying on technology alone against social engineering. MFA fatigue shows that prompts need informed users.",
    "Letting a safety control fail closed so people are trapped, for the sake of security."
  ],
  memo: [
    "Safety of people comes first",
    "Occupant emergency plan: evacuation and protection of occupants",
    "MFA fatigue: deny and report unexpected prompts",
    "Duress codes or silent alarms signal coercion safely",
    "Report suspected insider threats through official channels"
  ],
  src: ["sp800-34"]
};
