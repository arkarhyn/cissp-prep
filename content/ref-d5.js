// Domain 5 refreshers. Original; see docs/CONTENT.md.
REFRESH["5.1"] = {
  key: [
    "Access control relates a subject (active: user, process, device) to an object (passive: file, database, room) through an operation. Decisions start from asset value, classification and the business need to know.",
    "Information: label and classify first, then grant by need to know and least privilege. Controls follow the data wherever it lives, including backups, exports and cloud copies.",
    "Systems and applications: enforce authentication, role-based permissions and separation of duties inside the system, and log privileged actions. Default to deny, then open only what a role requires.",
    "Devices: only registered, managed and compliant endpoints should reach company assets. Mobile device management, device certificates and health checks support this, including for personally owned devices.",
    "Facilities: layer controls (perimeter, building, floor, room) so one failure does not expose the asset. Visitors are escorted and logged, and preventive controls such as vestibules beat detective ones for stopping entry.",
    "Services: service and API access needs its own identities, scoped permissions and monitoring, not shared or all-powerful accounts. Third-party and cloud services extend your access boundary and must be governed.",
    "Logical and physical access are one program. A badge record can confirm or contradict a login, and removing a person's access has to cover both worlds on the same day."
  ],
  lens: "ISC2 wants access granted from business need and asset value, with layered preventive controls, never from convenience. The manager asks what is being protected and who truly needs it before choosing a mechanism.",
  traps: [
    "Buying a stronger lock or reader first: the question is usually who should have access at all, so classification and need to know come before the hardware.",
    "Treating personally owned or third-party devices and services as outside scope: any endpoint or service that touches company assets falls under your access policy and must be governed.",
    "Relying on guards or cameras to stop tailgating: detective controls record it afterward. Preventive, enforced controls such as vestibules and turnstiles are the stronger answer."
  ],
  memo: [
    "Subject = active requester; object = passive resource.",
    "Default to deny; least privilege plus need to know.",
    "Layered (defense in depth) physical zones: perimeter, building, floor, room.",
    "Preventive stops, detective records, corrective repairs, deterrent discourages.",
    "Visitors: sign in, badge as visitor, escort."
  ],
  src: ["sp800-53", "outline"]
};
REFRESH["5.2"] = {
  key: [
    "Identity and access management starts with registration: proof the person or entity exists and is who they claim (identity proofing) before any credential is issued. Weak proofing undermines every later control.",
    "Groups and roles let you grant access by function instead of by individual, which makes review, onboarding and removal manageable. Never assign rights to people directly where a role exists.",
    "AAA is authentication (who are you), authorization (what may you do) and accounting (what did you do). Multi-factor authentication combines different factor types: something you know, have or are. Passwordless methods replace the shared secret with a device-bound key or biometric.",
    "Session management limits the exposure of an authenticated session: timeouts, re-authentication for sensitive actions, secure token handling and termination at logout.",
    "Federated identity and single sign-on let one trusted authentication serve many systems, reducing password sprawl. The cost is concentration: the identity provider becomes a critical dependency to protect and make resilient.",
    "Credential management covers secure issuance, storage, rotation and revocation. Password vaults keep strong, unique secrets out of human memory and out of scripts, and record who retrieved them.",
    "Just-in-time access grants elevated rights only for a limited window and task, then removes them. It reduces standing privilege, the most valuable target for an attacker.",
    "Identity applies to people, devices and services alike. Each needs its own identity and an owner who is accountable for it."
  ],
  lens: "ISC2 treats identity as the control plane. A manager insists on sound proofing, accountable individual identities and the least standing privilege, and decides on process and ownership before picking a tool.",
  traps: [
    "Adding another authentication factor to fix a weak enrollment process: strong login does not help if the wrong person was verified at registration.",
    "Sharing a privileged or service account to save effort: shared identities destroy accountability, so use individual accounts or a vault with checkout and logging.",
    "Assuming single sign-on lowers risk by itself: it removes password sprawl but concentrates risk, so the identity provider needs strong authentication and high availability."
  ],
  memo: [
    "Factors: know, have, are (plus context such as location as a supporting signal).",
    "AAA: authentication, authorization, accounting.",
    "Proofing happens once at registration; authentication happens at every login.",
    "Just-in-time access removes standing privilege.",
    "SSO: convenience and fewer passwords, but a single point of compromise or failure."
  ],
  src: ["sp800-63", "sp800-63b"]
};
REFRESH["5.3"] = {
  key: [
    "Federation lets an organization trust identities asserted by another organization. The identity provider (IdP) authenticates the user; the service provider or relying party consumes the assertion and decides access.",
    "Trust is established by agreement and technical exchange (metadata, signing keys) before any user logs in. The business agreement, covering responsibilities and incident handling, is as important as the configuration.",
    "On-premises federation runs the IdP within your own environment. You control the configuration and data, but you also carry availability, patching and operations.",
    "Cloud identity services shift the IdP operation to a provider. You gain scale and resilience but depend on the provider's security, contract terms and service levels.",
    "Hybrid federation connects on-premises directories with cloud services, often synchronizing identities. Keep a single authoritative source and guard the synchronization path and the accounts that run it.",
    "Whoever authenticates is responsible for proofing and credential strength. Your authorization decisions still belong to you: a trusted assertion proves who the user is, not what they may do in your system.",
    "Plan for the outage or compromise of the IdP, including how to revoke trust and keep emergency access."
  ],
  lens: "Federation is a trust and contract decision before it is a protocol decision. ISC2 expects the manager to confirm the partner's assurance level and agree responsibilities, and to keep authorization in your own hands.",
  traps: [
    "Assuming the partner's authentication is as strong as yours: check proofing and credential strength against your risk, and set assurance requirements in the agreement.",
    "Letting the external IdP decide what users can do: it asserts identity, while the relying party still applies its own authorization.",
    "Treating a cloud IdP as someone else's problem: the provider runs it, but you remain accountable, so review contract terms, resilience and exit plans."
  ],
  memo: [
    "IdP authenticates; service provider (relying party) consumes the assertion.",
    "Trust is set up in advance with agreements and exchanged signing material.",
    "On-premises = you operate; cloud = provider operates; hybrid = both, synchronized.",
    "Authentication can be federated; authorization stays local."
  ],
  src: ["sp800-63", "csf"]
};
REFRESH["5.4"] = {
  key: [
    "Role-based access control (RBAC) grants permissions to roles and assigns people to roles. It scales well, supports separation of duties and is the usual business choice for broad populations.",
    "Rule-based access control applies fixed rules to every request regardless of identity, such as a firewall rule set or a time-of-day restriction.",
    "Mandatory access control (MAC) uses system-enforced labels and clearances. Owners and users cannot override it, so it suits high-assurance, classified environments.",
    "Discretionary access control (DAC) lets the owner of an object grant access to others. It is flexible but depends on owners using good judgment, so it drifts easily.",
    "Attribute-based access control (ABAC) decides at request time from attributes of the subject, resource, action and environment. It supports fine-grained, context-aware policy.",
    "Risk-based (adaptive) access adjusts requirements by the risk of the request, for example asking for stronger authentication from an unusual location or device.",
    "A policy decision point (PDP) evaluates the request against policy; a policy enforcement point (PEP) enforces the answer at the resource. Separating them centralizes policy and keeps enforcement consistent.",
    "Choose the model from the business requirement and risk, not from what a product offers by default."
  ],
  lens: "ISC2 asks which model fits the requirement and who is meant to control access. Mandatory means the system and policy decide; discretionary means the owner decides; roles mean the job decides.",
  traps: [
    "Choosing the most flexible model (DAC) for sensitive data: owner discretion cannot guarantee policy compliance, so a labeled, system-enforced model fits better.",
    "Confusing rule-based with role-based: rule-based applies global rules to every request, while role-based ties permissions to a job function.",
    "Putting policy logic inside every application: separate decision and enforcement so one policy change takes effect everywhere."
  ],
  memo: [
    "RBAC: job role. MAC: labels and clearances, system enforced. DAC: owner decides.",
    "ABAC: attributes of subject, resource and environment, evaluated at request time.",
    "Rule-based: fixed rules for everyone (not the same as role-based).",
    "PDP decides, PEP enforces.",
    "Risk-based access adapts requirements to context."
  ],
  src: ["sp800-53", "sp800-207"]
};
REFRESH["5.5"] = {
  key: [
    "The access lifecycle runs from request and approval, through provisioning, use and change, to deprovisioning. Each stage needs an owner, an approval trail and a timely trigger.",
    "Provisioning follows an approved request tied to a role and a business need. Deprovisioning is triggered by HR events (termination, transfer) and must be fast and complete, covering all systems.",
    "Role transitions are a classic gap: a mover should receive the new role's access and lose the old role's access, or privileges accumulate (privilege creep).",
    "Account access reviews (recertification) have resource owners or managers confirm periodically that each person's access is still needed. They find orphaned, excessive and dormant accounts.",
    "Service accounts need a named owner, minimal rights, no interactive login where possible, protected credentials and scheduled rotation. They are often forgotten and rarely reviewed.",
    "Privileged accounts need special handling: separate administrator accounts, approval for elevation and full logging. Auditing privilege use deters abuse and supports investigation.",
    "Role definition is a business exercise: collect real job functions, map least-privilege permissions, and revisit them as the business changes.",
    "Evidence matters: keep the request, approval, change and review records so an audit can verify the process."
  ],
  lens: "ISC2 sees access as a lifecycle controlled by business process, with HR and managers triggering change. The manager fixes the process (owner, trigger, review) rather than one account at a time.",
  traps: [
    "Adding new access to an existing account when someone moves: without removing the old rights, privilege creep follows. Use the formal change process and remove the old role access.",
    "Treating the access review as an IT task: the business owner who understands the need must certify access, not the administrators who only run the system.",
    "Ignoring service accounts because they are not people: they often hold powerful rights, never leave and never change, so they need owners and rotation."
  ],
  memo: [
    "Lifecycle: request, approve, provision, use and change, review, deprovision.",
    "Privilege creep: access accumulates across role changes.",
    "Review owner is the business owner, not the system administrator.",
    "Service accounts: owner, least privilege, no interactive login, rotation.",
    "Deprovision on the HR trigger, not on a schedule."
  ],
  src: ["sp800-53", "sp800-100"]
};
REFRESH["5.6"] = {
  key: [
    "SAML passes signed XML assertions from an identity provider to a service provider, usually through the user's browser. The application never sees the password, and no internal network link is needed. It is common for partner single sign-on.",
    "OAuth 2.0 is an authorization framework: it lets a client obtain limited access to a resource on a user's behalf through tokens, without sharing the user's password. Scope limits what a token can do. It is not authentication by itself.",
    "OpenID Connect adds an authentication layer on top of OAuth 2.0, returning an ID token (a JSON Web Token) that tells the application who the user is.",
    "Kerberos authenticates with tickets issued by a key distribution center and relies on symmetric keys and closely synchronized clocks. The user's password is not sent across the network to each service.",
    "RADIUS is the common protocol for network access authentication and accounting, combining authentication and authorization. It protects only parts of the packet, so treat the transport carefully.",
    "TACACS+ separates authentication, authorization and accounting, which suits device administration with per-command authorization. It obscures the whole packet body (the exam says encrypts), but weakly, so run it over a secured network.",
    "Diameter is the successor to RADIUS, with improved reliability and extensibility.",
    "Pick by purpose: web single sign-on (SAML or OpenID Connect), delegated API access (OAuth), internal domain authentication (Kerberos), network access (RADIUS), device administration (TACACS+)."
  ],
  lens: "ISC2 tests whether you match the protocol to the problem and know what it does not do. The manager checks that the chosen system supports the business use case, accountability and logging.",
  traps: [
    "Using OAuth as proof of who the user is: it authorizes access to resources. For authentication add OpenID Connect or use SAML.",
    "Choosing RADIUS for device administration where per-command authorization is needed: TACACS+ separates the functions and protects the entire payload.",
    "Overlooking Kerberos dependencies: clock skew or an unavailable key distribution center breaks authentication, so time synchronization and redundancy are part of the design."
  ],
  memo: [
    "SAML: XML assertions, SSO between organizations.",
    "OAuth 2.0: authorization with tokens; OpenID Connect adds authentication (ID token).",
    "Kerberos: tickets from the key distribution center, symmetric keys, synchronized time.",
    "RADIUS: network access, combines authentication and authorization.",
    "TACACS+: separate AAA, encrypts the full payload; Diameter succeeds RADIUS."
  ],
  src: ["rfc6749", "rfc4120", "rfc7519"]
};
