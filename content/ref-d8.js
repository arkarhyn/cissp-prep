// Domain 8 refreshers. Original; see docs/CONTENT.md.
REFRESH["8.1"] = {
  key: [
    "Security belongs in every phase of the SDLC: requirements, design, development, testing, deployment, then operation and maintenance until disposal. The earlier a defect is found, the cheaper it is to fix.",
    "Waterfall runs phases in sequence with sign-offs. Agile delivers in short iterations and adapts to change. DevOps joins development and operations. DevSecOps builds security into that flow through automation and shared ownership. SAFe scales Agile across large organizations.",
    "Maturity models measure how repeatable and managed a process is. CMM has five levels: Initial, Repeatable, Defined, Managed, Optimizing. OWASP SAMM assesses software security practices by business function and guides a staged roadmap.",
    "Operation and maintenance is part of the life cycle, not an afterthought: monitor, patch, reassess risk, and handle new vulnerabilities in released software.",
    "Change management controls every change to code and production: request, assess impact, approve, test, implement with a rollback plan, and record. Emergency changes use a defined fast path with later review.",
    "An integrated product team brings development, testing, operations and security together from the start, so security is a shared responsibility and not a late gate."
  ],
  lens: "ISC2 wants security built in early and owned by the whole team, with process controls such as change management and maturity measurement. The manager chooses the process and sets the targets, and does not rely on one late test or one tool.",
  traps: [
    "Adding one penetration test just before release feels thorough, but it finds problems late, when design flaws are costly to correct. Security activities belong in every phase.",
    "Treating an urgent fix as a reason to skip change control. Emergencies need a defined path with authorization and review, not no process.",
    "Believing that adopting Agile or DevOps removes the need for security governance. The methodology changes how work flows, not who is accountable for risk."
  ],
  memo: [
    "CMM levels: Initial, Repeatable, Defined, Managed, Optimizing",
    "SDLC phases: requirements, design, development, testing, deployment, operation and maintenance, disposal",
    "Change management: request, impact assessment, approval, test, implement with rollback, record",
    "DevSecOps = DevOps plus security automation and shared ownership (shift left)"
  ],
  src: ["sp800-218", "owasp-samm"]
};
REFRESH["8.2"] = {
  key: [
    "Language choice affects risk. Memory-unsafe languages allow classes of flaws such as buffer overflows; managed and memory-safe languages remove many of them. Any language needs secure coding standards.",
    "Libraries and frameworks save effort but bring third-party code with its own flaws. Keep an inventory, use approved sources, and track versions and vulnerabilities.",
    "Development tools and IDEs are part of the attack surface. Use approved tool sets, vetted plugins, and security checks that run inside the editor where possible.",
    "Runtime means the environment where code executes: runtimes, containers and platforms. Harden it, patch it, and rebuild from approved base images.",
    "CI/CD pipelines automate build, test and release. Protect them like production: least privilege, secrets in a managed store, signed artifacts, and automated security gates.",
    "Software configuration management identifies items, sets baselines, controls versions and changes. Code repositories need access control, required review, branch protection and audit logs.",
    "SAST analyzes code without running it. DAST tests a running application from outside. IAST instruments a running application from inside. SCA inventories third-party components and matches them to known vulnerabilities."
  ],
  lens: "The ecosystem that builds software is itself a target, so ISC2 treats the pipeline, repositories and components as assets to control. The manager enforces review, least privilege and inventory in the process and does not rely on trust in individuals.",
  traps: [
    "Trusting senior developers to push directly to production. Controls must be enforced by the process (required review, separation of duties), not left to personal trust.",
    "Picking one testing type as the complete answer. SAST, DAST, IAST and SCA find different things and complement each other.",
    "Deleting a leaked secret from the latest commit. Repository history keeps it, so the secret must be rotated and treated as compromised."
  ],
  memo: [
    "SAST = code at rest; DAST = running app, outside in; IAST = running app, inside; SCA = third-party components",
    "SCM: identify, baseline, version, control change, audit",
    "Pipeline controls: least privilege, secrets store, signed artifacts, security gates",
    "Repositories: access control, required review, branch protection, logging"
  ],
  src: ["sp800-218", "cisa-sbom"]
};
REFRESH["8.3"] = {
  key: [
    "Auditing and logging of changes gives accountability and traceability: who changed what, when, and under which approval. Logs are detective controls and do not replace access control.",
    "Protect log integrity: send logs to a central system, restrict write and delete rights, and keep them for the period policy and law require.",
    "Logs only help if someone reviews them. Assign review duties and set alerts for the events that need action.",
    "Audits of the change process compare what was deployed with what was approved. Missing tickets or unapproved changes are process failures to investigate.",
    "Risk analysis of software identifies threats, vulnerabilities and impact, ranks them, and drives mitigation. It can be qualitative (ratings) or quantitative (monetary values such as SLE and ALE).",
    "Treatment options are mitigate, transfer, avoid or accept. The business owner formally accepts residual risk, and the decision is documented.",
    "Repeat the analysis when the design, data flows or environment change significantly."
  ],
  lens: "ISC2 treats software assurance as risk management. Findings are prioritized by risk, treated, and the accountable owner accepts what remains, with evidence kept in protected logs.",
  traps: [
    "Fixing every finding before release regardless of risk. Security supports the business; prioritize by risk and have the owner accept the residual.",
    "Adding more logging when the real gap is that nobody follows or enforces the approval process.",
    "Reusing last year's assessment after a significant design change. The threats and exposure are different now."
  ],
  memo: [
    "Risk treatment: mitigate, transfer, avoid, accept",
    "SLE = asset value x exposure factor; ALE = SLE x ARO",
    "Logs: detective, centralized, integrity protected, reviewed",
    "Residual risk is accepted by the business owner, in writing"
  ],
  src: ["sp800-30", "sp800-92"]
};
REFRESH["8.4"] = {
  key: [
    "Acquired software brings risk the organization did not build. Start from requirements based on the data and the business need, then assess the product and vendor against them.",
    "COTS software is vendor controlled: assess vendor practices, patch support and contract terms. For critical products consider source code escrow and exit plans.",
    "Open source offers source visibility, but visibility is not assurance. The organization that ships or runs it is responsible for assessing, monitoring and updating it, and for license compliance.",
    "Third-party and outsourced development needs security requirements, audit rights and acceptance testing written into the contract before work starts.",
    "Managed services extend your environment to someone else's staff and systems. Define access, monitoring, incident notification and data handling in the agreement.",
    "Cloud models set the split of duties. In SaaS the provider runs almost everything and the customer owns data and access. In PaaS the customer also owns the application. In IaaS the customer manages the guest operating system and above.",
    "Accountability for the data and for the business risk never transfers to the supplier."
  ],
  lens: "ISC2 sees acquisition as supply chain risk management: requirements, due diligence, contracts and ongoing oversight. Technical testing of the product is one input, not the whole decision.",
  traps: [
    "Scanning the delivered product and approving it if nothing critical appears. This misses vendor practices, data handling and contract terms.",
    "Assuming the provider secures everything in a cloud service. The shared responsibility model leaves data, identity and configuration with the customer.",
    "Assuming open source is safe because its code is public. Anyone can read it, but nobody is obliged to review it for you."
  ],
  memo: [
    "Cloud duties by layer: SaaS (customer: data and access), PaaS (adds application), IaaS (adds guest OS and up)",
    "Acquisition order: requirements, vendor and product assessment, contract, ongoing monitoring",
    "Contract items: security requirements, right to audit, breach notice, escrow, exit terms",
    "Accountability stays with the data owner"
  ],
  src: ["sp800-161", "cisa-sbom"]
};
REFRESH["8.5"] = {
  key: [
    "The OWASP Top 10 is an awareness list of the most critical web application risks, based on broad data. CWE is a catalog of weakness types, each with an identifier. CVE identifies specific vulnerabilities in products.",
    "Broken access control, injection and cryptographic failures are recurring classes. Fix the root cause in code and design, not the symptom.",
    "API security: authenticate every call, authorize every object and function on the server, validate input, limit exposure of data fields, rate limit, and keep an inventory of APIs.",
    "Secure coding practices: validate input with allowlists on the server, encode output for its context, use parameterized queries, handle errors without leaking detail, and protect secrets.",
    "Apply least privilege, defense in depth and fail secure in code. Use vetted libraries for cryptography and do not invent your own.",
    "Software-defined security expresses controls and policies as code (policy as code, infrastructure as code), so they are consistent, versioned, testable and automated.",
    "Standards such as OWASP ASVS and the Proactive Controls give developers a checkable baseline."
  ],
  lens: "ISC2 wants secure coding guidelines set as organizational standards, taught, and verified in the process. The manager prefers fixing root causes and enforcing standards over patching symptoms with filters.",
  traps: [
    "Relying on a web application firewall to cover a coding flaw. It can be an interim compensating control, but the defect stays in the code.",
    "Validating input only in the browser. Client-side checks help usability, but the server must enforce validation because attackers bypass the client.",
    "Hiding identifiers or field names to protect an API. Obscurity is not authorization; the server must check each request."
  ],
  memo: [
    "OWASP Top 10 = awareness list; CWE = weakness types; CVE = specific vulnerabilities",
    "Injection fix: parameterized queries; XSS fix: output encoding; BOLA fix: per-object authorization",
    "Validate on the server, with allowlists",
    "Errors: generic to the user, detailed to a protected log"
  ],
  src: ["owasp-top10", "owasp-api", "owasp-proactive"]
};
