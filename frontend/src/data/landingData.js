export const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Contact', href: '#contact' },
];

export const ABOUT_PILLARS = [
  {
    id: 'citizen-visibility',
    title: 'Direct Citizen-to-Command Bridge',
    description:
      'Citizens can submit verified SOS incidents with precise location context, ensuring emergency control rooms receive actionable field signals immediately.',
  },
  {
    id: 'unified-dispatch',
    title: 'Cross-Agency Operational Alignment',
    description:
      'Fire, medical, civil defence, and municipal teams share one synchronized incident picture, reducing duplicate dispatch and communication delays.',
  },
  {
    id: 'resilient-coordination',
    title: 'Structured Resource Readiness',
    description:
      'Commanders monitor personnel, shelters, medical kits, and route accessibility in real time to direct aid where need is highest.',
  },
];

export const KEY_FEATURES = [
  {
    id: 'early-warning',
    icon: 'AlertTriangle',
    alertAccent: true,
    title: 'Early Warning and Alerts',
    description:
      'Issue targeted hazard advisories and evacuation notices before severe conditions escalate across affected zones.',
  },
  {
    id: 'emergency-sos',
    icon: 'Siren',
    alertAccent: true,
    title: 'Emergency SOS Reporting',
    description:
      'Enable citizens to transmit urgent distress reports with incident category, severity, and location details in seconds.',
  },
  {
    id: 'incident-monitoring',
    icon: 'Activity',
    alertAccent: false,
    title: 'Real-Time Incident Monitoring',
    description:
      'Track active emergencies, verification status, and response timelines from a centralized command dashboard.',
  },
  {
    id: 'multi-agency',
    icon: 'Network',
    alertAccent: false,
    title: 'Multi-Agency Coordination',
    description:
      'Coordinate fire, ambulance, rescue, and relief agencies through shared operational channels and clear task assignment.',
  },
  {
    id: 'resource-management',
    icon: 'PackageCheck',
    alertAccent: false,
    title: 'Resource Management',
    description:
      'Monitor vehicle availability, shelter capacity, medical supplies, and equipment allocation across response hubs.',
  },
  {
    id: 'reachability',
    icon: 'Route',
    alertAccent: false,
    title: 'Reachability Analysis',
    description:
      'Assess route obstructions, flood-blocked corridors, and nearest accessible response units to shorten arrival times.',
  },
  {
    id: 'live-notifications',
    icon: 'BellRing',
    alertAccent: false,
    title: 'Live Notifications',
    description:
      'Deliver real-time status updates to citizens and field responders via persistent Socket.IO communication channels.',
  },
  {
    id: 'disaster-analytics',
    icon: 'BarChart3',
    alertAccent: false,
    title: 'Disaster Analytics',
    description:
      'Evaluate response times, incident density, and resource utilization trends to strengthen future preparedness.',
  },
];

export const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: 'Radio',
    title: 'Detect and Report',
    description:
      'Early hazard sensors and citizen SOS reports capture emerging incidents with verified location and severity metadata.',
  },
  {
    step: '02',
    icon: 'ShieldCheck',
    title: 'Coordinate and Respond',
    description:
      'Command centres validate alerts, assign the nearest qualified agencies, and route available resources along safe corridors.',
  },
  {
    step: '03',
    icon: 'CheckCircle2',
    title: 'Monitor and Resolve',
    description:
      'Field teams broadcast live progress updates until hazards are contained, citizens are safe, and post-incident analytics are logged.',
  },
];

export const CONTACT_PLACEHOLDERS = {
  email: 'operations@resq-sync.example',
  phone: '+1 (800) 555-0199 (24/7 Operations Placeholder)',
  location: 'National Emergency Command Hub, Suite 400 (Placeholder)',
};
