// Recall cards. Original; see docs/CONTENT.md. Right option first (the app shuffles); ord = steps in order.
const CARDS = [];
CARDS.push(
{ id: "card-7.4-01", obj: "7.4", q: "Two administrators each hold half of a root password, so neither one knows all of it. What is that control called?",
  c: ["Split knowledge", "Dual control", "Job rotation", "Need to know"],
  why: "Split knowledge divides the secret itself. Dual control is two people having to act together." },
{ id: "card-1.6-01", obj: "1.6", q: "Which governance document can staff choose not to follow?",
  c: ["Guideline", "Standard", "Baseline", "Procedure"],
  why: "Guidelines are recommended. Policies, standards, baselines and procedures are mandatory." },
{ id: "card-4.1-01", obj: "4.1", q: "Tap the OSI layers in order, starting at the cable.",
  ord: ["Physical", "Data link", "Network", "Transport", "Session", "Presentation", "Application"],
  why: "Data link switches by MAC address, network routes by IP address, and transport carries the ports." },
{ id: "card-7.10-01", obj: "7.10", q: "It is Thursday, and the last full backup ran on Sunday. What does tonight's differential backup copy?",
  c: ["Everything changed since Sunday", "Everything changed since Wednesday night", "Every file, changed or not", "Only the files changed after tonight's start"],
  why: "Differential means since the last full backup. Incremental means since the last backup of any type." },
{ id: "card-1.9-01", obj: "1.9", q: "You know what one incident costs. What else do you need to work out the expected loss per year?",
  c: ["How often it happens in a year", "What the asset is worth", "The share of the asset destroyed", "What the control costs"],
  why: "ALE = SLE x ARO. Asset value and exposure factor are already inside the cost of one incident (SLE)." },
{ id: "card-5.5-01", obj: "5.5", q: "An access review is due on the payroll system. Who should decide which accounts stay?",
  c: ["The payroll business owner", "The payroll system administrator", "The security operations lead", "The help desk manager"],
  why: "The business owner knows who needs the access. Administrators carry the decision out." }
);
