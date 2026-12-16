// Domain 4 refreshers. Original; see docs/CONTENT.md.
REFRESH["4.1"] = {
  key: [
    "The OSI model has seven layers: physical, data link, network, transport, session, presentation, application. TCP/IP condenses them into fewer. Routing and IP addressing sit at the network layer, and switching on MAC addresses at the data link layer.",
    "IPv4 supports unicast (one to one), multicast (one to a group) and broadcast (one to all). IPv6 has no broadcast: it uses multicast in its place and adds anycast (to the nearest of several). Know the traffic type before judging exposure.",
    "Secure protocols protect traffic: IPSec secures at the network layer, TLS protects application sessions, and SSH gives encrypted remote administration in place of cleartext tools.",
    "Converged protocols such as iSCSI (storage) and VoIP (voice) carry specialized traffic over IP networks. They inherit IP risks, so segment and protect them.",
    "North-south traffic crosses the network boundary; east-west traffic moves between internal systems. Attackers move east-west after a breach, so internal segmentation matters.",
    "Segmentation can be physical or logical (VLANs, subnets). Micro-segmentation applies fine-grained policy around individual workloads to limit lateral movement.",
    "Software-defined networking separates the control plane from the data plane under central control; SD-WAN, CDNs and virtual private clouds are managed network services. Protect the controller and the management plane.",
    "Wireless and cellular (Wi-Fi, Bluetooth, Zigbee, satellite, 4G and 5G) extend the edge. Assume the medium is exposed, authenticate and encrypt, and monitor the network."
  ],
  lens: "ISC2 asks you to design networks around the business and risk: segment by sensitivity, assume breach, protect management paths, and bring every new wireless or cloud network under an approved design.",
  traps: [
    "Blocking an unapproved wireless or IoT deployment outright: first assess it, then place it on a controlled, isolated segment under the approved process.",
    "Relying on the perimeter alone: once inside, flat networks let attackers move east-west, so segment internally.",
    "Using a cleartext management protocol because it is convenient: remote administration should use an encrypted protocol."
  ],
  memo: [
    "OSI: physical, data link, network, transport, session, presentation, application.",
    "Network layer routes by IP address; data link switches by MAC address.",
    "North-south crosses the boundary; east-west stays inside.",
    "SDN: controller (control plane) separate from forwarding (data plane).",
    "Micro-segmentation limits lateral movement."
  ],
  src: ["sp800-207", "sp800-53"]
};

REFRESH["4.2"] = {
  key: [
    "Network equipment supports availability when power and support are planned: redundant power supplies, backup power for outages and warranty or support contracts sized to how critical the equipment is.",
    "Support terms matter. If a core device fails and the contract allows slow replacement, the business outage may exceed what it can tolerate, so match support level to business need.",
    "Transmission media differ in security. Copper cable can leak or pick up electromagnetic interference and can be tapped; fiber is much harder to tap and is immune to electromagnetic interference. Wireless is exposed to anyone in range.",
    "Network access control (NAC) decides whether a device may join the network, often by authenticating it and checking its health (posture) such as patch level and endpoint protection.",
    "A device that fails the check can be denied or sent to a quarantine or remediation segment until it complies.",
    "Endpoint security protects the devices at the edge: hardening (remove unneeded services, secure configuration), anti-malware, host firewalls, patching and encryption, managed centrally.",
    "Personal and unmanaged devices need a policy and enforcement, not an exception. Define what may connect, under what conditions, and enforce it with NAC and device management."
  ],
  lens: "ISC2 wants infrastructure that is available, supported and controlled at the point of connection. The manager ties support contracts to business impact and enforces endpoint standards through policy.",
  traps: [
    "Granting an executive exception for unmanaged devices: the policy applies to everyone, and the answer is a defined, enforced path for personal devices.",
    "Adding another security product to fix a policy gap: enforce the standard with the controls already planned.",
    "Treating warranty and support as purchasing details: they decide how long a failure lasts."
  ],
  memo: [
    "Redundant power, backup power and support contracts serve availability.",
    "Fiber resists tapping and interference; copper does not.",
    "NAC: authenticate the device and check its posture.",
    "Failed posture: deny or quarantine for remediation.",
    "Endpoint hardening: remove unneeded services, patch, configure securely."
  ],
  src: ["sp800-53", "sp800-40"]
};

REFRESH["4.3"] = {
  key: [
    "A VPN creates an encrypted tunnel across an untrusted network, protecting confidentiality and integrity of traffic between a user or site and the organization.",
    "Remote access should require strong authentication (multi-factor), least privilege, encrypted channels, endpoint standards and logging. Treat the remote connection as untrusted until proven otherwise.",
    "Voice, video and collaboration tools carry sensitive content. Encrypt signaling and media, separate voice traffic where practical, configure meeting and recording settings, and set rules on what may be shared.",
    "Collaboration tools adopted by teams without review still need to be assessed and governed. Set acceptable use by classification, configure them securely and bring them under approval.",
    "Backhaul and satellite links often cross infrastructure the organization does not control. Encrypt traffic end to end and do not rely on the carrier's own protection.",
    "Third-party connectivity (vendor links, partner networks) needs a business case, a signed agreement stating security duties, restricted and monitored access, and review before connection.",
    "Design the channel according to the data's classification and the threat: stronger requirements for restricted data, and monitoring of all channels."
  ],
  lens: "ISC2 approaches communication channels as a risk decision: know what data will cross, require encryption and strong authentication, and put agreements in place before third parties connect.",
  traps: [
    "Banning a popular collaboration tool instead of governing it: set usage rules and secure settings, which people will follow.",
    "Trusting a carrier's private link as secure: encrypt anyway, because you do not control the path.",
    "Opening a vendor connection fast and documenting later: agreement and access limits come first."
  ],
  memo: [
    "VPN: encrypted tunnel over an untrusted network.",
    "Remote access: MFA, least privilege, encryption, logging.",
    "Encrypt voice signaling and media; separate voice traffic.",
    "Encrypt satellite and backhaul links end to end.",
    "Third parties: agreement, limited access, monitoring before connection."
  ],
  src: ["sp800-53", "sp800-207"]
};
