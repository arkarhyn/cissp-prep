// Domain 1 deep tier. Original; see docs/CONTENT.md.
DEEP["1.7"] = [
  { h: "Continuity versus recovery: what is being protected",
    pts: [
      "Business continuity (BC) is the organization's ability to keep critical business functions running, or resume them quickly, during and after a disruption. It is a business program, not an IT project.",
      "Disaster recovery (DR) is the technical subset: restoring systems, data and facilities. A business continuity plan may call on several recovery plans.",
      "The business decides what matters and for how long it can stop. IT reports what it takes to meet that, and senior management approves the result.",
      "Requirements come first. Strategies, such as alternate sites or manual workarounds, are chosen afterward to meet them."
    ],
    ex: "A hospital's pharmacy ordering process is a business function. Its recovery plan covers the pharmacy application, but the continuity plan also covers paper order forms and who runs them." },
  { h: "The BIA: purpose and steps",
    pts: [
      "The business impact analysis (BIA) finds which processes are critical and what harm grows as each stays down. It produces the numbers the plan is built on.",
      "NIST's contingency planning guide frames three steps: determine process criticality and impacts, identify the resources each needs, then set recovery priorities.",
      "Impacts include money, legal and regulatory penalties, safety, reputation and customer loss. Some grow over time, others hit at a deadline.",
      "Data comes from the process owners through interviews and questionnaires, not from IT guesses. Senior management supports it and approves the findings."
    ],
    ex: "Payroll looks unimportant in the first hour but becomes critical near pay day, when late pay carries legal and staff impact. The BIA captures that timing." },
  { h: "MTD, RTO, RPO and WRT defined",
    pts: [
      "Maximum tolerable downtime (MTD): the longest a process may be unavailable before the harm is unacceptable, possibly beyond recovery.",
      "Recovery time objective (RTO): the target time to restore the service after disruption. It must be shorter than the MTD.",
      "Recovery point objective (RPO): the greatest amount of data loss, expressed as time, the business accepts. A one-hour RPO means data no older than an hour must be recoverable.",
      "Work recovery time (WRT): time after technical restoration to verify data, reprocess backlog and return to normal. RTO plus WRT must fit within MTD."
    ],
    ex: "Order entry has MTD 24 hours. IT can restore the system in 18 hours (RTO), but staff need 8 more hours to verify and re-key orders (WRT). 18 plus 8 is 26, so the plan fails the MTD." },
  { h: "How the numbers shape the strategy",
    pts: [
      "A short RTO calls for standby or redundant capacity, which costs more. A long RTO lets the plan rely on rebuild or restore from backup.",
      "A small RPO calls for frequent backup or continuous replication. A day-long RPO can accept nightly backups.",
      "Cost rises steeply as targets tighten, so each target is a business trade-off between loss and spending, not a technical default.",
      "Mismatches are findings: nightly backups cannot meet a one-hour RPO, and a four-hour restore cannot meet a two-hour RTO."
    ],
    ex: "A reporting tool with RPO of one week needs only weekly backups. The payment system with an RPO near zero needs synchronous replication to a second site." },
  { h: "Prioritizing what to recover first",
    pts: [
      "Priority follows business impact and dependencies, not technical difficulty or the cost to recover. The hardest system is not always the most important.",
      "Dependencies set the order: a critical application cannot run before the directory, network and storage it needs are back.",
      "Process owners agree the ranking with senior management, so competing departments accept it before a crisis.",
      "Priorities are revisited when the business, systems or suppliers change."
    ],
    ex: "Customer billing ranks above the internal wiki, but billing needs authentication services first, so authentication is restored earlier despite having no direct revenue." },
  { h: "External dependencies",
    pts: [
      "Processes rely on suppliers, utilities, telecom carriers, cloud and service providers. Their failure can stop a process even if your own systems are fine.",
      "The BIA lists each critical external dependency, who provides it and what the provider commits to for continuity.",
      "Manage them through contract terms (service levels, recovery commitments, notification), reviews of the provider's own continuity tests and, for critical items, an alternative provider or manual fallback.",
      "A single point of failure outside your walls is still your risk, because you own the business outcome."
    ],
    ex: "An online store depends on one payment gateway. The better answer is to review that provider's recovery terms and line up a second provider, not to build more servers in-house." },
  { h: "From BIA to a tested plan",
    pts: [
      "NIST describes a sequence: policy, BIA, preventive controls, recovery strategies, the plan itself, testing and training, and ongoing maintenance.",
      "Plans need named roles, contact lists, activation criteria and clear decision authority. Human safety comes first in any activation.",
      "Testing ranges from document walk-throughs and tabletop exercises to functional drills and full interruption tests. Each finds gaps that paper does not.",
      "Plans are maintained after business, staff or system changes, and after each test or real event."
    ],
    ex: "A tabletop exercise reveals that the plan lists an employee who left last year as the incident lead. The fix is a maintenance process tied to staffing changes." },
  { h: "Exam angles and how wrong answers tempt",
    pts: [
      "Who decides criticality and targets? The business process owners, with senior management approval. IT proposing its own ranking is the tempting wrong answer.",
      "RPO is about data loss; RTO is about time to restore. Swapping them is the usual definition trap.",
      "Check for numbers that break the rule: if RTO plus WRT exceeds MTD, the plan does not meet the requirement.",
      "For a single outside provider, the manager reviews contracts and alternatives before adding technical redundancy. First step in planning is management support and the BIA, not buying a site."
    ],
    ex: "Stem: nightly backups, business tolerates one hour of data loss. The best answer changes the backup or replication approach to meet the RPO, not a restatement of the RPO." }
];
