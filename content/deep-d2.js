// Domain 2 deep tier. Original; see docs/CONTENT.md.
DEEP["2.4"] = [
  { h: "The data lifecycle and who answers for it",
    pts: [
      "Data moves through stages: collection or creation, storage, use, sharing, archiving and destruction. Each stage needs controls and a responsible person.",
      "The data owner is accountable for the data, decides its classification and approves how it is used. This is a business role, not a technical one.",
      "The custodian runs the controls day to day (backups, access, storage) as directed by the owner. Custodians do not set policy.",
      "Policy defines the stages and rules, and management enforces them. The lifecycle is a management process first and a technical one second."
    ],
    ex: "A sales director owns the customer database. The IT team that backs it up and manages its permissions is the custodian. If the director asks for something the policy forbids, the answer comes from policy, not from either party's preference." },
  { h: "Roles in privacy terms",
    pts: [
      "The data subject is the individual whom personal data describes. Their rights (access, correction and so on) come from law, not from the organization's goodwill.",
      "The controller decides why and how personal data is processed, meaning the purposes and means. It stays accountable for that data.",
      "The processor handles personal data on the controller's behalf and on its instructions, for example a hosted service. A processor that begins to decide its own purposes takes on controller duties.",
      "Contracts between controller and processor should state what the processor may do and what protections it must apply."
    ],
    ex: "A company uses an outside payroll provider. The company decides what employee data is needed and why, so it is the controller. The provider calculates and pays on instruction, so it is the processor. If the provider leaks the data, the company still has to answer to the data subjects." },
  { h: "Collection and location",
    pts: [
      "Collect only what the stated purpose needs. Minimization reduces what can be lost, what must be retained and what must be disclosed.",
      "Record where data is stored and where it flows, including backups, cloud regions and third parties. You cannot protect or delete data you cannot locate.",
      "Location can trigger legal obligations, since some laws attach to where data is stored or where its subjects live.",
      "Know the source and the purpose at collection so later use stays consistent with it."
    ],
    ex: "A form asks for date of birth, home address and a national identifier when the service only needs an email address. Every extra field becomes something to protect, retain and possibly disclose after a breach." },
  { h: "Maintenance and retention",
    pts: [
      "Maintenance keeps data accurate, available and protected while it is in use: backups, integrity checks, access reviews and updates.",
      "Retention means keeping data only as long as legal, regulatory and business needs require, as set in a retention schedule approved by management.",
      "At the end of the period, the schedule says what happens: archive, or destroy by an approved method.",
      "A legal hold suspends disposal for data in scope of a dispute or investigation until counsel releases it. It overrides the normal schedule."
    ],
    ex: "Email is deleted automatically after two years under the schedule. A lawsuit is announced that covers older messages. The automatic deletion for those mailboxes is suspended by the hold, and the change is documented." },
  { h: "Data remanence",
    pts: [
      "Remanence is the residual data left on media after it is deleted, formatted or otherwise believed erased.",
      "Deleting a file usually removes only the pointer to it. Quick format often does little more. The content can remain until overwritten.",
      "Different media behave differently: magnetic disks, solid state drives, optical media and memory each need an appropriate method.",
      "Remanence is why disposal of media, reuse of devices, return of leased equipment and cloud decommissioning must follow a sanitization standard."
    ],
    ex: "A leased laptop is returned after a quick format. The lessor's next customer runs a recovery tool and finds old spreadsheets. The company, not the lessor, answers for that exposure." },
  { h: "Sanitization: clear, purge, destroy",
    pts: [
      "Clear applies logical techniques to the media's addressable storage, such as overwriting, to protect against simple recovery.",
      "Purge uses physical or logical techniques that make recovery infeasible even with laboratory methods. Cryptographic erase (destroying the keys of encrypted data) is a purge technique when properly applied.",
      "Destroy renders the media unusable and recovery infeasible, for example by shredding or incinerating, and is chosen for the highest sensitivity or when no other method fits.",
      "Match the method to the classification and the media type, verify the outcome, and keep a record of what was sanitized, when, how and by whom."
    ],
    ex: "Drives from a server holding restricted data are leaving the building at end of life. The standard says restricted media is destroyed, with a certificate and a chain of custody record, rather than cleared for reuse." },
  { h: "Exam angles",
    pts: [
      "Expect questions that give a role and ask who is accountable: the owner is accountable, the custodian operates, the controller decides purposes, the processor follows instructions.",
      "When media leaves the organization, the tempting wrong answers are quick format, delete and moving files to a recycle bin. The best answer is an approved method matched to classification, with verification.",
      "When the stem mentions litigation, expect a legal hold to override scheduled disposal.",
      "When a department wants more data collected, the best answer is minimization tied to purpose, not a technical control."
    ],
    ex: "Distractors often sound technical and thorough (for example many overwrite passes). The best answer usually applies the organization's sanitization standard for the classification and media, then verifies and records." }
];
