// CISSP exam outline, effective 2024-04-15 (in force until 2027-04-15).
// Domain names, weights and objective titles follow the ISC2 outline:
// https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline
// `topics` are short study-checklist labels condensed from the outline's bullets.
// Objectives with no bullets in the outline carry the topics the title names.
const OUTLINE = {
  version: "2024",
  effective: "2024-04-15",
  supersededBy: "2027-04-15",
  exam: { minutes: 180, minItems: 100, maxItems: 150, pass: 700, scale: 1000 },
  source: "https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline",
  domains: [
    { n: 1, name: "Security and Risk Management", short: "Risk", weight: 16, objectives: [
      { id: "1.1", title: "Understand, adhere to, and promote professional ethics", topics: ["ISC2 Code of Ethics (canons and their order)", "Organizational code of ethics"] },
      { id: "1.2", title: "Understand and apply security concepts", topics: ["Confidentiality", "Integrity", "Availability", "Authenticity", "Nonrepudiation"] },
      { id: "1.3", title: "Evaluate and apply security governance principles", topics: ["Aligning security to business strategy and mission", "Acquisitions, divestitures, governance committees", "Roles and responsibilities", "Control frameworks: ISO, NIST, COBIT, SABSA, PCI, FedRAMP", "Due care and due diligence"] },
      { id: "1.4", title: "Understand legal, regulatory, and compliance issues that pertain to information security in a holistic context", topics: ["Cybercrime and data breaches", "Licensing and intellectual property", "Import and export controls", "Transborder data flow", "Privacy law: GDPR, CCPA, PIPL, POPIA", "Contractual, legal, industry and regulatory requirements"] },
      { id: "1.5", title: "Understand requirements for investigation types (i.e., administrative, criminal, civil, regulatory, industry standards)", topics: ["Administrative", "Criminal (beyond reasonable doubt)", "Civil (preponderance of evidence)", "Regulatory", "Industry standards"] },
      { id: "1.6", title: "Develop, document, and implement security policy, standards, procedures, and guidelines", topics: ["Policy (mandatory, high level)", "Standards (mandatory, specific)", "Procedures (step by step)", "Guidelines (recommended)", "Baselines"] },
      { id: "1.7", title: "Identify, analyze, assess, prioritize, and implement Business Continuity (BC) requirements", topics: ["Business impact analysis (BIA)", "MTD, RTO, RPO, WRT", "External dependencies"] },
      { id: "1.8", title: "Contribute to and enforce personnel security policies and procedures", topics: ["Candidate screening and hiring", "Employment agreements and policy requirements", "Onboarding, transfers and termination", "Vendor, consultant and contractor agreements"] },
      { id: "1.9", title: "Understand and apply risk management concepts", topics: ["Threat and vulnerability identification", "Risk analysis: qualitative and quantitative (SLE, ALE, ARO)", "Risk response: avoid, transfer (insurance), mitigate, accept", "Control types and categories", "Control assessments", "Continuous monitoring and measurement", "Reporting", "Continuous improvement and maturity models", "Risk frameworks: ISO, NIST, COBIT, SABSA, PCI"] },
      { id: "1.10", title: "Understand and apply threat modeling concepts and methodologies", topics: ["STRIDE", "PASTA", "Attack trees", "DREAD and prioritising threats", "When in the lifecycle to threat model"] },
      { id: "1.11", title: "Apply Supply Chain Risk Management (SCRM) concepts", topics: ["Supplier risks: tampering, counterfeits, implants", "Third-party assessment and monitoring", "Minimum security and service level requirements", "Silicon root of trust and physically unclonable functions", "Software bill of materials (SBOM)"] },
      { id: "1.12", title: "Establish and maintain a security awareness, education, and training program", topics: ["Awareness vs training vs education", "Methods: phishing simulation, security champions, gamification", "Periodic content review (AI, blockchain, cryptocurrency)", "Measuring program effectiveness"] }
    ]},
    { n: 2, name: "Asset Security", short: "Assets", weight: 10, objectives: [
      { id: "2.1", title: "Identify and classify information and assets", topics: ["Data classification", "Asset classification"] },
      { id: "2.2", title: "Establish information and asset handling requirements", topics: ["Marking and labelling", "Handling, storage and transport rules"] },
      { id: "2.3", title: "Provision information and assets securely", topics: ["Information and asset ownership", "Asset inventory (tangible and intangible)", "Asset management"] },
      { id: "2.4", title: "Manage data lifecycle", topics: ["Data roles: owner, controller, custodian, processor, subject", "Data collection and location", "Data maintenance", "Data retention", "Data remanence", "Data destruction: clear, purge, destroy"] },
      { id: "2.5", title: "Ensure appropriate asset retention (e.g., End of Life (EOL), End of Support)", topics: ["End of life vs end of support", "Retention schedules"] },
      { id: "2.6", title: "Determine data security controls and compliance requirements", topics: ["Data states: at rest, in transit, in use", "Scoping and tailoring", "Standards selection", "Protection methods: DRM, DLP, CASB"] }
    ]},
    { n: 3, name: "Security Architecture and Engineering", short: "Architecture", weight: 13, objectives: [
      { id: "3.1", title: "Research, implement and manage engineering processes using secure design principles", topics: ["Threat modeling", "Least privilege", "Defense in depth", "Secure defaults", "Fail securely", "Segregation of duties", "Keep it simple and small", "Zero trust / trust but verify", "Privacy by design", "Shared responsibility", "Secure access service edge (SASE)"] },
      { id: "3.2", title: "Understand the fundamental concepts of security models (e.g., Biba, Star Model, Bell-LaPadula)", topics: ["Bell-LaPadula (confidentiality)", "Biba (integrity)", "Clark-Wilson", "Brewer-Nash", "State machine, lattice and information flow models"] },
      { id: "3.3", title: "Select controls based upon systems security requirements", topics: ["Requirements to controls", "Common Criteria and assurance levels", "Certification and accreditation (authorization)"] },
      { id: "3.4", title: "Understand security capabilities of Information Systems (IS) (e.g., memory protection, Trusted Platform Module (TPM), encryption/decryption)", topics: ["Memory protection and process isolation", "Trusted Platform Module (TPM)", "Hardware security modules", "Trusted computing base and reference monitor"] },
      { id: "3.5", title: "Assess and mitigate the vulnerabilities of security architectures, designs, and solution elements", topics: ["Client and server systems", "Database systems", "Cryptographic systems", "Industrial control systems (ICS)", "Cloud: SaaS, IaaS, PaaS", "Distributed systems", "IoT and embedded systems", "Microservices and APIs", "Containers and serverless", "High-performance and edge computing", "Virtualized systems"] },
      { id: "3.6", title: "Select and determine cryptographic solutions", topics: ["Cryptographic lifecycle and algorithm selection", "Symmetric, asymmetric, elliptic curve, quantum", "Public key infrastructure (PKI)", "Key management (rotation, escrow)", "Digital signatures and certificates", "Hashing"] },
      { id: "3.7", title: "Understand methods of cryptanalytic attacks", topics: ["Brute force", "Ciphertext only, known plaintext, chosen ciphertext", "Frequency analysis", "Implementation, side-channel, fault injection, timing", "Man-in-the-middle", "Pass the hash", "Kerberos exploitation", "Ransomware"] },
      { id: "3.8", title: "Apply security principles to site and facility design", topics: ["Crime prevention through environmental design (CPTED)", "Site selection", "Layered physical defense"] },
      { id: "3.9", title: "Design site and facility security controls", topics: ["Wiring closets and IDFs", "Server rooms and data centers", "Media and evidence storage", "Restricted and work areas", "Utilities and HVAC", "Environmental threats", "Fire prevention, detection and suppression", "Power: redundant and backup"] },
      { id: "3.10", title: "Manage the information system lifecycle", topics: ["Stakeholder needs and requirements analysis", "Architectural design", "Development, integration, verification and validation", "Transition and deployment", "Operations and maintenance", "Retirement and disposal"] }
    ]},
    { n: 4, name: "Communication and Network Security", short: "Network", weight: 13, objectives: [
      { id: "4.1", title: "Apply secure design principles in network architectures", topics: ["OSI and TCP/IP models", "IPv4 and IPv6 addressing types", "Secure protocols: IPSec, SSH, TLS", "Multilayer and converged protocols (iSCSI, VoIP)", "Transport architecture and planes", "Performance metrics", "Traffic flows: north-south, east-west", "Physical and logical segmentation", "Micro-segmentation", "Edge networks", "Wireless: Wi-Fi, Bluetooth, Zigbee, satellite", "Cellular: 4G, 5G", "CDN, SDN, SD-WAN, VPC", "Network monitoring and management"] },
      { id: "4.2", title: "Secure network components", topics: ["Infrastructure operation: redundant power, warranty, support", "Transmission media", "Network access control (NAC)", "Endpoint security"] },
      { id: "4.3", title: "Implement secure communication channels according to design", topics: ["Voice, video and collaboration", "Remote access", "Data communications (backhaul, satellite)", "Third-party connectivity"] }
    ]},
    { n: 5, name: "Identity and Access Management (IAM)", short: "IAM", weight: 13, objectives: [
      { id: "5.1", title: "Control physical and logical access to assets", topics: ["Information", "Systems", "Devices", "Facilities", "Applications", "Services"] },
      { id: "5.2", title: "Design identification and authentication strategy (e.g., people, devices, and services)", topics: ["Groups and roles", "AAA, MFA and passwordless", "Session management", "Registration, proofing and identity establishment", "Federated identity management", "Credential management (password vaults)", "Single sign-on", "Just-in-time access"] },
      { id: "5.3", title: "Federated identity with a third-party service", topics: ["On-premises", "Cloud", "Hybrid"] },
      { id: "5.4", title: "Implement and manage authorization mechanisms", topics: ["RBAC", "Rule-based", "MAC", "DAC", "ABAC", "Risk-based", "Policy decision and enforcement points"] },
      { id: "5.5", title: "Manage the identity and access provisioning lifecycle", topics: ["Account access review", "Provisioning and deprovisioning", "Service account management", "Role definition and transition", "Privilege escalation and auditing it"] },
      { id: "5.6", title: "Implement authentication systems", topics: ["SAML", "OAuth and OpenID Connect", "Kerberos", "RADIUS, TACACS+, Diameter"] }
    ]},
    { n: 6, name: "Security Assessment and Testing", short: "Testing", weight: 12, objectives: [
      { id: "6.1", title: "Design and validate assessment, test, and audit strategies", topics: ["Internal", "External", "Third-party", "Location: on-premises, cloud, hybrid"] },
      { id: "6.2", title: "Conduct security control testing", topics: ["Vulnerability assessment", "Penetration testing; red, blue, purple teams", "Log reviews", "Synthetic transactions", "Code review and testing", "Misuse case testing", "Coverage analysis", "Interface testing", "Breach attack simulation", "Compliance checks"] },
      { id: "6.3", title: "Collect security process data (e.g., technical and administrative)", topics: ["Account management", "Management review and approval", "Key performance and risk indicators", "Backup verification", "Training and awareness", "DR and BC data"] },
      { id: "6.4", title: "Analyze test output and generate report", topics: ["Remediation", "Exception handling", "Ethical disclosure"] },
      { id: "6.5", title: "Conduct or facilitate security audits", topics: ["Internal", "External", "Third-party", "SOC reports", "Location: on-premises, cloud, hybrid"] }
    ]},
    { n: 7, name: "Security Operations", short: "Operations", weight: 13, objectives: [
      { id: "7.1", title: "Understand and comply with investigations", topics: ["Evidence collection and handling, chain of custody", "Reporting and documentation", "Investigative techniques", "Digital forensics tools and procedures", "Artifacts: data, computer, network, mobile"] },
      { id: "7.2", title: "Conduct logging and monitoring activities", topics: ["IDPS", "SIEM", "Continuous monitoring and tuning", "Egress monitoring", "Log management", "Threat intelligence and hunting", "UEBA"] },
      { id: "7.3", title: "Perform Configuration Management (CM) (e.g., provisioning, baselining, automation)", topics: ["Provisioning", "Baselining", "Automation"] },
      { id: "7.4", title: "Apply foundational security operations concepts", topics: ["Need to know and least privilege", "Segregation of duties", "Privileged account management", "Job rotation", "Service level agreements"] },
      { id: "7.5", title: "Apply resource protection", topics: ["Media management", "Media protection techniques", "Data at rest and in transit"] },
      { id: "7.6", title: "Conduct incident management", topics: ["Detection", "Response", "Mitigation", "Reporting", "Recovery", "Remediation", "Lessons learned"] },
      { id: "7.7", title: "Operate and maintain detection and preventative measures", topics: ["Firewalls: NGFW, WAF, network", "IDS and IPS", "Allow and deny lists", "Third-party security services", "Sandboxing", "Honeypots and honeynets", "Anti-malware", "ML and AI based tools"] },
      { id: "7.8", title: "Implement and support patch and vulnerability management", topics: ["Patch lifecycle and testing", "Vulnerability scanning and prioritisation"] },
      { id: "7.9", title: "Understand and participate in change management processes", topics: ["Request, review, approve, test, implement, document", "Change advisory board", "Emergency changes"] },
      { id: "7.10", title: "Implement recovery strategies", topics: ["Backup strategies: full, incremental, differential; onsite, offsite, cloud", "Recovery sites: hot, warm, cold, mobile, reciprocal", "Multiple processing sites", "Resilience, high availability, QoS, fault tolerance, RAID"] },
      { id: "7.11", title: "Implement Disaster Recovery (DR) processes", topics: ["Response", "Personnel", "Communications", "Assessment", "Restoration", "Training and awareness", "Lessons learned"] },
      { id: "7.12", title: "Test Disaster Recovery Plans (DRP)", topics: ["Read-through / tabletop", "Walkthrough", "Simulation", "Parallel", "Full interruption", "Communicating results"] },
      { id: "7.13", title: "Participate in Business Continuity (BC) planning and exercises", topics: ["BCP roles", "Plan maintenance", "Exercises"] },
      { id: "7.14", title: "Implement and manage physical security", topics: ["Perimeter controls", "Internal controls"] },
      { id: "7.15", title: "Address personnel safety and security concerns", topics: ["Travel", "Training: insider threat, social media, MFA fatigue", "Emergency management", "Duress"] }
    ]},
    { n: 8, name: "Software Development Security", short: "Software", weight: 10, objectives: [
      { id: "8.1", title: "Understand and integrate security in the Software Development Life Cycle (SDLC)", topics: ["Methodologies: Waterfall, Agile, DevOps, DevSecOps, SAFe", "Maturity models: CMM, SAMM", "Operation and maintenance", "Change management", "Integrated product team"] },
      { id: "8.2", title: "Identify and apply security controls in software development ecosystems", topics: ["Programming languages", "Libraries", "Tool sets and IDEs", "Runtime", "CI/CD", "Software configuration management", "Code repositories", "SAST, DAST, SCA, IAST"] },
      { id: "8.3", title: "Assess the effectiveness of software security", topics: ["Auditing and logging of changes", "Risk analysis and mitigation"] },
      { id: "8.4", title: "Assess security impact of acquired software", topics: ["COTS", "Open source", "Third-party", "Managed services", "Cloud services: SaaS, IaaS, PaaS"] },
      { id: "8.5", title: "Define and apply secure coding guidelines and standards", topics: ["Source-code weaknesses (OWASP Top 10, CWE)", "API security", "Secure coding practices", "Software-defined security"] }
    ]}
  ]
};
const QUESTIONS = [];
