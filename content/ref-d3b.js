// Domain 3 refreshers, objectives 3.6 to 3.10. Original; see docs/CONTENT.md.
REFRESH["3.6"] = {
  key: [
    "Choose cryptography from the requirement: what is protected, for how long, by whom, and under which law or standard. Use vetted, standardized algorithms and never design your own. Plan for the whole lifecycle, including retirement of algorithms that weaken over time.",
    "Symmetric encryption uses one shared key. It is fast and suits bulk data, but the key must be distributed securely and n users need many pairwise keys.",
    "Asymmetric encryption uses a public and private key pair. It solves key distribution and enables signatures, but is slow, so real systems use it to exchange or wrap a symmetric session key (hybrid encryption).",
    "Elliptic curve cryptography gives comparable strength with much shorter keys, which suits constrained devices. Quantum computers threaten today's public key algorithms, so organizations track post-quantum standards and plan for crypto agility.",
    "PKI binds public keys to identities. A CA issues and signs certificates, a registration authority verifies requesters, and revocation is published through CRLs or OCSP. Relying parties trust the chain up to a trusted root.",
    "Key management covers generation, distribution, storage, use, rotation, archival and destruction. Escrow or recovery lets the organization retrieve keys, so it needs dual control and strong protection. Private keys belong in HSMs or equivalent where value is high.",
    "A digital signature is a hash of the message encrypted (signed) with the sender's private key. It gives integrity, authentication and nonrepudiation. Encryption alone gives confidentiality, not these.",
    "A hash is a one-way function producing a fixed-length digest. Any change to the input changes the digest. Hashes provide integrity, not confidentiality, and need collision resistance. A keyed hash (HMAC) also gives authentication."
  ],
  lens: "ISC2 asks which kind of cryptography meets a business need and who is accountable for keys. Pick the control that gives the required property (confidentiality, integrity, authentication, nonrepudiation), and treat key management as the real weakness.",
  traps: [
    "Reaching for the longest key or newest algorithm. The question is which property the business needs, and weak key management defeats strong algorithms.",
    "Using asymmetric encryption for everything. It is slow, so the usual best answer is a hybrid: asymmetric to exchange keys, symmetric for the data.",
    "Believing encryption provides integrity or nonrepudiation. Those come from hashes, MACs and digital signatures, and a shared symmetric key cannot prove who sent a message."
  ],
  memo: [
    "Confidentiality: encrypt with the recipient's public key. Signature: sign with the sender's private key, verify with the sender's public key.",
    "Digital signature = hash plus private key signing: integrity, authentication, nonrepudiation.",
    "Symmetric: fast, one key, key distribution problem. Asymmetric: slow, key pair, solves distribution.",
    "Key lifecycle: generate, distribute, store, use, rotate, archive, destroy.",
    "Certificate status: check the CRL or OCSP, not only validity dates and chain."
  ],
  src: ["sp800-57", "rfc8446"]
};

REFRESH["3.7"] = {
  key: [
    "Cryptanalysis tries to recover plaintext or keys without being given the key. Attack types are classed by what the attacker holds: ciphertext only, known plaintext, chosen plaintext or chosen ciphertext.",
    "Brute force tries every possible key. Longer keys raise the cost, but weak passwords and guessable keys make it feasible, so key space and key quality both matter.",
    "Frequency analysis exploits letter and pattern statistics in ciphertext. It breaks simple substitution ciphers and is a reason modern ciphers hide statistical patterns.",
    "Implementation attacks target the device or code, not the math. Side channels (timing, power, electromagnetic emissions) and fault injection force errors to leak keys. Strong algorithms can still fail when badly implemented.",
    "A man-in-the-middle attacker sits between two parties, relaying and altering traffic. Authenticated key exchange, certificate validation and mutual authentication defeat it.",
    "Pass the hash reuses a captured password hash to authenticate without knowing the password. Limit administrative logons, protect credential stores, and use unique local admin credentials.",
    "Kerberos exploitation includes ticket theft and replay, forging tickets after compromise of key material, and offline guessing of weak service account passwords. Time synchronization, strong secrets and monitoring reduce the risk.",
    "Ransomware encrypts or locks data for payment. Defenses are layered: tested offline backups, patching, least privilege, segmentation, awareness training and an incident response plan."
  ],
  lens: "ISC2 expects you to recognize the attack from its description and choose the control that fits its cause. Many answers are about process: backups, key protection, authentication, and incident response before technical tuning.",
  traps: [
    "Answering a side channel or implementation flaw with a longer key. The leak is in the device, so the fix is a hardened implementation.",
    "Treating ransomware as only a malware problem. The manager's answer is tested, protected backups and a response plan, and paying is not a control.",
    "Assuming encryption stops man-in-the-middle. Without authenticating the other party, you may encrypt a session straight to the attacker."
  ],
  memo: [
    "Attack classes by access: ciphertext only, known plaintext, chosen plaintext, chosen ciphertext.",
    "Brute force defeated by key length and strength; frequency analysis defeats simple substitution.",
    "Side channels: timing, power, electromagnetic, fault injection. Fix is implementation hardening.",
    "Pass the hash uses the hash itself as the credential; no password cracking needed.",
    "Ransomware: offline tested backup is the key recovery control."
  ],
  src: ["sp800-63b", "rfc4120"]
};

REFRESH["3.8"] = {
  key: [
    "Crime Prevention Through Environmental Design (CPTED) shapes the built environment to discourage crime. Its core strategies are natural surveillance, natural access control and territorial reinforcement, supported by maintenance.",
    "Natural surveillance arranges windows, lighting, landscaping and walkways so legitimate users can see activity, making offenders feel observed.",
    "Natural access control guides people to intended entrances using doors, fences, landscaping and signs, so unwanted paths are closed or unattractive.",
    "Territorial reinforcement makes ownership clear through boundaries, signage and upkeep, so intruders stand out. Good maintenance signals that the space is watched and cared for.",
    "Site selection weighs natural hazards (floods, earthquakes, storms), neighboring hazards (industrial, rail, airports), crime levels, visibility, utilities, emergency response access and room for growth. Keep the facility low profile.",
    "Layered physical defense (defense in depth) puts several barriers between a threat and the asset: perimeter, grounds, building envelope, interior zones, then the secure room or container. Each layer delays, detects or deters.",
    "Controls work together: deter, detect, delay, respond. Detection without response, or barriers without monitoring, only delays an intruder."
  ],
  lens: "ISC2 treats physical security as a risk decision made early and by design, with human safety first. Choosing and designing the site well is cheaper than adding controls to a poor one.",
  traps: [
    "Picking the site on cost or connectivity alone. Hazards and exposure are hard to fix afterward, so they come first.",
    "Treating a fence or guard as the whole answer. Layers matter, and each layer should detect, delay or deter, with a defined response.",
    "Confusing CPTED with hardware. CPTED is about shaping the environment and behavior, such as sightlines and clear boundaries, not installing locks and alarms."
  ],
  memo: [
    "CPTED strategies: natural surveillance, natural access control, territorial reinforcement (plus maintenance).",
    "Layers: perimeter, grounds, building, interior zones, secure room, asset.",
    "Four security functions: deter, detect, delay, respond.",
    "Site selection: natural hazards, neighbor hazards, crime, access for responders, utilities, low profile."
  ],
  src: ["sp800-53"]
};

REFRESH["3.9"] = {
  key: [
    "Wiring closets (IDFs) and the main distribution point hold network cabling and switches. Lock them, restrict and log access, keep them dry and cool, and do not share them with general storage.",
    "Server rooms and data centers need layered access (badge, biometric, mantrap where warranted), no exterior windows, no signage, monitored entry, and separation from public and work areas. Escorts and visitor logs apply to all non-staff.",
    "Media and evidence storage need locked, access-controlled areas with environmental protection and logged chain of custody. Evidence must be tracked from collection to disposal so it stays admissible.",
    "Restricted and work areas are zoned by sensitivity. The more sensitive the zone, the stricter the access control. Clean desk, visitor control and secure disposal support these areas.",
    "Utilities and HVAC need redundancy and protection. Temperature and humidity must stay in range: low humidity raises static discharge, high humidity encourages corrosion. Protect water and sewer lines from leaks, and add leak detection.",
    "Fire needs prevention, detection and suppression. Detectors include smoke (ionization, photoelectric), heat and flame types. Water suppression suits ordinary combustibles; gas or clean agents suit electrical areas; wet pipe, dry pipe, pre-action and deluge are sprinkler types.",
    "Power threats: surge and spike, sag and brownout, blackout and fault, and noise. Use surge protectors and line conditioners, a UPS for short outages, and a generator for long ones. Test them on a schedule.",
    "Human life safety overrides asset protection: exits, alarms, evacuation, and gas systems with delay and abort."
  ],
  lens: "ISC2 looks for a layered, risk-based design in which human safety wins every conflict. Detection and suppression must match the hazard, and everything, including backup power, must be maintained and tested.",
  traps: [
    "Choosing water or gas by what protects equipment best. Safety, the fire class and the room's occupancy decide, and pre-action limits accidental water discharge.",
    "Treating a UPS as long-term power. A UPS bridges to a generator or a safe shutdown, and the generator carries extended outages.",
    "Locking the server room but ignoring wiring closets and media storage. Any room holding network or evidence assets needs controlled access too."
  ],
  memo: [
    "Fire classes (US): A ordinary combustibles, B flammable liquids, C electrical equipment, D combustible metals, K cooking oils and fats.",
    "Sprinkler types: wet pipe, dry pipe, pre-action, deluge.",
    "Detector types: ionization, photoelectric, fixed or rate-of-rise heat, flame.",
    "Power problems: spike, surge, sag, brownout, blackout, fault, noise.",
    "Humidity: too low causes static, too high causes corrosion."
  ],
  src: ["sp800-53"]
};

REFRESH["3.10"] = {
  key: [
    "A system lifecycle runs from stakeholder needs and requirements analysis, through architectural design, development, integration, verification and validation, to transition and deployment, then operations and maintenance, and finally retirement and disposal.",
    "Stakeholder needs and requirements analysis is where security, privacy and compliance requirements are captured from the business, law and risk. Early requirements cost far less than retrofits.",
    "Architectural design turns requirements into a structure: security architecture, threat modeling and control selection happen here, before code or builds.",
    "Development and integration build and combine components under secure practices. Verification asks whether the system was built right (against the specification). Validation asks whether the right system was built (meets stakeholder needs).",
    "Transition and deployment move the system into production through change control, with testing, acceptance, and authorization by the accountable manager to accept residual risk.",
    "Operations and maintenance cover monitoring, patching, configuration and change management, backup, incident response and periodic reassessment. Security is continuous, not a launch milestone.",
    "Retirement and disposal archive required records per retention rules, sanitize media, revoke access and keys, update inventories and notify stakeholders."
  ],
  lens: "ISC2 wants security built in from the first stage and owned by management. Each stage has a security activity, and decisions such as authorization and disposal follow policy, not the project team's convenience.",
  traps: [
    "Adding security at testing or after launch. Requirements defined at the start are cheapest and most effective.",
    "Mixing up verification and validation. Verification checks against the specification; validation checks against the real stakeholder need.",
    "Treating retirement as simply wiping hardware. Retention duties, key and access revocation, and documented sanitization come first."
  ],
  memo: [
    "Lifecycle order: requirements, architecture, development and integration, verification and validation, deployment, operations and maintenance, retirement.",
    "Verification: built right. Validation: right system built.",
    "Authorization to operate is a management risk acceptance decision.",
    "Retirement: retain records, sanitize media, revoke access and keys, update inventory."
  ],
  src: ["sp800-37", "sp800-88"]
};
