// Free primary sources an objective can link to. Refreshers name them by key (REFRESH[id].src).
// Every URL here was fetched and answered 200 when added.
const SOURCES = {
  "outline":      { t: "ISC2 CISSP exam outline", u: "https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline" },
  "isc2-ethics":  { t: "ISC2 Code of Ethics", u: "https://www.isc2.org/ethics" },
  "csf":          { t: "NIST Cybersecurity Framework", u: "https://www.nist.gov/cyberframework" },
  "nist-rmf":     { t: "NIST Risk Management Framework", u: "https://csrc.nist.gov/projects/risk-management" },
  "sp800-30":     { t: "NIST SP 800-30 r1: Guide for Conducting Risk Assessments", u: "https://csrc.nist.gov/pubs/sp/800/30/r1/final" },
  "sp800-34":     { t: "NIST SP 800-34 r1: Contingency Planning Guide", u: "https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final" },
  "sp800-37":     { t: "NIST SP 800-37 r2: Risk Management Framework", u: "https://csrc.nist.gov/pubs/sp/800/37/r2/final" },
  "sp800-40":     { t: "NIST SP 800-40 r4: Enterprise Patch Management", u: "https://csrc.nist.gov/pubs/sp/800/40/r4/final" },
  "sp800-53":     { t: "NIST SP 800-53 r5: Security and Privacy Controls", u: "https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final" },
  "sp800-57":     { t: "NIST SP 800-57 Part 1 r5: Key Management", u: "https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final" },
  "sp800-61":     { t: "NIST SP 800-61 r2: Computer Security Incident Handling", u: "https://csrc.nist.gov/pubs/sp/800/61/r2/final" },
  "sp800-63":     { t: "NIST SP 800-63-3: Digital Identity Guidelines", u: "https://csrc.nist.gov/pubs/sp/800/63/3/final" },
  "sp800-63b":    { t: "NIST SP 800-63B: Authentication and Lifecycle", u: "https://csrc.nist.gov/pubs/sp/800/63/b/final" },
  "sp800-86":     { t: "NIST SP 800-86: Integrating Forensic Techniques", u: "https://csrc.nist.gov/pubs/sp/800/86/final" },
  "sp800-88":     { t: "NIST SP 800-88 r1: Media Sanitization", u: "https://csrc.nist.gov/pubs/sp/800/88/r1/final" },
  "sp800-92":     { t: "NIST SP 800-92: Log Management", u: "https://csrc.nist.gov/pubs/sp/800/92/final" },
  "sp800-100":    { t: "NIST SP 800-100: Information Security Handbook", u: "https://csrc.nist.gov/pubs/sp/800/100/final" },
  "sp800-115":    { t: "NIST SP 800-115: Technical Guide to Security Testing", u: "https://csrc.nist.gov/pubs/sp/800/115/final" },
  "sp800-122":    { t: "NIST SP 800-122: Protecting PII", u: "https://csrc.nist.gov/pubs/sp/800/122/final" },
  "sp800-161":    { t: "NIST SP 800-161 r1: Supply Chain Risk Management", u: "https://csrc.nist.gov/pubs/sp/800/161/r1/final" },
  "sp800-207":    { t: "NIST SP 800-207: Zero Trust Architecture", u: "https://csrc.nist.gov/pubs/sp/800/207/final" },
  "sp800-218":    { t: "NIST SP 800-218: Secure Software Development Framework", u: "https://csrc.nist.gov/pubs/sp/800/218/final" },
  "cisa-sbom":    { t: "CISA: Software Bill of Materials", u: "https://www.cisa.gov/sbom" },
  "cc":           { t: "Common Criteria portal", u: "https://www.commoncriteriaportal.org/" },
  "owasp-top10":  { t: "OWASP Top 10", u: "https://owasp.org/www-project-top-ten/" },
  "owasp-asvs":   { t: "OWASP ASVS", u: "https://owasp.org/www-project-application-security-verification-standard/" },
  "owasp-samm":   { t: "OWASP SAMM", u: "https://owasp.org/www-project-samm/" },
  "owasp-tm":     { t: "OWASP: Threat Modeling", u: "https://owasp.org/www-community/Threat_Modeling" },
  "owasp-api":    { t: "OWASP API Security Project", u: "https://owasp.org/www-project-api-security/" },
  "owasp-proactive": { t: "OWASP Proactive Controls", u: "https://owasp.org/www-project-proactive-controls/" },
  "rfc3227":      { t: "RFC 3227: Evidence Collection and Archiving", u: "https://www.rfc-editor.org/rfc/rfc3227" },
  "rfc4120":      { t: "RFC 4120: Kerberos", u: "https://www.rfc-editor.org/rfc/rfc4120" },
  "rfc6749":      { t: "RFC 6749: OAuth 2.0", u: "https://www.rfc-editor.org/rfc/rfc6749" },
  "rfc7519":      { t: "RFC 7519: JSON Web Token", u: "https://www.rfc-editor.org/rfc/rfc7519" },
  "rfc8446":      { t: "RFC 8446: TLS 1.3", u: "https://www.rfc-editor.org/rfc/rfc8446" }
};
// Study content, filled in by content/ref-*.js and content/deep-*.js.
const REFRESH = {};
const DEEP = {};
