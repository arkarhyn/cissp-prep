// Domain 3 deep tier, objectives 3.2 to 3.5. Original; see docs/CONTENT.md.
DEEP["3.2"] = [
  { h: "What a security model is for",
    pts: [
      "A security policy says what must be protected and from whom, in plain language. A security model restates that policy as precise rules, so the design can be checked against it.",
      "The chain runs policy, then model, then design, then mechanisms. Models are abstract. They say nothing about products or settings.",
      "Each classic model aims at one goal: confidentiality (Bell-LaPadula), integrity (Biba, Clark-Wilson) or conflict of interest (Brewer-Nash).",
      "Always ask first: which goal does the scenario protect? That one question sorts most exam items."
    ],
    ex: "A policy says 'secret plans must not leak'. The model turns that into 'a subject may not read above its clearance and may not write below it'. The system designer then builds mechanisms that enforce those two rules." },
  { h: "State machine model",
    pts: [
      "A state is a snapshot of the system: who holds which access to what at one moment. A transition is an operation that moves the system from one state to the next.",
      "The system is secure if it starts in a secure state and every permitted transition leads to another secure state.",
      "Many other models, including Bell-LaPadula, are built as state machines, so the idea underlies them.",
      "It also explains why systems fail securely: an error should land in a secure state, not an undefined one."
    ],
    ex: "Picture a door lock with two states, locked and unlocked. The model lists which actions may move it between them and proves that no sequence of allowed actions leaves it unlocked without a valid key." },
  { h: "Lattice and information flow",
    pts: [
      "A lattice arranges labels (a level plus optional compartments) in a partial order. One label dominates another if its level is at least as high and it holds all of the other's compartments.",
      "Access is allowed only when the subject's label dominates the object's label for reading. Two labels can be incomparable, such as two different compartments at the same level.",
      "Information flow models focus on the direction of data movement. They block flows that would move data into a place where it should not be, whatever the route.",
      "Noninterference is a related idea: actions at a high level must not change what a low level can observe."
    ],
    ex: "Alex holds Secret with compartment A. A document is Secret with compartments A and B. Alex's label does not dominate the document's label (no B), so access is denied even though the levels match." },
  { h: "Bell-LaPadula: confidentiality",
    pts: [
      "Simple security property: no read up. A subject cannot read an object classified above its clearance.",
      "Star (*) property: no write down. A subject cannot write to an object classified below its level, so secrets cannot be copied into a lower classified place.",
      "Strong star property: a subject can read and write only at exactly its own level.",
      "Discretionary security property: within the mandatory rules, an access matrix lets owners grant rights at their own discretion."
    ],
    ex: "A Secret analyst may read Confidential and Secret documents but not Top Secret (no read up). The analyst may not save notes into a Confidential file (no write down). Under the strong star rule, the analyst could use only Secret objects." },
  { h: "Biba: integrity",
    pts: [
      "Biba reverses Bell-LaPadula to protect integrity, using integrity levels instead of secrecy levels.",
      "Simple integrity axiom: no read down. A subject should not read lower integrity data, which could contaminate its work.",
      "Star integrity axiom: no write up. A lower integrity subject must not alter higher integrity data.",
      "Invocation property: a subject must not call on a subject of higher integrity. Biba protects data from corruption but does not address confidentiality."
    ],
    ex: "A reporting tool at high integrity must not pull figures from an untrusted spreadsheet (no read down). A script that processes web uploads must not write into the master ledger (no write up)." },
  { h: "Clark-Wilson: integrity for business",
    pts: [
      "Constrained data items (CDIs) are the protected data. Unconstrained data items (UDIs) are not yet validated, such as raw input.",
      "Transformation procedures (TPs) are the only certified way to change a CDI. Integrity verification procedures (IVPs) check that CDIs are valid.",
      "Access is a triple: an authorized subject uses a certified TP on a CDI. Users never touch CDIs directly.",
      "The model enforces separation of duties and auditing, and it is the one that stresses well-formed transactions."
    ],
    ex: "A clerk cannot edit the ledger file directly. The clerk uses the posting program (a TP) to record a payment, a second person approves it, and a nightly check (an IVP) confirms the books still balance." },
  { h: "Brewer-Nash: the Chinese Wall",
    pts: [
      "It prevents conflicts of interest where a subject could see data from competing parties.",
      "Data is grouped into company datasets, and datasets of competitors form a conflict of interest class.",
      "Access rights are dynamic. Once a subject has read one company's data in a class, access to competitors in that class is blocked.",
      "It is the model to pick for consultants, brokers and similar firms that serve rival clients."
    ],
    ex: "A consultant opens Bank A's files. From then on the system refuses the same consultant access to Bank B's files, yet still allows files of a company in a different class, such as a retailer." },
  { h: "Choosing between the models",
    pts: [
      "Confidentiality with labels and clearances: Bell-LaPadula. Integrity with levels: Biba. Integrity through controlled programs and separation of duties: Clark-Wilson. Competing clients: Brewer-Nash.",
      "Bell-LaPadula and Biba are mirror images. If a scenario says 'secrecy' or 'leak', think Bell-LaPadula. If it says 'corrupt' or 'trusted data', think Biba.",
      "Clark-Wilson is the commercial model: transactions, certified programs, audits. Brewer-Nash is the only one whose rules change with a user's history.",
      "A state machine, a lattice and an information flow model are ways to structure and prove these rules."
    ] },
  { h: "Exam angles",
    pts: [
      "The exam gives a rule or a scenario and asks for the model. Name the goal first, then the direction of the rule.",
      "Tempting wrong answers swap Biba and Bell-LaPadula. Check whether the scenario protects secrecy or accuracy.",
      "Clark-Wilson answers mention programs, triples, separation of duties. Level based answers do not fit.",
      "Models are theory. A question asking what the organization should do is about policy and requirements, not about picking a model."
    ] }
];

DEEP["3.3"] = [
  { h: "From requirements to controls",
    pts: [
      "Control selection starts with requirements. They come from the data classification, laws and contracts, business needs and the risk assessment.",
      "The order is requirements, then controls, then implementation, then assessment. Picking a product first inverts it.",
      "Controls are chosen by type (preventive, detective, corrective) and by category (administrative, technical, physical) to cover the risk.",
      "Cost matters. A control should cost less than the loss it prevents, and senior management decides how much residual risk to accept."
    ],
    ex: "A system will hold regulated customer data. Classification says confidential, the law demands encryption and breach notice, and the risk assessment shows insider access as the top threat. Those three inputs, not a vendor brochure, define the control set." },
  { h: "Baselines, tailoring and compensating controls",
    pts: [
      "A baseline is a starting set of controls for a given impact or sensitivity level. Using one saves effort and gives consistency.",
      "Scoping removes controls that do not apply. Tailoring adjusts parameters and adds controls that the risk demands.",
      "A compensating control gives equivalent protection when a required control cannot be used. It is documented and approved.",
      "Every change from the baseline is recorded with the reason, so assessors and auditors can follow the decision."
    ],
    ex: "A baseline requires automatic screen lock. A kiosk must stay on display, so the team adds a locked enclosure and camera coverage as a compensating control, documents the reason and has it approved." },
  { h: "Common Criteria vocabulary",
    pts: [
      "Target of Evaluation (TOE): the product or system being evaluated, in a stated configuration.",
      "Protection Profile (PP): an implementation independent set of requirements for a class of products, written by a user community or agency.",
      "Security Target (ST): the vendor's document stating what a particular TOE claims to do and how. Evaluation tests those claims.",
      "Security Functional Requirements say what the product does. Security Assurance Requirements say how much evidence and rigor back the claims."
    ],
    ex: "A group of buyers writes a PP for network firewalls. A vendor writes an ST for its own model, claiming to meet that PP. A lab evaluates the model against the ST and reports the assurance level reached." },
  { h: "Assurance levels (EALs)",
    pts: [
      "An Evaluation Assurance Level is a package of assurance requirements. Higher levels mean a more rigorous evaluation, with more design review and testing.",
      "A level measures confidence in the claims, not the number of features or the strength of the protection itself.",
      "A product with few functions can still reach a high level. A product with many functions may sit at a low one.",
      "The result applies to the evaluated version and configuration. A changed configuration may fall outside it."
    ],
    ex: "Two products are evaluated. One has fewer features but a higher level. The higher level tells you the lab examined it more deeply, not that it is better at your specific task." },
  { h: "Certification and accreditation (authorization)",
    pts: [
      "Certification is the technical and nontechnical evaluation of a system's controls against its requirements.",
      "Accreditation is management's formal acceptance of the residual risk and approval to operate. Current practice calls it authorization.",
      "The official who authorizes is a senior manager accountable for the risk, such as an authorizing official, not the tester or builder.",
      "Authorization is reviewed when the system changes significantly or on a schedule, and conditions may be attached."
    ],
    ex: "The assessor reports that three low risks remain. The authorizing official reads the report, weighs the business need, accepts the risk in writing and sets a date to fix two of the items." },
  { h: "Exam angles",
    pts: [
      "Requirements and risk come first, then controls. If an answer starts with a product, it is usually a trap.",
      "EAL equals assurance, not features and not blanket approval. Match the evaluated configuration to the intended use.",
      "Know who decides: senior management or the authorizing official accepts the risk. Engineers advise.",
      "Documented tailoring and compensating controls beat silent exceptions or abandoning the baseline."
    ] }
];

DEEP["3.4"] = [
  { h: "The big picture: where each capability lives",
    pts: [
      "Four layers appear on the exam. The operating system and CPU separate memory and processes. A chip on one device (TPM) protects that device's keys. A shared appliance (HSM) protects high-value keys for many systems. An isolated area (enclave) protects data in use.",
      "The concepts that tie them together are the trusted computing base and the reference monitor, which describe what must be trusted and how access is mediated.",
      "When a question names a capability, ask three things: what does it protect, where does it live, and who can reach it?"
    ],
    ex: "A bank laptop uses OS memory protection to separate programs, a TPM to hold its disk key, a data center HSM to sign certificates, and an enclave on the server to process card data without exposing it to the host." },
  { h: "Memory protection",
    pts: [
      "Memory protection stops a process from reading or writing memory it does not own, including the kernel's memory. Violations cause a fault rather than data exposure.",
      "The operating system and CPU enforce it: each process gets its own virtual address space, mapped to physical memory by hardware, with access flags on pages (read, write, execute).",
      "Privilege modes, such as kernel mode and user mode, mean that ordinary programs cannot run the most sensitive instructions.",
      "Related defenses make memory attacks harder: marking data areas nonexecutable and randomizing memory layout. They reduce exploitation but do not replace isolation."
    ],
    ex: "A word processor tries to read the memory of a banking program. The CPU checks the page mapping, finds the address is not in the word processor's space, and raises a fault. The data is never returned." },
  { h: "Process isolation",
    pts: [
      "Process isolation gives each process its own address space and resources, so a crash or compromise in one does not directly harm others.",
      "Processes talk only through controlled channels provided by the operating system, such as defined message passing.",
      "Virtualization applies the idea to whole systems: a hypervisor separates virtual machines. Containers isolate processes but share the host kernel.",
      "Weak isolation lets one tenant or application reach another. This is why shared systems depend heavily on it."
    ],
    ex: "Two tenants share a physical server. The hypervisor gives each its own virtual memory and devices. A bug that crashes one tenant's system leaves the other running, and neither can read the other's memory." },
  { h: "Trusted computing base and reference monitor",
    pts: [
      "The trusted computing base (TCB) is the totality of hardware, firmware and software that enforces the security policy. Everything inside must be trusted, because a flaw there can defeat all other controls.",
      "The reference monitor is a concept: an abstract machine that mediates every access of a subject to an object against the access policy.",
      "It must be tamper resistant, always invoked (no bypass) and small enough to be analyzed and verified.",
      "The security kernel is the TCB part that implements the reference monitor. So: reference monitor is the idea, security kernel is the implementation, TCB is the wider set."
    ],
    ex: "A user asks to open a file. The request passes through the security kernel, which checks the user's rights against the policy and allows or denies it. No path lets the user reach the file without that check." },
  { h: "Trusted Platform Module (TPM)",
    pts: [
      "A TPM is a tamper-resistant chip in or attached to one device. Its keys do not leave it in usable form.",
      "Measured boot records fingerprints of firmware and boot components into the TPM as the device starts, so later software can see what actually ran.",
      "Sealing ties a secret, such as a disk encryption key, to a measured state. The key is released only if the boot state matches.",
      "Remote attestation lets the device prove its measured state to a verifier. Typical uses: full disk encryption, device identity and integrity checks."
    ],
    ex: "A laptop seals its disk key to its boot measurements. If an attacker changes the boot loader, the measurements differ, the TPM refuses to release the key and the disk stays locked." },
  { h: "Hardware security module (HSM)",
    pts: [
      "An HSM is a tamper-resistant device (appliance, card or cloud service) that generates, stores and uses cryptographic keys. Applications send data in and receive results, and the key never leaves in the clear.",
      "It is built for high-value keys and many users: certificate authority keys, payment keys, code signing keys, database encryption keys.",
      "HSMs are usually validated against recognized standards, and they support split control and strong audit.",
      "They are shared infrastructure with their own management processes, such as key ceremonies and backup."
    ],
    ex: "A certificate authority keeps its signing key in an HSM. Servers send certificate requests to it and receive signatures. Administrators can use the key but cannot copy it out." },
  { h: "Secure enclaves and TEEs, and the TPM versus HSM confusion",
    pts: [
      "A secure enclave or trusted execution environment is an isolated region of a processor where code and data run protected from the rest of the system, including the operating system and administrators. It protects data in use.",
      "TPM: one device, local keys, boot integrity. HSM: shared, high-value keys, many clients, signing and encryption service.",
      "A TPM is not a mini HSM for a data center, and an HSM does not measure a laptop's boot. Both hold keys, which is why they get confused.",
      "Disk encryption protects data at rest. A TPM protects its key. An enclave protects data while it is processed."
    ],
    ex: "Need: release a laptop's disk key only after a clean boot, so choose a TPM. Need: sign thousands of certificates a day for many servers, so choose an HSM. Need: process secrets on a host the administrator cannot inspect, so choose an enclave." },
  { h: "Exam angles",
    pts: [
      "Match the need to the layer: process separation is OS and hardware, per device keys are TPM, shared key service is HSM, data in use is an enclave.",
      "Tempting wrong answers: a TPM for shared keys, encryption for process isolation, or the whole system when the question asks for the TCB.",
      "Reference monitor is the concept, security kernel is the implementation. Its three properties: always invoked, tamper resistant, verifiable.",
      "A manager's question may ask what must be in place for the capability to help, such as enabling it, managing recovery and setting policy."
    ] }
];

DEEP["3.5"] = [
  { h: "Finding weaknesses in an architecture",
    pts: [
      "Assessing an architecture means asking, for each element: what does it expose, who can reach it, what happens when it fails, and who owns its upkeep.",
      "Weaknesses usually come from design choices: flat networks, shared credentials, missing segmentation, unmanaged assets and misconfiguration. Single bugs are only part of it.",
      "The fix should match the cause: redesign, segmentation, governance or a compensating control. A patch alone seldom does.",
      "Risk decisions stay with management. The architect describes the weakness, the options and the residual risk."
    ] },
  { h: "Client, server and database systems",
    pts: [
      "Client side risks: unpatched software, local malware, lost devices and users who run untrusted code. Controls: hardening, endpoint protection, encryption and least privilege.",
      "Servers concentrate data and services. Controls: minimal services, hardened configuration, patching, segmentation and monitoring.",
      "Databases face aggregation (combining low-sensitivity facts to make a sensitive one) and inference (deducing a hidden value from permitted results).",
      "Database controls: views, granular permissions, limiting query results, polyinstantiation (different versions of a record for different levels) and auditing."
    ],
    ex: "An analyst may see only averages by department. By asking for the average of a department of one person, the analyst learns that person's salary. That is inference, and a minimum group size for queries counters it." },
  { h: "Cryptographic systems",
    pts: [
      "Weak points sit more in the use than the mathematics: obsolete algorithms, short keys, poor random numbers, bad key storage and flawed implementations.",
      "Side channel attacks read information from timing, power use or similar leaks of the device doing the work, not from the algorithm.",
      "Key management is the common failure: keys left in code, never rotated or backed up without protection.",
      "Mitigations: approved algorithms, protected key storage (HSM, TPM), tested implementations and an owner for the key lifecycle."
    ] },
  { h: "Industrial control systems",
    pts: [
      "Industrial control systems (ICS) and SCADA systems monitor and run physical processes. Human safety and process availability come first.",
      "Equipment is long lived, often cannot be patched quickly and may use protocols designed without security.",
      "Controls: segment the control network from the business network, restrict remote access, test changes offline before applying and monitor.",
      "When a fix cannot be applied, use compensating controls and plan the change for a maintenance window."
    ],
    ex: "A vendor patch for a controller is released. The team tests it on a spare unit, schedules it for a planned shutdown, and in the meantime blocks the vulnerable service at the network boundary." },
  { h: "Cloud and shared responsibility",
    pts: [
      "In SaaS the provider runs the platform and application. The customer remains responsible for data, user access and settings.",
      "In PaaS the customer also owns its applications and their configuration. In IaaS the customer also manages guest operating systems, patching and network rules.",
      "The provider always secures its facilities and underlying hardware. Accountability for data stays with the customer in every model.",
      "Common failures: misconfigured storage, excess permissions, weak identity management and unclear ownership."
    ],
    ex: "A team moves a server to IaaS and assumes the provider patches it. The provider patches the hypervisor but the guest operating system is the customer's job, and an unpatched flaw is later exploited." },
  { h: "Distributed systems, IoT and embedded devices",
    pts: [
      "Distributed systems spread work across many nodes. Weak points: trust between nodes, inconsistent security settings, communication links and a larger attack surface.",
      "IoT and embedded devices often have hard-coded credentials, no update path, weak defaults and long lives in the field.",
      "Controls: asset inventory, segmentation, unique credentials, secure update ability and procurement requirements that demand these.",
      "For devices that cannot be fixed, isolate them and restrict what they can reach."
    ] },
  { h: "Microservices, APIs, containers and serverless",
    pts: [
      "Microservices and APIs multiply entry points. Every call needs authentication, authorization, input validation and rate limiting. Returning only the needed data limits exposure.",
      "Containers share the host kernel, so isolation is weaker than between virtual machines. Control the images used, scan them, and limit privileges.",
      "Serverless moves infrastructure to the provider, while the customer still owns code, permissions and data. Function permissions should be minimal.",
      "Secrets must not live in code or images. Use managed secret storage."
    ],
    ex: "An API accepts a record number and returns the record without checking who asks. Any user can change the number and read others' records. The fix is to authorize each request against the caller's rights." },
  { h: "High-performance, edge and virtualized systems",
    pts: [
      "High-performance computing clusters share resources among many users and favor speed, so segmentation, access control and data handling need care.",
      "Edge computing places processing close to devices, often in less controlled locations. Expect physical exposure, limited management and many sites to patch.",
      "Virtualization risks: hypervisor flaws, VM escape, weak isolation between tenants and VM sprawl, where forgotten machines go unpatched.",
      "Control sprawl with governance: register, own, patch and retire every virtual machine."
    ] },
  { h: "Exam angles",
    pts: [
      "Identify the weakness, then choose the control that treats its cause: segmentation, governance, redesign or compensating controls.",
      "Industrial and safety systems: safety and availability beat quick patching. Test first, schedule, compensate.",
      "Cloud: the data and access are always the customer's. Know the line for each service model.",
      "Tempting wrong answers fix a symptom: patch once, hide the address, add an agent. The best answer closes the gap or governs the cause."
    ] }
];
