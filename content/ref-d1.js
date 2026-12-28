// Domain 1 refreshers. Original; see docs/CONTENT.md.
REFRESH["1.1"] = {
  key: [
    "The ISC2 Code of Ethics has a preamble and four canons. The canons are ordered, and when they conflict the earlier one wins.",
    "Canon 1: protect society, the common good, necessary public trust and confidence, and the infrastructure. This always comes first, ahead of any employer.",
    "Canon 2: act honorably, honestly, justly, responsibly and legally. Canon 3: provide diligent and competent service to principals (employer, clients). Canon 4: advance and protect the profession.",
    "Competence is an ethical duty. Accepting work beyond your skill without disclosing the gap, or asking qualified help, breaches the third canon.",
    "A conflict of interest is handled by disclosure to the affected party, and by recusal where needed. Hiding it is the failure, not having it.",
    "An organizational code of ethics sits alongside the ISC2 Code. It does not replace it: a CISSP stays bound by the ISC2 Code while employed.",
    "Ethics complaints and violations go through formal channels (the employer's process, then ISC2). Self-help, public shaming and quiet silence are all weak answers."
  ],
  lens: "ISC2 wants the professional who is honest under pressure and who treats the public interest as the top duty. The right answer is rarely a technical act; it is to document, escalate through proper channels and refuse to mislead.",
  traps: [
    "Obeying the employer because it pays you: duty to principals is only the third canon, so it never justifies deception or harm to the public.",
    "Acting alone and dramatically (leaking, hacking back, publishing details): the Code expects honorable, legal conduct and proper channels, not vigilante action.",
    "Assuming the company's own code is enough: the ISC2 Code still binds the member, and the stricter duty applies."
  ],
  memo: [
    "Canon order: society and infrastructure, then honorable and legal conduct, then principals, then the profession.",
    "When canons conflict, the higher canon prevails.",
    "Disclose conflicts of interest; do not conceal them.",
    "Work only within your competence, or bring in qualified help."
  ],
  src: ["isc2-ethics"]
};

REFRESH["1.2"] = {
  key: [
    "Confidentiality: information is disclosed only to authorized parties. Integrity: information and systems are changed only in authorized, controlled ways. Availability: authorized users get timely, reliable access.",
    "Authenticity: confidence that a user, system or data item is genuine and what it claims to be. Authentication supports it, and digital signatures and certificates provide evidence of it.",
    "Nonrepudiation: a party cannot credibly deny an action. It needs evidence tied to one party alone, such as a digital signature made with a private key only that party holds.",
    "Integrity covers improper change by authorized users, not just outsiders. A clerk who edits data outside their authority has caused an integrity failure.",
    "The opposites are often called DAD: disclosure, alteration and destruction (or denial). Matching a scenario to the property it breaks is a frequent exam task.",
    "Properties conflict and cost money. The manager chooses which one matters most for each asset from the business impact, then spends accordingly.",
    "A shared secret key (such as an HMAC) shows a message came from a key holder, but either holder could have made it, so it cannot give nonrepudiation."
  ],
  lens: "ISC2 treats CIA as business properties to be prioritized per asset, not three dials to turn to maximum everywhere. Name the property that is actually harmed in the scenario, then pick the control that serves it.",
  traps: [
    "Applying the strongest confidentiality controls to everything: a public site mostly needs integrity and availability, and over-protecting wastes budget and slows the business.",
    "Treating an HMAC or encryption as nonrepudiation: only asymmetric signatures with a sole key holder tie an action to one party.",
    "Calling a modification by an authorized user a confidentiality problem: nothing was disclosed, so it is integrity."
  ],
  memo: [
    "CIA: confidentiality, integrity, availability.",
    "Extended: authenticity and nonrepudiation.",
    "DAD opposes CIA: disclosure, alteration, destruction or denial.",
    "Nonrepudiation needs a key only one party holds."
  ],
  src: ["sp800-53"]
};

REFRESH["1.3"] = {
  key: [
    "Governance sets direction, oversight and accountability. Management plans and runs activities within it. Security governance aligns the security program to the business strategy, mission, goals and objectives.",
    "Senior management and the board are ultimately accountable. They approve policy, set risk appetite and fund the program. The CISO runs the program on their behalf but does not own the accountability.",
    "Roles matter: data owners classify and decide who may access; custodians carry out protection; users follow policy; auditors give independent assurance; a steering committee gives cross-functional direction.",
    "Mergers, acquisitions and divestitures change the risk picture. Inherited risk is assessed before integration, and data, access and systems are cleanly separated on a sale.",
    "Control frameworks supply structure. ISO/IEC 27001 and 27002 for a management system and controls; NIST CSF and SP 800-53 for functions and control catalogs; COBIT for IT governance; SABSA for business-driven architecture.",
    "PCI DSS is a contractual industry standard for card data, and FedRAMP governs cloud services for US federal agencies. Pick and tailor a framework from the organization's business, legal and industry needs.",
    "Due diligence is the research and investigation before a decision. Due care is acting as a prudent person would, by putting controls in place and keeping them working."
  ],
  lens: "ISC2 expects security to be justified in business terms: it supports the mission, is approved from the top and is documented. If an option starts with a tool and the other starts with business goals and risk, the second is usually right.",
  traps: [
    "Pitching security spend with technical features: leaders fund business outcomes and risk reduction, so link the proposal to objectives and risk appetite.",
    "Believing the CISO is accountable for all risk: the CISO advises and runs the program, while senior management owns and accepts the risk.",
    "Choosing the framework with the most controls: the best one fits the business, regulation and industry, and is tailored."
  ],
  memo: [
    "Due diligence = research before; due care = action to protect.",
    "Senior management is ultimately accountable.",
    "Frameworks: ISO 27001/27002, NIST CSF, SP 800-53, COBIT, SABSA, PCI DSS, FedRAMP.",
    "Acquisition: assess the target's risk before connecting."
  ],
  src: ["csf", "sp800-100"]
};

REFRESH["1.4"] = {
  key: [
    "Cybercrime and data breaches bring legal duties: investigation, evidence handling, and notification of regulators and affected people where laws require it. Legal counsel decides which laws apply and when.",
    "Intellectual property: copyright protects original expression (such as code and documents); patents protect inventions for a fixed term, in return for publishing them; trademarks protect brand identifiers; trade secrets protect valuable secrets for as long as they are kept secret.",
    "Software licensing is a legal and security matter. Using more copies than licensed, or breaching license terms, creates liability, and open source licenses carry obligations too.",
    "Import and export controls can restrict moving certain technology, including strong cryptography, across borders. Check them before shipping products or sharing technical data internationally.",
    "Transborder data flow rules limit moving personal data across borders. Know the main privacy laws by name: GDPR (EU), CCPA (California), PIPL (China), POPIA (South Africa).",
    "Privacy laws share common ideas: lawful, limited purpose; data subject rights; protection; and accountability. Details differ by region, so involve legal and privacy staff.",
    "Contractual obligations (such as PCI DSS with card brands, or customer security clauses) are binding even though they are not statutes. Breaching them can bring penalties. When several duties apply, meet each one, shortest deadline first."
  ],
  lens: "The security manager is not the lawyer. ISC2 rewards recognizing that a legal issue exists, involving counsel and privacy staff, and complying, rather than guessing at the law or fixing it technically.",
  traps: [
    "Treating breach response as a purely technical clean-up: notification duties, evidence and regulator contact are legal steps that start early.",
    "Saying a standard such as PCI DSS is optional because it is not law: it is a contractual requirement with real penalties.",
    "Quietly removing unlicensed software before an audit: that hides the problem. Report it, and remediate with legal advice."
  ],
  memo: [
    "IP types: copyright, patent, trademark, trade secret.",
    "Privacy laws: GDPR, CCPA, PIPL, POPIA.",
    "Contracts bind even where no statute applies.",
    "Involve legal counsel for scope, notification and cross-border questions."
  ],
  src: ["sp800-122"]
};

REFRESH["1.5"] = {
  key: [
    "Administrative investigations look at policy or procedure violations inside the organization (such as acceptable use). They are run by management, HR or security, usually with a lower bar and no courtroom.",
    "Criminal investigations concern violations of criminal law and are run by law enforcement. The standard of proof is beyond a reasonable doubt, the highest bar.",
    "Civil investigations and cases concern disputes between parties, such as contract or liability, and seek remedies like damages. The standard is preponderance of the evidence: more likely than not.",
    "Regulatory investigations are run by a government regulator to see whether rules it enforces were broken. Outcomes include fines, orders and sanctions, and the organization is expected to cooperate.",
    "Industry standards investigations follow requirements of an industry body or contract, for example a payment card compromise needing an approved independent investigator.",
    "In every type, evidence handling matters: preserve it, document who handled it and when (chain of custody), and avoid altering it. Poor handling can make evidence unusable.",
    "Involve legal counsel early, and place a legal hold on relevant records when litigation is likely, so routine deletion does not destroy evidence."
  ],
  lens: "Pick the investigation type from who is investigating and what was violated. Then protect evidence and involve legal counsel and, when a crime is suspected, law enforcement, before anyone starts poking around.",
  traps: [
    "Starting an immediate technical examination and confrontation: unplanned handling can ruin evidence and tip off the suspect, so follow the plan with legal involved.",
    "Applying the criminal standard everywhere: civil cases use preponderance, and administrative matters have no courtroom standard at all.",
    "Letting routine log or email deletion continue once a suit is likely: a legal hold must stop it."
  ],
  memo: [
    "Criminal: beyond a reasonable doubt.",
    "Civil: preponderance of the evidence.",
    "Administrative: internal policy matters.",
    "Regulatory: government body; industry: standards body or contract.",
    "Chain of custody and legal hold protect evidence."
  ],
  src: ["sp800-86"]
};

REFRESH["1.6"] = {
  key: [
    "Policy is a high-level, mandatory statement of management's intent and direction. It is approved by senior management, changes rarely and avoids naming specific technology.",
    "Standards are mandatory, specific requirements that support policy, such as an approved encryption algorithm or required settings.",
    "Procedures are mandatory, detailed step-by-step instructions for carrying out a task, which make results consistent and repeatable.",
    "Guidelines are recommended, not mandatory. They give advice and best practice where flexibility is acceptable.",
    "A baseline is the minimum configuration or control level for a class of systems. It is a consistent starting point used for deployment and for spotting drift.",
    "The chain runs from stable to detailed: policy, then standards and baselines, then procedures, with guidelines as optional help. Technology changes land in the lower documents.",
    "Policies need approval, communication, acknowledgment by staff, enforcement, periodic review and a documented exception process with risk acceptance by the owner."
  ],
  lens: "Policy comes before technology. The manager's move is to get authority (a management-approved policy), then set standards and procedures, then implement tools. An exception is a documented risk decision, not an ad hoc workaround.",
  traps: [
    "Deploying a technical control first and writing policy later: without management-approved policy there is no authority to enforce it.",
    "Naming specific products in the policy: it then needs constant rewriting, so put technology detail in standards and procedures.",
    "Granting exceptions informally: an exception is a documented, time-limited risk acceptance by the right owner."
  ],
  memo: [
    "Policy: mandatory, high level, approved by senior management.",
    "Standard: mandatory, specific.",
    "Procedure: mandatory, step by step.",
    "Guideline: recommended, not mandatory.",
    "Baseline: minimum configuration."
  ],
  src: ["sp800-100"]
};

REFRESH["1.7"] = {
  key: [
    "Business continuity (BC) keeps critical business functions going through disruption. Disaster recovery restores IT and facilities as one part of it. The business decides what matters; IT supports it.",
    "The business impact analysis (BIA) finds critical processes, the resources they need, how harm grows with downtime, and recovery priorities. It is driven by business owners and approved by senior management.",
    "Maximum tolerable downtime (MTD): the longest a process can be down before unacceptable, possibly irreversible, harm. Recovery time objective (RTO): target time to restore the service. RTO must be shorter than MTD.",
    "Recovery point objective (RPO): the most data loss, measured in time, the business accepts. It sets the backup or replication frequency needed.",
    "Work recovery time (WRT): time after systems are restored to verify data, catch up and resume normal operation. RTO plus WRT must fit within MTD.",
    "External dependencies (suppliers, utilities, cloud and service providers) must be identified in the BIA. Their continuity commitments belong in contracts and plans.",
    "Continuity needs management support, a planning team, plans that are tested and exercised, and regular maintenance as the business changes."
  ],
  lens: "Business first: MTD, RTO and RPO come from business impact, not from what IT finds easy. Outages of suppliers count too, so the manager looks past the data center to contracts and alternatives.",
  traps: [
    "Ranking recovery by technical complexity or cost: priority follows business impact, and the BIA owners decide.",
    "Building more in-house servers to cover a single external provider: first review the provider's continuity terms and plan alternatives.",
    "Confusing RPO with RTO: RPO is about data loss, RTO about time to restore."
  ],
  memo: [
    "BIA outputs: MTD, RTO, RPO, priorities, dependencies.",
    "RTO plus WRT must fit within MTD.",
    "RPO = tolerable data loss in time.",
    "Business owners set criticality; senior management approves."
  ],
  src: ["sp800-34"]
};

REFRESH["1.8"] = {
  key: [
    "Candidate screening (identity, history, references, and checks proportionate to the role and allowed by law) happens before access is granted. Higher sensitivity warrants deeper checks.",
    "Employment agreements record duties: acceptable use, confidentiality (NDA), intellectual property assignment, and acknowledgment of security policy. Signed acknowledgments prove the person was told.",
    "Onboarding grants access by documented role, with least privilege and approval, and includes initial security orientation. Copying a coworker's access is a shortcut that spreads excess rights.",
    "Transfers need a review: remove access tied to the old role and grant only what the new one needs, to prevent privilege creep.",
    "Termination: revoke access and recover assets at the right moment, on time and consistently. For involuntary exits that means at or before notice, and exit procedures remind the person of continuing obligations.",
    "Vendors, consultants and contractors need contracts with security and confidentiality terms, limited and time-bound access, an accountable internal sponsor and monitoring.",
    "Supporting controls: separation of duties, job rotation and mandatory vacations reduce fraud and expose misuse."
  ],
  lens: "People are both the weakest and strongest control. ISC2 wants repeatable, documented HR and security processes applied the same way to everyone, rather than one-off technical shortcuts.",
  traps: [
    "Cloning a peer's access to onboard quickly: access should come from the documented role through an approval process.",
    "Treating contractors as informal staff: they need contractual terms, scoped access and a sponsor.",
    "Handling departures case by case: inconsistent exits leave accounts and assets behind, so follow the standard process."
  ],
  memo: [
    "Screening before hire, proportionate to the role.",
    "Agreements: NDA, acceptable use, policy acknowledgment.",
    "Transfer: remove old access.",
    "Termination: timely access revocation and asset return.",
    "Third parties: contract, scoped access, sponsor."
  ],
  src: ["sp800-53"]
};

REFRESH["1.9"] = {
  key: [
    "Risk is the combination of the likelihood of a threat exploiting a vulnerability and the impact. Identification starts with assets, threats and vulnerabilities, and risk is tracked in a risk register.",
    "Qualitative analysis ranks risk by likelihood and impact categories, fast and subjective. Quantitative analysis uses figures: SLE = asset value x exposure factor; ALE = SLE x ARO (annualized rate of occurrence).",
    "Risk responses: avoid (stop the activity), transfer (insurance, contract), mitigate (apply controls), accept (informed decision by the owner). Ignoring a risk is not a response.",
    "Residual risk is what remains after controls. Senior management or the risk owner decides whether it is acceptable. Technical staff recommend; they do not accept risk for the business.",
    "Control types: preventive, detective, corrective, deterrent, recovery, directive, compensating. Categories: administrative, technical, physical. A compensating control substitutes when the primary control cannot be used.",
    "A control is worth buying when the ALE reduction exceeds its annual cost. Assess controls for design and operating effectiveness, then monitor continuously and report to decision makers.",
    "Frameworks give a repeatable process: NIST RMF (prepare, categorize, select, implement, assess, authorize, monitor), ISO risk standards, COBIT, SABSA. Maturity models rate how consistent and measured the process is."
  ],
  lens: "ISC2 treats risk as a business decision. Understand the asset and its value, analyze, choose a response, and have the right owner accept what remains. Reaching for a technical fix before that is the classic wrong answer.",
  traps: [
    "Letting the technical lead accept a high risk because the fix is disruptive: the business owner or senior management accepts risk, with documented rationale.",
    "Rebuilding a failed control immediately: first record the finding, assign an owner and prioritize remediation by risk.",
    "Buying a control that costs more per year than the loss it prevents."
  ],
  memo: [
    "SLE = AV x EF. ALE = SLE x ARO.",
    "Responses: avoid, transfer, mitigate, accept.",
    "Residual risk is accepted by senior management or the risk owner.",
    "Control types: preventive, detective, corrective, deterrent, recovery, directive, compensating.",
    "Control worth = ALE reduction minus annual cost."
  ],
  src: ["sp800-30", "nist-rmf", "sp800-37"]
};

REFRESH["1.10"] = {
  key: [
    "Threat modeling is a structured way to find and rank threats to a system before they are exploited. Start by understanding the system: assets, data flows, entry points and trust boundaries, often on a data flow diagram.",
    "STRIDE sorts threats: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege. Each maps to a violated property (for example tampering to integrity).",
    "PASTA is a risk-centric, seven-stage method that begins with business objectives and ends with risk and impact analysis, linking attacker view to business effect.",
    "Attack trees put the attacker's goal at the root, with branches for the ways to reach it, so paths can be compared and the cheapest or likeliest ones addressed first.",
    "DREAD scores threats on Damage, Reproducibility, Exploitability, Affected users and Discoverability to prioritize them. Many practitioners find it subjective, but the exam still lists it.",
    "Threat model early, at design, when changes are cheapest, and revisit it when the design, data flows or environment change. A model built after release finds problems when they cost most.",
    "Outputs drive decisions: ranked threats, mitigations and accepted risks, owned by named people. Not every threat is fixed; the highest risks go first."
  ],
  lens: "The manager asks when and why: at design, so threats are cheap to remove, and with a repeatable method that produces a ranked, owned list. Perfect coverage is not the aim; reducing the biggest risks is.",
  traps: [
    "Waiting for the penetration test to find design flaws: testing confirms a build, while modeling prevents flaws in the design.",
    "Insisting every identified threat be fixed before release: rank by risk, treat the top ones and formally accept the rest.",
    "Skipping system decomposition: without data flows and trust boundaries the threats found are guesses."
  ],
  memo: [
    "STRIDE: Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.",
    "DREAD: Damage, Reproducibility, Exploitability, Affected users, Discoverability.",
    "PASTA: seven stages, risk centric.",
    "Attack tree: goal at the root.",
    "Model at design and on change."
  ],
  src: ["owasp-tm"]
};

REFRESH["1.11"] = {
  key: [
    "Supply chain risk management (SCRM) manages risk from suppliers, products and services across their life. Threats include tampering, counterfeit parts, malicious implants and compromised software or updates.",
    "Third-party assessment checks suppliers before contract through questionnaires, audit reports, and where appropriate on-site review. Assurance fades, so reassess and monitor on a schedule.",
    "Contracts set minimum security requirements, service levels, breach notification, right to audit, and obligations for subcontractors. Controls you cannot check are not controls.",
    "A silicon root of trust is hardware that is trusted by design. It anchors measured or verified boot, so later firmware and software can be verified from it.",
    "A physically unclonable function (PUF) derives a device-unique identity or key from tiny manufacturing variations, which are hard to copy or predict.",
    "A software bill of materials (SBOM) lists the components inside software. It lets an organization find affected products quickly when a component vulnerability is announced.",
    "Reduce risk by buying from authorized sources, verifying provenance and integrity, and keeping alternatives for critical suppliers."
  ],
  lens: "The supplier's risk becomes yours. ISC2 favors authorized sources, contractual requirements and ongoing oversight over trusting a single past assessment or fixing it afterward with tools.",
  traps: [
    "Buying discounted hardware from unauthorized resellers: price saved can be paid back in counterfeits or implants.",
    "Relying on a supplier's old assessment: monitor continuously and reassess on a schedule.",
    "Running your own test as the only response: requirements, audit rights and notification terms belong in the contract."
  ],
  memo: [
    "Threats: tampering, counterfeits, implants.",
    "Assess before contract; monitor after.",
    "Contract: minimum security, SLAs, audit rights.",
    "SBOM = component inventory of software.",
    "Silicon root of trust anchors verified boot."
  ],
  src: ["sp800-161", "cisa-sbom"]
};

REFRESH["1.12"] = {
  key: [
    "Awareness changes everyday attitudes and habits for all staff with short, frequent messages (posters, reminders, newsletters). Training teaches specific skills for a role. Education builds deeper, broader knowledge for career growth.",
    "A program starts with audience and needs: general staff, privileged users, developers, executives and third parties all face different risks and need role-based content.",
    "Methods include phishing simulations, security champions (volunteers in teams who relay good practice), gamification, workshops and just-in-time tips at the moment of a risky action.",
    "Give the content an owner, review it on a schedule and update it for emerging topics, for example generative AI, blockchain and cryptocurrency scams, so training matches the threats people actually face.",
    "Measure effectiveness by behavior, not only attendance: phishing report rates, simulation trends, incident counts tied to user error, policy acknowledgments and survey results.",
    "Completion rates show delivery, not learning. If results are flat, change the approach (content, frequency, targeting) rather than repeating it.",
    "Management support and a positive culture matter. People who report mistakes quickly are an asset, so avoid blame that teaches them to hide."
  ],
  lens: "ISC2 sees people as a control that must be maintained: targeted, measured, refreshed and backed by leadership. A metric that proves behavior changed beats a metric that proves a course was opened.",
  traps: [
    "Reporting 100 percent training completion as proof of effectiveness: it measures delivery, not behavior.",
    "Repeating the same course when results stall, or changing the format blind: first find out who struggles with what, then adjust content, audience and frequency.",
    "Solving a human problem only with another email filter: technology helps, but the program must also change behavior."
  ],
  memo: [
    "Awareness: all staff, short reminders.",
    "Training: role-specific skills.",
    "Education: broad, deep, career knowledge.",
    "Measure behavior, not just completion.",
    "Refresh content for emerging topics."
  ],
  src: ["sp800-53"]
};
