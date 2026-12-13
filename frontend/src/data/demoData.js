/**
 * DEMONSTRATION DATA ONLY
 * All alerts, incidents, requests, organisations, and inventory items below are
 * sample placeholder records for frontend UI demonstration prior to backend API connection.
 */

export const DEMO_CITIZEN_LOCATION = {
  label: 'Demonstration Citizen Location (Ernakulam Sector)',
  coords: [9.9816, 76.2999],
};

export const DEMO_ALERTS = [
  {
    id: 'ALT-101',
    title: 'Coastal Flood Warning – Zone B',
    category: 'Floods',
    severity: 'Critical',
    location: 'Ernakulam & Aluva Basin',
    issuedDate: '2026-12-13 08:30',
    description:
      'Sample alert: Rising river levels expected near low-lying coastal roads. Move essential supplies to higher elevation.',
  },
  {
    id: 'ALT-102',
    title: 'Cyclonic Wind Advisory – East Coast',
    category: 'Cyclones',
    severity: 'High',
    location: 'Kochi Harbour & Coastal Ward 4',
    issuedDate: '2026-12-13 06:45',
    description:
      'Sample alert: Gusts up to 75 km/h forecast over the next 12 hours. Secure loose roofing and avoid coastal piers.',
  },
  {
    id: 'ALT-103',
    title: 'Slope Instability Watch',
    category: 'Landslides',
    severity: 'Medium',
    location: 'Idukki Highland Corridor',
    issuedDate: '2026-12-12 19:15',
    description:
      'Sample alert: Saturated soil detected along hill highway segments. Avoid non-essential night travel.',
  },
  {
    id: 'ALT-104',
    title: 'Industrial Warehouse Smoke Advisory',
    category: 'Fire',
    severity: 'Low',
    location: 'Kalamassery Industrial Estate',
    issuedDate: '2026-12-12 14:20',
    description:
      'Sample alert: Localized fire contained by response units; minor smoke dispersion in Sector 3.',
  },
];

export const DEMO_INCIDENTS = [
  {
    id: 'INC-2041',
    citizenName: 'Rahul Menon',
    citizenPhone: '+91 98470 11223',
    disasterType: 'Floods',
    severity: 'Critical',
    district: 'Ernakulam',
    location: 'Aluva Riverside Ward 7',
    coords: [10.1004, 76.357],
    reportedDate: '2026-12-13 09:10',
    status: 'In Progress',
    peopleAffected: 18,
    requiredAssistance: 'Rescue Boat & Medical Kit',
    description:
      'Ground-floor residences inundated after embankment overflow; elderly residents awaiting boat evacuation.',
    evidenceNote: 'Photo evidence placeholder (flooded_street_ward7.jpg)',
  },
  {
    id: 'INC-2042',
    citizenName: 'Meera Nair',
    citizenPhone: '+91 98470 44556',
    disasterType: 'Landslides',
    severity: 'High',
    district: 'Idukki',
    location: 'Munnar Approach Road Km 14',
    coords: [10.0889, 77.0595],
    reportedDate: '2026-12-13 08:25',
    status: 'Verified',
    peopleAffected: 9,
    requiredAssistance: 'Road Clearance & Shelter',
    description:
      'Debris slide blocking single-lane access route; two passenger vehicles stranded safely near turnout.',
    evidenceNote: 'Photo evidence placeholder (road_debris_km14.jpg)',
  },
  {
    id: 'INC-2043',
    citizenName: 'Arjun Das',
    citizenPhone: '+91 98950 77889',
    disasterType: 'Cyclones',
    severity: 'Medium',
    district: 'Thrissur',
    location: 'Kodungallur Coastal Stretch',
    coords: [10.2236, 76.1973],
    reportedDate: '2026-12-13 07:40',
    status: 'Pending',
    peopleAffected: 12,
    requiredAssistance: 'Drinking Water & Shelter',
    description:
      'Power lines downed near community hall; temporary generator support requested.',
    evidenceNote: 'No image attached',
  },
  {
    id: 'INC-2044',
    citizenName: 'Priya Joseph',
    citizenPhone: '+91 94470 33112',
    disasterType: 'Fire',
    severity: 'High',
    district: 'Ernakulam',
    location: 'Kalamassery Sector 2',
    coords: [10.0531, 76.3278],
    reportedDate: '2026-12-12 22:05',
    status: 'Assigned',
    peopleAffected: 6,
    requiredAssistance: 'Fire Suppression & Medical',
    description:
      'Electrical transformer spark near storage depot; fire tender en route.',
    evidenceNote: 'Photo evidence placeholder (depot_smoke.jpg)',
  },
  {
    id: 'INC-2045',
    citizenName: 'Suresh Babu',
    citizenPhone: '+91 94460 99881',
    disasterType: 'Earthquakes',
    severity: 'Low',
    district: 'Kottayam',
    location: 'Pala Municipal Zone',
    coords: [9.7138, 76.6826],
    reportedDate: '2026-12-12 16:50',
    status: 'Resolved',
    peopleAffected: 4,
    requiredAssistance: 'Structural Inspection',
    description:
      'Minor tremor felt; municipal engineers inspected school boundary wall and cleared area.',
    evidenceNote: 'Inspection report attached',
  },
];

export const EIGHT_STAGE_TIMELINE_LABELS = [
  'Request Submitted',
  'Report Received',
  'Verification',
  'Organisation Assigned',
  'Team Dispatched',
  'Team Arrived',
  'Assistance Provided',
  'Request Completed',
];

export const DEMO_ASSISTANCE_REQUESTS = [
  {
    id: 'REQ-5012',
    citizenName: 'Ananya Sharma',
    category: 'Rescue',
    urgency: 'Critical',
    location: 'Aluva Ward 7, Ernakulam',
    contact: '+91 98470 11223',
    description: 'Water rising in ground floor; family of 4 requires boat evacuation.',
    assignedOrganisation: 'State Coastal Rescue Unit',
    currentStageIndex: 4, // 0-based -> Stage 5: Team Dispatched
    status: 'Team Dispatched',
    submittedAt: '2026-12-13 09:05',
  },
  {
    id: 'REQ-5013',
    citizenName: 'Vikram Pillai',
    category: 'Drinking water',
    urgency: 'High',
    location: 'Fort Kochi Relief Camp 2',
    contact: '+91 98950 22334',
    description: 'Need 120 litres of potable water for 45 sheltered residents.',
    assignedOrganisation: 'District Civil Supplies Team',
    currentStageIndex: 3, // Organisation Assigned
    status: 'Organisation Assigned',
    submittedAt: '2026-12-13 08:15',
  },
  {
    id: 'REQ-5014',
    citizenName: 'Lakshmi Devi',
    category: 'Medical assistance',
    urgency: 'Medium',
    location: 'Kodungallur Ward 3',
    contact: '+91 94470 66778',
    description: 'Insulin and basic trauma dressings needed at temporary shelter.',
    assignedOrganisation: 'Rapid Medical Aid Corps',
    currentStageIndex: 7, // Request Completed
    status: 'Completed',
    submittedAt: '2026-12-12 18:40',
  },
];

export const DEMO_ORGANISATIONS = [
  {
    id: 'ORG-01',
    name: 'State Coastal Rescue Unit',
    type: 'Disaster Response Force',
    district: 'Ernakulam',
    availableResources: '8 Rescue Boats, 45 Personnel',
    status: 'Active',
  },
  {
    id: 'ORG-02',
    name: 'Rapid Medical Aid Corps',
    type: 'Emergency Medical Services',
    district: 'Ernakulam',
    availableResources: '12 Ambulances, 140 Medical Kits',
    status: 'Active',
  },
  {
    id: 'ORG-03',
    name: 'Highland Civil Defence',
    type: 'Search & Road Clearance',
    district: 'Idukki',
    availableResources: '4 Earthmovers, 6 Rescue Vehicles',
    status: 'Busy',
  },
  {
    id: 'ORG-04',
    name: 'District Relief & Shelter Board',
    type: 'Humanitarian Relief NGO',
    district: 'Thrissur',
    availableResources: '900 Food Packets, 14 Shelters',
    status: 'Standby',
  },
];

export const DEMO_COORDINATION_TASKS = [
  {
    id: 'TSK-301',
    title: 'Deploy 2 inflatable boats to Aluva Ward 7',
    assignedTo: 'State Coastal Rescue Unit',
    priority: 'Critical',
    status: 'In Progress',
  },
  {
    id: 'TSK-302',
    title: 'Deliver trauma & diabetic kits to Fort Kochi Shelter',
    assignedTo: 'Rapid Medical Aid Corps',
    priority: 'High',
    status: 'Assigned',
  },
  {
    id: 'TSK-303',
    title: 'Clear debris on Munnar Approach Km 14',
    assignedTo: 'Highland Civil Defence',
    priority: 'High',
    status: 'In Progress',
  },
];

export const DEMO_RESOURCES = [
  {
    id: 'RES-01',
    name: 'Inflatable Rescue Boats',
    category: 'Rescue boats',
    quantity: 12,
    minThreshold: 5,
    unit: 'units',
    availability: 'Available',
    hub: 'Ernakulam Central Depot',
  },
  {
    id: 'RES-02',
    name: 'Ready-to-Eat Food Packets',
    category: 'Food packets',
    quantity: 420,
    minThreshold: 500,
    unit: 'packs',
    availability: 'Low Stock',
    hub: 'Kochi Port Warehouse',
  },
  {
    id: 'RES-03',
    name: 'Potable Drinking Water (20L)',
    category: 'Drinking water',
    quantity: 280,
    minThreshold: 150,
    unit: 'cans',
    availability: 'Available',
    hub: 'Aluva Supply Hub',
  },
  {
    id: 'RES-04',
    name: 'Emergency Medical Kits',
    category: 'Medical kits',
    quantity: 45,
    minThreshold: 60,
    unit: 'kits',
    availability: 'Low Stock',
    hub: 'Ernakulam General Depot',
  },
  {
    id: 'RES-05',
    name: 'Temporary Relief Shelters',
    category: 'Temporary shelters',
    quantity: 18,
    minThreshold: 5,
    unit: 'facilities',
    availability: 'Available',
    hub: 'District School Network',
  },
  {
    id: 'RES-06',
    name: '4x4 Rescue Vehicles',
    category: 'Rescue vehicles',
    quantity: 9,
    minThreshold: 4,
    unit: 'vehicles',
    availability: 'Deployed',
    hub: 'Kalamassery Fleet Yard',
  },
  {
    id: 'RES-07',
    name: 'Portable Solar Lanterns',
    category: 'Other resources',
    quantity: 160,
    minThreshold: 50,
    unit: 'units',
    availability: 'Available',
    hub: 'Thrissur Relief Hub',
  },
];

export const DEMO_CITIZEN_NOTIFICATIONS = [
  {
    id: 'CN-1',
    type: 'Emergency Alert',
    title: 'Coastal Flood Warning – Zone B (Demo)',
    message: 'Water levels rising near Aluva basin. Review evacuation routes.',
    time: '15 mins ago',
    unread: true,
  },
  {
    id: 'CN-2',
    type: 'Request Update',
    title: 'Request REQ-5012: Team Dispatched',
    message: 'State Coastal Rescue Unit has dispatched Boat Team A2 toward Ward 7.',
    time: '32 mins ago',
    unread: true,
  },
  {
    id: 'CN-3',
    type: 'Organisation Message',
    title: 'Shelter Capacity Update',
    message: 'Fort Kochi Relief Camp 2 now has drinking water & dry bedding ready.',
    time: '2 hours ago',
    unread: false,
  },
];

export const DEMO_ORG_NOTIFICATIONS = [
  {
    id: 'ON-1',
    type: 'New Incident Alert',
    title: 'Critical Incident INC-2041 Reported',
    message: '18 residents affected in Aluva Riverside Ward 7; boat rescue requested.',
    time: '10 mins ago',
    unread: true,
  },
  {
    id: 'ON-2',
    type: 'Resource Shortage Alert',
    title: 'Low Stock: Food Packets & Medical Kits',
    message: 'Inventory dropped below minimum threshold at Kochi Port & General Depot.',
    time: '25 mins ago',
    unread: true,
  },
  {
    id: 'ON-3',
    type: 'Assistance Request',
    title: 'New Assistance Request REQ-5013',
    message: 'Fort Kochi Relief Camp 2 requested 120L potable drinking water.',
    time: '45 mins ago',
    unread: false,
  },
  {
    id: 'ON-4',
    type: 'Coordination Update',
    title: 'Highland Civil Defence Status Changed',
    message: 'Highland Civil Defence marked Busy on Munnar Road Km 14 clearance.',
    time: '1 hour ago',
    unread: false,
  },
];

export const SAFETY_GUIDELINES = {
  Floods: {
    before: [
      'Store drinking water, dry food, torch, and essential medicines in a waterproof emergency bag.',
      'Identify elevated evacuation routes and nearest relief shelters in your district.',
      'Keep important identity documents sealed in waterproof pouches.',
    ],
    during: [
      'Move immediately to higher ground if floodwater begins entering lower floors.',
      'Do not walk or drive through moving floodwater or near downed power lines.',
      'Submit an SOS report on RESQ-SYNC if anyone is stranded or needs medical support.',
    ],
    after: [
      'Wait for official clearance before returning home or switching on main electrical breakers.',
      'Boil or purify drinking water until municipal supply safety is confirmed.',
      'Document structural damage safely and check on elderly neighbours.',
    ],
  },
  Cyclones: {
    before: [
      'Trim weak tree branches near roofs and secure loose outdoor objects.',
      'Charge mobile phones and backup power banks ahead of expected landfall.',
      'Follow coastal wind advisories and prepare windows with protective shutters.',
    ],
    during: [
      'Stay indoors away from glass windows and doors inside a reinforced room.',
      'Do not step outside during the brief calm of the cyclone eye—winds reverse rapidly.',
      'Monitor official updates and keep emergency helplines accessible.',
    ],
    after: [
      'Avoid fallen electrical cables, flooded roadways, and damaged structures.',
      'Report blocked access routes so rescue vehicles can reach affected wards.',
      'Use stored clean water and avoid contaminated standing water.',
    ],
  },
  Earthquakes: {
    before: [
      'Anchor tall shelves, water heaters, and heavy appliances securely to walls.',
      'Identify safe spots in each room under sturdy tables away from glass.',
      'Conduct brief family drills for Drop, Cover, and Hold On.',
    ],
    during: [
      'Drop to your hands and knees, Cover your head and neck, and Hold On until shaking stops.',
      'If outdoors, move away from buildings, streetlights, and utility wires.',
      'Do not use elevators during or immediately after shaking.',
    ],
    after: [
      'Expect aftershocks and evacuate damaged buildings calmly via stairs.',
      'Check for gas leaks—if you smell gas, leave immediately and notify authorities.',
      'Keep phone lines clear for urgent emergency calls.',
    ],
  },
  Landslides: {
    before: [
      'Watch for warning signs such as leaning trees, cracks in hillsides, or muddy runoff.',
      'Avoid constructing or parking beneath steep, saturated slopes during heavy rain.',
      'Learn alternative evacuation roads out of valley corridors.',
    ],
    during: [
      'Evacuate uphill or perpendicular to the slide path immediately if rumbling begins.',
      'Stay alert while driving along mountain highways, especially at night.',
      'Never cross active debris flows or blocked bridges.',
    ],
    after: [
      'Stay clear of the slide area because secondary slides often follow.',
      'Report trapped vehicles or damaged roads on RESQ-SYNC immediately.',
      'Inspect foundations and drainage channels only after authorities mark the slope stable.',
    ],
  },
  'Fire emergencies': {
    before: [
      'Install and regularly test smoke alarms and keep an ABC fire extinguisher accessible.',
      'Keep stairwells, hallways, and emergency exits free of clutter.',
      'Know two exit routes out of every floor in your building.',
    ],
    during: [
      'Trigger the fire alarm, stay low under smoke, and exit via stairs—never elevators.',
      'Touch closed doors with the back of your hand before opening; use alternate exits if hot.',
      'Call fire services immediately and report exact floor and hazard details.',
    ],
    after: [
      'Do not re-enter the structure until fire officials declare it safe.',
      'Seek medical evaluation for any smoke inhalation even if symptoms seem mild.',
      'Await utility inspection before restoring gas or power.',
    ],
  },
};

export const REACHABILITY_DEFAULT_FACTORS = [
  { id: 'proximity', label: 'Proximity', weight: 18, score: 86 },
  { id: 'areaCoverage', label: 'Area Coverage', weight: 14, score: 80 },
  { id: 'serviceMatch', label: 'Service Match', weight: 22, score: 92 },
  { id: 'liveResources', label: 'Live Resources', weight: 16, score: 74 },
  { id: 'responseCapability', label: 'Response Capability', weight: 12, score: 85 },
  { id: 'operationalReadiness', label: 'Operational Readiness', weight: 8, score: 88 },
  { id: 'historicalPerformance', label: 'Historical Performance', weight: 6, score: 79 },
  { id: 'terrainAccessibility', label: 'Terrain Accessibility', weight: 4, score: 65 },
];

export const ANALYTICS_DATA = {
  byDisasterType: [
    { name: 'Floods', count: 14 },
    { name: 'Cyclones', count: 8 },
    { name: 'Landslides', count: 6 },
    { name: 'Fire', count: 5 },
    { name: 'Earthquakes', count: 3 },
  ],
  bySeverity: [
    { name: 'Critical', value: 7, color: '#C83D43' },
    { name: 'High', value: 11, color: '#E6A23C' },
    { name: 'Medium', value: 12, color: '#123B5D' },
    { name: 'Low', value: 6, color: '#168B80' },
  ],
  byDistrict: [
    { district: 'Ernakulam', incidents: 15 },
    { district: 'Idukki', incidents: 8 },
    { district: 'Thrissur', incidents: 7 },
    { district: 'Kottayam', incidents: 6 },
  ],
  responseTrend: [
    { day: 'Mon', avgMinutes: 26, completed: 5 },
    { day: 'Tue', avgMinutes: 22, completed: 7 },
    { day: 'Wed', avgMinutes: 19, completed: 9 },
    { day: 'Thu', avgMinutes: 18, completed: 8 },
    { day: 'Fri', avgMinutes: 15, completed: 11 },
  ],
  resourceUtilisation: [
    { category: 'Boats', used: 75 },
    { category: 'Water', used: 62 },
    { category: 'Medical', used: 84 },
    { category: 'Shelters', used: 55 },
    { category: 'Vehicles', used: 78 },
  ],
};

export const DEMO_CITIZEN_PROFILE = {
  fullName: 'Ananya Sharma',
  email: 'ananya.sharma@example.com',
  phone: '+91 98470 11223',
  address: '14/22 Riverside Lane, Aluva',
  district: 'Ernakulam',
  state: 'Kerala',
  emergencyContactName: 'Rajesh Sharma',
  emergencyContactPhone: '+91 98470 99001',
};

export const DEMO_ORG_PROFILE = {
  organisationName: 'Coastal Relief & Command Authority',
  organisationType: 'State Disaster Response Agency',
  registrationId: 'REG-NDMA-2026-0419',
  officialEmail: 'command@coastalrelief.example',
  contactNumber: '+91 484 239 0100',
  address: 'Command Complex, Marine Drive Sector',
  district: 'Ernakulam',
  state: 'Kerala',
  operationalArea: 'Ernakulam, Thrissur, and Idukki Corridors',
  accreditation: 'Tier-1 Multi-Agency Emergency Operations Accredited (Demo)',
};

export const EMERGENCY_HELPLINES = [
  { label: 'National Emergency Helpline', number: '112' },
  { label: 'Disaster Management Control', number: '1077' },
  { label: 'Ambulance & Medical Aid', number: '108' },
  { label: 'Fire & Rescue Services', number: '101' },
];
