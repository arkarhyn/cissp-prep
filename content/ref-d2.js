// Domain 2 refreshers. Original; see docs/CONTENT.md.
REFRESH["2.1"] = {
  key: [
    "Classification ranks information by sensitivity and business value so protection can be proportionate. Without it, everything gets the same treatment, which wastes money on low-value data and under-protects the crown jewels.",
    "The data owner (a business role) decides the classification, because only the business knows the impact of disclosure, alteration or loss. Security supplies the scheme, the tools and the advice.",
    "Typical criteria: value, sensitivity, legal and regulatory requirements, and the impact if the data is disclosed, altered or unavailable. Keep the number of levels small so people can apply them consistently.",
    "Each level must map to concrete handling rules. A level with no rules attached is just a label.",
    "Assets are classified too. A system generally takes the classification of the most sensitive data it stores or processes, since it must be protected to that level.",
    "Aggregated or compiled data can deserve a higher level than any single piece, and data can be reclassified or declassified as its value changes. Both decisions belong to the owner under the scheme.",
    "Classification is a policy-driven process. Tools such as discovery and DLP help find and suggest, but people accountable for the data approve."
  ],
  lens: "ISC2 treats classification as a business decision made by owners under management's policy. The manager's job is to make the scheme simple, assigned and enforced, not to pick technology first.",
  traps: [
    "Letting security staff or a tool assign labels on their own: they lack business context and accountability, so the owner still decides.",
    "Creating many fine-grained levels for precision: people stop applying them correctly, so fewer, clear levels win.",
    "Treating classification as a one-time project: value changes over time, so labels need review and reclassification."
  ],
  memo: [
    "Owner decides the classification; custodian applies the controls.",
    "Criteria: value, sensitivity, legal requirements, impact of disclosure, alteration or loss.",
    "A system takes the level of its most sensitive data.",
    "Each level maps to handling rules.",
    "Reclassify or declassify when value changes."
  ],
  src: ["sp800-53", "sp800-100"]
};

REFRESH["2.2"] = {
  key: [
    "Marking and labeling show a classification at the point of use, on documents, media, screens and in system metadata, so anyone handling the asset knows which rules apply.",
    "Handling requirements are written per classification level and cover use, storage, transport, sharing, copying, printing and destruction. Stricter levels carry stricter rules.",
    "Storage rules scale with the level: for example access controls, encryption and locked or controlled physical storage for the most sensitive material.",
    "Transport rules cover who may carry or send an asset and by what method. Chain of custody is the documented record of who held the asset and when it changed hands.",
    "When assets of different levels are stored or shipped together, protect the whole at the highest level present, unless they are separated.",
    "Unmarked material is a policy question: the policy should state the default treatment so unlabeled does not mean unprotected.",
    "Rules only work if staff know them. Training, clear policy and consistent enforcement matter more than adding technology."
  ],
  lens: "ISC2 wants handling rules that follow from classification, are written in policy, are taught to staff and are extended by contract to third parties who touch the asset.",
  traps: [
    "Fixing a handling failure with a tool first (blocking ports, buying software) when staff were never told the rule: awareness and policy come before the technical fix.",
    "Assuming marking itself protects the asset: a label informs people, but enforcement still needs controls and training.",
    "Trusting a courier or vendor without contract terms: handling duties must be stated and verified for third parties."
  ],
  memo: [
    "Labels make classification visible; handling rules say what to do with it.",
    "Rules cover use, storage, transport, sharing, copying and destruction.",
    "Chain of custody: who, when, transfer, documented.",
    "Mixed levels travel at the highest level present.",
    "Third parties must follow equivalent handling rules by contract."
  ],
  src: ["sp800-53"]
};

REFRESH["2.3"] = {
  key: [
    "Every asset needs an owner: a named person accountable for it. The owner decides how it is classified and used, and answers for it. Custodians run the day-to-day controls.",
    "Assets include tangible items (hardware, media, facilities) and intangible ones (data, software licenses, intellectual property, reputation, brand). The inventory should hold both.",
    "An accurate inventory is foundational: you cannot protect, patch, license, retire or account for what you do not know exists.",
    "Provision securely means a new asset is registered in the inventory, assigned an owner, built from an approved secure baseline and given only the access its purpose needs before it enters use.",
    "Asset management covers the whole life: acquisition, assignment, tracking, maintenance, transfer, return and retirement. Offboarding must recover assets and update records.",
    "Unmanaged or shadow assets (unapproved cloud services, unknown devices) are a governance gap to be found, assessed and brought under the process, not just blocked."
  ],
  lens: "ISC2 sees asset management as a business process with named owners and a reliable inventory. The manager asks who owns it, whether it is recorded, and whether it was provisioned to standard.",
  traps: [
    "Buying a discovery tool to fix a missing inventory or ownership problem: the gap is process and accountability, and tools only feed it.",
    "Blocking an unknown asset and moving on: first learn what it is, what data it holds and who owns it, then decide.",
    "Forgetting intangible assets: licenses, intellectual property and data belong in the inventory and the risk picture."
  ],
  memo: [
    "Owner accountable; custodian operates.",
    "Inventory covers tangible and intangible assets.",
    "Provisioning: register, assign owner, secure baseline, least privilege.",
    "Offboarding recovers assets and updates the inventory.",
    "Unknown asset: identify, assess, own, then decide."
  ],
  src: ["sp800-53", "sp800-100"]
};

REFRESH["2.4"] = {
  key: [
    "Roles: the data owner is accountable and classifies; the custodian implements controls on the owner's behalf; the data subject is the person the personal data describes.",
    "In privacy terms, the controller determines the purposes and means of processing personal data. The processor handles it on the controller's behalf and instructions. Outsourcing the work does not outsource the controller's accountability.",
    "Collection: gather only what the stated purpose needs (minimization), know where the data is stored and where it flows, since location can bring legal obligations.",
    "Maintenance and retention: keep data accurate and protected while in use, and keep it only as long as legal and business needs require, as set in a retention schedule.",
    "Data remanence is residual data that remains on media after deletion or formatting. Normal delete and quick format leave data recoverable.",
    "Sanitization levels (NIST SP 800-88): clear uses logical techniques on the media, purge makes recovery infeasible even with laboratory techniques (for example cryptographic erase), and destroy renders the media unusable.",
    "Choose the method from the classification and the media type, verify the result, and keep a record. Higher sensitivity or media leaving the organization calls for a stronger method."
  ],
  lens: "ISC2 follows the data from collection to destruction under owner accountability and written policy. The manager picks the sanitization level from classification and media, not from habit.",
  traps: [
    "Formatting or deleting a drive that leaves the organization: remanence means the data can be recovered, so use an approved sanitization method.",
    "Choosing a technical method on preference (such as repeated overwrites) instead of applying the organization's sanitization standard by classification and media type.",
    "Collecting extra fields just in case: more data means more risk, and minimization limits collection to the purpose."
  ],
  memo: [
    "Owner accountable, custodian operates, subject is the individual.",
    "Controller decides purposes and means; processor acts on its behalf.",
    "Remanence: data left behind after deletion.",
    "Clear (logical), purge (infeasible to recover), destroy (media unusable).",
    "Method follows classification and media type; verify and record."
  ],
  src: ["sp800-88", "sp800-122"]
};

REFRESH["2.5"] = {
  key: [
    "End of life generally means the vendor stops selling or developing a product. End of support means the vendor no longer provides security patches or help. Vendors use these terms differently, so track the dates the vendor publishes for each.",
    "Running unsupported systems is a risk because newly found vulnerabilities will not be patched, and attackers know it.",
    "When replacement is not immediately possible, management decides: accept the risk formally, apply compensating controls such as isolation and tighter monitoring, and set a migration plan with a date.",
    "The inventory should record support dates so replacement can be planned and budgeted before they arrive.",
    "A retention schedule states how long each type of record is kept, set by legal, regulatory and business requirements, and what happens at the end (disposal).",
    "Keeping data too long adds liability and exposure, and deleting too early breaks legal duties. A legal hold suspends normal disposal for the data in scope until counsel releases it."
  ],
  lens: "ISC2 treats end of support as a risk decision for senior management with a plan and compensating controls, and retention as a legal and business requirement written down and followed.",
  traps: [
    "Patching or hardening an unsupported system yourself and calling the risk closed: it needs documented risk acceptance and a replacement plan.",
    "Keeping everything forever to be safe: over-retention raises exposure and cost, and retention follows the schedule.",
    "Letting automated deletion run despite pending litigation: a legal hold overrides the schedule."
  ],
  memo: [
    "EOL: vendor stops selling (terms vary by vendor). EOS: vendor stops patches and support.",
    "Unsupported means unpatched: compensate, accept formally, plan migration.",
    "Retention schedule: record type, period, basis, disposal.",
    "Legal hold suspends disposal.",
    "Track support dates in the inventory."
  ],
  src: ["sp800-40", "sp800-53"]
};

REFRESH["2.6"] = {
  key: [
    "Data exists in three states: at rest (stored), in transit (moving across a network) and in use (being processed, for example in memory). Each state needs controls suited to it.",
    "Typical fits: encryption of storage for data at rest, TLS or IPsec for data in transit, and access control, memory protections and secure processing environments for data in use.",
    "Standards selection starts from what the data is and which laws, contracts and frameworks apply to it. Compliance and legal staff help identify obligations before controls are chosen.",
    "Scoping decides which controls of a baseline apply to the system and which do not. Tailoring then adjusts the applicable controls to fit the organization's context and risk.",
    "Digital rights management (DRM) attaches usage rights to content, such as who may open, copy or print it, and can expire or revoke access after sharing.",
    "Data loss prevention (DLP) inspects data in use, in motion and at rest to detect and block policy violations. A cloud access security broker (CASB) sits between users and cloud services to enforce policy and give visibility."
  ],
  lens: "ISC2 starts from the data and its obligations, then picks standards and controls by state. The manager identifies requirements first and chooses the technical protection second.",
  traps: [
    "Picking an encryption algorithm before knowing which regulations or contract terms apply to the data: obligations come first.",
    "Using disk encryption to protect data in transit: protection must match the state, so use transport protection for moving data.",
    "Treating scoping and tailoring as dropping controls to save money: both must be justified and documented against risk."
  ],
  memo: [
    "States: at rest, in transit, in use.",
    "Scoping selects which controls apply; tailoring adjusts them.",
    "DRM controls what recipients can do with content.",
    "DLP detects and blocks leaks; CASB governs cloud use.",
    "Identify legal and contractual obligations before choosing controls."
  ],
  src: ["sp800-53", "sp800-100"]
};
