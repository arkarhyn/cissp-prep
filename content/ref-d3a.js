// Domain 3 refreshers, objectives 3.1 to 3.5. Original; see docs/CONTENT.md.
REFRESH["3.1"] = {
  key: [
    "Threat modeling finds design flaws before code exists. Identify assets, entry points and threat actors, then rank the threats and decide on mitigations while changes are still cheap.",
    "Least privilege gives each subject only the access needed for its task. Segregation of duties splits a critical task so that no single person can complete it alone.",
    "Defense in depth layers independent controls (administrative, technical, physical) so that one failure does not expose the asset.",
    "Secure defaults means the out-of-the-box configuration is the safe one. Fail securely means that on error the system lands in a protective state, such as denying access.",
    "Keep it simple and small: fewer components and less code mean a smaller attack surface and fewer places for mistakes.",
    "Zero trust drops the idea that network location earns trust. Every request is verified (identity, device, context) and authorized with least privilege. Trust but verify adds independent checking.",
    "Privacy by design builds privacy into the system from the start, collecting only needed data and making the protective setting the default.",
    "Shared responsibility splits duties between cloud provider and customer by service model. SASE delivers networking and security functions together as a cloud service close to users."
  ],
  lens: "ISC2 treats security as a design decision made early and owned by management. Choose the principle that fixes the cause in the design, not a bolt-on technical patch.",
  traps: [
    "Adding monitoring or a scanner when the real problem is that one person holds conflicting duties. Detection does not replace separating the duties.",
    "Treating the internal network as trusted. Zero trust assumes that location proves nothing and checks each request.",
    "Assuming the cloud provider secures everything. Accountability for data and access always stays with the customer."
  ],
  memo: [
    "Principles: least privilege, defense in depth, secure defaults, fail securely, separation of duties, simplicity, zero trust, privacy by design",
    "Threat modeling happens in design, before and during build, not only after release",
    "Fail securely (safe state) differs from fail open, which favors availability over protection",
    "Shared responsibility: the data and its access control are always the customer's",
    "Zero trust: never trust by location, always verify, grant least privilege"
  ],
  src: ["sp800-207", "owasp-tm", "sp800-53"]
};

REFRESH["3.2"] = {
  key: [
    "A security model turns a policy into precise rules that a system can enforce and that can be reasoned about. Policy comes first, the model formalizes it, and the design implements it.",
    "Bell-LaPadula protects confidentiality. Simple security property: no read up. Star property: no write down. Strong star property: read and write only at the subject's own level.",
    "Biba protects integrity and is the mirror image: no read down (simple integrity) and no write up (star integrity). Its invocation property bars a subject from calling a higher integrity subject.",
    "Clark-Wilson protects integrity in commercial settings. Subjects reach constrained data items only through certified transformation procedures, with separation of duties and auditing.",
    "Brewer-Nash (Chinese Wall) prevents conflicts of interest. Access rights change dynamically with what a subject has already touched within a conflict of interest class.",
    "A state machine model proves that a system starts in a secure state and every allowed transition leads to another secure state.",
    "A lattice orders security labels so that access depends on one label dominating another. Information flow models control which direction data may move between labels."
  ],
  lens: "ISC2 wants you to match the model to the goal: confidentiality, integrity or conflict of interest. Models are abstract rules, not products or configurations.",
  traps: [
    "Mixing up Bell-LaPadula and Biba. Both forbid moves in opposite directions, so tie each to its goal first: confidentiality or integrity.",
    "Calling Clark-Wilson a level-based model. It uses programs, data items and access triples, not clearance levels.",
    "Assuming a model is a control you can buy. A model guides design and evaluation, and it is implemented through mechanisms."
  ],
  memo: [
    "Bell-LaPadula: no read up, no write down (confidentiality)",
    "Biba: no read down, no write up (integrity)",
    "Clark-Wilson: subject, transformation procedure, constrained data item (access triple)",
    "Brewer-Nash: dynamic access, conflict of interest classes",
    "Clark-Wilson parts: CDI, UDI, TP, IVP"
  ],
  src: ["outline"]
};

REFRESH["3.3"] = {
  key: [
    "Control selection starts from requirements: the data classification, legal and contractual duties, and the risk assessment. Controls follow the requirements, not the other way round.",
    "Organizations often start from a control baseline, then tailor it: remove what does not apply, add what the risk demands, and record the reasons.",
    "Compensating controls are accepted when a required control cannot be met, provided they give equivalent protection and are documented.",
    "The Common Criteria evaluates a Target of Evaluation against a Security Target. A Protection Profile states requirements for a whole class of products.",
    "An Evaluation Assurance Level states how rigorous the evaluation was. It is not a feature count or a ranking of overall security.",
    "Certification is the technical assessment of how well controls meet requirements. Accreditation, now usually called authorization, is management's formal decision to accept the residual risk and allow operation."
  ],
  lens: "ISC2 expects requirements and risk to drive control choice, with senior management accepting the risk. Evaluation gives assurance for a stated configuration, not blanket approval.",
  traps: [
    "Picking a favorite product or the strongest technology before the requirements are known. Requirements and risk come first.",
    "Reading a high EAL as proof that a product suits your environment. It speaks to rigor of evaluation of a stated configuration.",
    "Treating certification as the approval to operate. Only the authorizing official accepts risk and grants authorization."
  ],
  memo: [
    "Order: requirements and risk, then baseline, tailor, implement, assess, authorize",
    "Protection Profile: needs of a product class. Security Target: one product's claims",
    "EAL measures assurance (rigor of evaluation), not functionality",
    "Certification is technical. Accreditation or authorization is management risk acceptance"
  ],
  src: ["cc", "sp800-53", "sp800-37"]
};

REFRESH["3.4"] = {
  key: [
    "Memory protection stops one process from reading or changing the memory of another or of the kernel. The operating system and processor enforce it with address space separation, privilege modes and access flags on memory pages.",
    "Process isolation gives each process its own address space and resources, so a failing or hostile process cannot disturb others. Virtualization extends the same idea to whole systems.",
    "A TPM is a chip bound to one device. It holds keys, can seal them to a measured boot state, and supports attestation that the platform booted as expected.",
    "A hardware security module is a tamper-resistant device that generates, stores and uses high-value keys without exposing them. It usually serves many systems and is validated against recognized standards.",
    "The trusted computing base is the totality of hardware, firmware and software that enforces the security policy. A flaw in it can undermine every other control, so it is kept small.",
    "The reference monitor is the concept that mediates every access by a subject to an object. It must be tamper resistant, always invoked and small enough to verify. A security kernel implements it.",
    "Secure enclaves, or trusted execution environments, run code and data in an isolated area that the rest of the system, including the administrator, cannot read."
  ],
  lens: "ISC2 asks what each capability protects and where it lives. Know the layer: operating system, device chip, shared appliance or isolated execution area.",
  traps: [
    "Choosing a TPM when keys must be shared across many servers. A TPM is bound to its own device, which is the case for an HSM.",
    "Confusing the reference monitor (a concept) with the security kernel (its implementation) or with the whole TCB.",
    "Assuming encryption alone isolates processes. Memory protection and isolation are operating system and hardware functions."
  ],
  memo: [
    "TPM: per device, keys and boot measurements, sealing and attestation",
    "HSM: shared appliance or card, protects and uses high-value keys",
    "Reference monitor rules: mediates all access, tamper resistant, small enough to verify",
    "TCB: all components that enforce security policy",
    "Enclave (TEE): isolated execution area protecting data in use"
  ],
  src: ["cc", "sp800-53"]
};

REFRESH["3.5"] = {
  key: [
    "Client and server systems carry endpoint risks: unpatched software, weak configuration, malware and lost devices. Servers concentrate data and services, so hardening and segmentation matter most there.",
    "Database risks include aggregation (combining low-sensitivity data into something sensitive) and inference (deducing hidden data from allowed results). Controls include views, granular permissions and query restrictions.",
    "Cryptographic systems fail through weak algorithms, poor key management and flawed implementations, including side channels, more often than through broken mathematics.",
    "Industrial control systems prioritize safety and availability. They run old software, so use segmentation, careful testing before patching and compensating controls.",
    "In the cloud, the service model sets who does what. SaaS leaves the customer data and access, PaaS adds applications, and IaaS adds the guest operating system. Misconfiguration is the common failure.",
    "Distributed systems, IoT and embedded devices widen the attack surface: many nodes, limited update ability, weak defaults. Microservices and APIs need authentication, authorization, input validation and rate limiting on each call.",
    "Containers share the host kernel, so isolation is weaker than a virtual machine. Serverless shifts infrastructure to the provider. Hypervisor flaws, VM sprawl and escape attacks are virtualization risks."
  ],
  lens: "ISC2 wants you to find the weakness in an architecture, then pick the control that fits the cause: segmentation, governance or a design change, not a one-off patch.",
  traps: [
    "Patching a control system as soon as a fix appears. Untested changes can disrupt a safety critical process.",
    "Assuming the provider secures the customer's data and configuration. Shared responsibility leaves those with the customer.",
    "Treating a container as equal to a VM for isolation. Containers share the kernel, so a kernel flaw affects them all."
  ],
  memo: [
    "ICS priority: safety, then availability, then the rest",
    "Aggregation: combine pieces. Inference: deduce hidden facts",
    "IaaS, PaaS, SaaS: customer responsibility shrinks from guest OS up to data and access only",
    "Containers share a kernel. VMs have separate guest kernels on a hypervisor",
    "APIs: authenticate, authorize, validate input, limit rate"
  ],
  src: ["sp800-53", "owasp-api", "sp800-207"]
};
