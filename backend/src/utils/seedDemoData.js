import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import { connectDatabase, sequelize } from '../config/database.js';
import {
  ASSISTANCE_STAGES,
  AssistanceRequest,
  CoordinationTask,
  Incident,
  Notification,
  Organisation,
  RequestProgressHistory,
  Resource,
  User,
} from '../models/index.js';

dotenv.config();

const SALT_ROUNDS = 10;

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

/**
 * Safely inserts clearly labeled DEMONSTRATION data into MySQL.
 * Never drops tables or overwrites/deletes existing database records.
 * Safe to run multiple times without creating duplicate demo records.
 */
export async function seedDemoData() {
  const created = {
    organisations: 0,
    users: 0,
    incidents: 0,
    assistanceRequests: 0,
    progressHistoryRows: 0,
    resources: 0,
    coordinationTasks: 0,
    notifications: 0,
  };

  const citizenPasswordHash = await bcrypt.hash('Citizen@123', SALT_ROUNDS);
  const orgPasswordHash = await bcrypt.hash('Org@123', SALT_ROUNDS);

  // ---------------------------------------------------------------------------
  // 1. Sample Organisations (5 agencies)
  // ---------------------------------------------------------------------------
  const demoOrganisations = [
    {
      organisationName: 'Coastal Rescue & Command Unit (Demo)',
      organisationType: 'Disaster Response Force',
      officialEmail: 'organisation@resqsync.demo',
      contactNumber: '+91 90000 20001',
      registrationId: 'DEMO-ORG-001',
      address: 'Harbour Command Hub, Marine Drive (Demo)',
      district: 'Ernakulam',
      state: 'Kerala',
      operationalStatus: 'Active',
      accreditationDetails:
        'DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION',
      isDemo: true,
    },
    {
      organisationName: 'Rapid Medical Aid Corps (Demo)',
      organisationType: 'Emergency Medical Services',
      officialEmail: 'medical.demo@resqsync.demo',
      contactNumber: '+91 90000 20002',
      registrationId: 'DEMO-ORG-002',
      address: 'District Medical Depot, Painavu (Demo)',
      district: 'Idukki',
      state: 'Kerala',
      operationalStatus: 'Active',
      accreditationDetails:
        'DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION',
      isDemo: true,
    },
    {
      organisationName: 'Highland Civil Defence (Demo)',
      organisationType: 'Search & Road Clearance',
      officialEmail: 'highland.demo@resqsync.demo',
      contactNumber: '+91 90000 20003',
      registrationId: 'DEMO-ORG-003',
      address: 'Civil Defence Yard, Swaraj Round (Demo)',
      district: 'Thrissur',
      state: 'Kerala',
      operationalStatus: 'Busy',
      accreditationDetails:
        'DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION',
      isDemo: true,
    },
    {
      organisationName: 'District Relief & Shelter Board (Demo)',
      organisationType: 'Humanitarian Relief NGO',
      officialEmail: 'shelter.demo@resqsync.demo',
      contactNumber: '+91 90000 20004',
      registrationId: 'DEMO-ORG-004',
      address: 'Relief Supply Centre, Nagampadam (Demo)',
      district: 'Kottayam',
      state: 'Kerala',
      operationalStatus: 'Active',
      accreditationDetails:
        'DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION',
      isDemo: true,
    },
    {
      organisationName: 'Fire & Hazmat Response Brigade (Demo)',
      organisationType: 'Fire & Emergency Services',
      officialEmail: 'fire.demo@resqsync.demo',
      contactNumber: '+91 90000 20005',
      registrationId: 'DEMO-ORG-005',
      address: 'Central Fire Station, Beach Road (Demo)',
      district: 'Kozhikode',
      state: 'Kerala',
      operationalStatus: 'Standby',
      accreditationDetails:
        'DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION',
      isDemo: true,
    },
  ];

  const orgByRegId = {};
  for (const orgData of demoOrganisations) {
    let org = await Organisation.findOne({
      where: { registrationId: orgData.registrationId },
    });
    if (!org) {
      org = await Organisation.create(orgData);
      created.organisations += 1;
    }
    orgByRegId[orgData.registrationId] = org;
  }

  const primaryOrg = orgByRegId['DEMO-ORG-001'];
  const medicalOrg = orgByRegId['DEMO-ORG-002'];
  const highlandOrg = orgByRegId['DEMO-ORG-003'];
  const shelterOrg = orgByRegId['DEMO-ORG-004'];
  const fireOrg = orgByRegId['DEMO-ORG-005'];

  // ---------------------------------------------------------------------------
  // 2. Demo Citizen & Organisation User Accounts
  // ---------------------------------------------------------------------------
  let demoCitizen = await User.findOne({
    where: { email: 'citizen@resqsync.demo' },
  });
  if (!demoCitizen) {
    demoCitizen = await User.create({
      fullName: 'Aarav Nair (Demo Citizen)',
      email: 'citizen@resqsync.demo',
      phone: '+91 90000 10001',
      passwordHash: citizenPasswordHash,
      role: 'citizen',
      address: '14 Demonstration Lane, Aluva',
      district: 'Ernakulam',
      state: 'Kerala',
      isDemo: true,
    });
    created.users += 1;
  }

  let secondaryCitizen = await User.findOne({
    where: { email: 'citizen2@resqsync.demo' },
  });
  if (!secondaryCitizen) {
    secondaryCitizen = await User.create({
      fullName: 'Meera Menon (Demo Citizen)',
      email: 'citizen2@resqsync.demo',
      phone: '+91 90000 10002',
      passwordHash: citizenPasswordHash,
      role: 'citizen',
      address: '28 Sample Hill Road, Munnar',
      district: 'Idukki',
      state: 'Kerala',
      isDemo: true,
    });
    created.users += 1;
  }

  let demoOrgUser = await User.findOne({
    where: { email: 'organisation@resqsync.demo' },
  });
  if (!demoOrgUser) {
    demoOrgUser = await User.create({
      fullName: primaryOrg.organisationName,
      email: 'organisation@resqsync.demo',
      phone: primaryOrg.contactNumber,
      passwordHash: orgPasswordHash,
      role: 'organisation',
      organisationId: primaryOrg.id,
      address: primaryOrg.address,
      district: primaryOrg.district,
      state: primaryOrg.state,
      isDemo: true,
    });
    created.users += 1;
  } else if (!demoOrgUser.organisationId) {
    await demoOrgUser.update({ organisationId: primaryOrg.id });
  }

  // ---------------------------------------------------------------------------
  // 3. Disaster Incidents (12 records across categories, severities, districts)
  // ---------------------------------------------------------------------------
  const demoIncidents = [
    {
      incidentId: 'DEMO-INC-1001',
      citizenId: demoCitizen.id,
      disasterType: 'Floods',
      description:
        '[DEMONSTRATION DATA] River embankment overflow affecting ground-floor homes near Aluva Ward 7.',
      severity: 'Critical',
      location: 'Aluva Riverside Ward 7 (Demo)',
      district: 'Ernakulam',
      latitude: 10.1004,
      longitude: 76.357,
      peopleAffected: 24,
      requiredAssistance: 'Rescue Boat',
      photoPaths: [],
      contactNumber: '+91 90000 10001',
      verificationStatus: 'Verified',
      currentStatus: 'In Progress',
      reportedDate: hoursAgo(1),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1002',
      citizenId: secondaryCitizen.id,
      disasterType: 'Landslides',
      description:
        '[DEMONSTRATION DATA] Slope debris blocking two-lane highland road corridor near Munnar.',
      severity: 'Critical',
      location: 'Munnar Approach Km 14 (Demo)',
      district: 'Idukki',
      latitude: 10.0889,
      longitude: 77.0595,
      peopleAffected: 15,
      requiredAssistance: 'Road Clearance',
      photoPaths: [],
      contactNumber: '+91 90000 10002',
      verificationStatus: 'Verified',
      currentStatus: 'In Progress',
      reportedDate: hoursAgo(2),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1003',
      citizenId: demoCitizen.id,
      disasterType: 'Cyclones',
      description:
        '[DEMONSTRATION DATA] High coastal wind gusts damaging power lines and coastal sheds near Kochi Harbour.',
      severity: 'Critical',
      location: 'Fort Kochi Harbour Sector 4 (Demo)',
      district: 'Ernakulam',
      latitude: 9.9658,
      longitude: 76.2421,
      peopleAffected: 32,
      requiredAssistance: 'Shelter Support',
      photoPaths: [],
      contactNumber: '+91 90000 10001',
      verificationStatus: 'Pending',
      currentStatus: 'Pending',
      reportedDate: hoursAgo(3),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1004',
      citizenId: demoCitizen.id,
      disasterType: 'Fire',
      description:
        '[DEMONSTRATION DATA] Electrical transformer and warehouse smoke reported at Kalamassery industrial lane.',
      severity: 'High',
      location: 'Kalamassery Industrial Zone (Demo)',
      district: 'Ernakulam',
      latitude: 10.0531,
      longitude: 76.3278,
      peopleAffected: 11,
      requiredAssistance: 'Fire Suppression',
      photoPaths: [],
      contactNumber: '+91 90000 10001',
      verificationStatus: 'Verified',
      currentStatus: 'Assigned',
      reportedDate: hoursAgo(4),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1005',
      citizenId: secondaryCitizen.id,
      disasterType: 'Floods',
      description:
        '[DEMONSTRATION DATA] Backwater waterlogging cutting off rural link road in Kuttanad.',
      severity: 'High',
      location: 'Kuttanad Kainakary Ward 3 (Demo)',
      district: 'Alappuzha',
      latitude: 9.4867,
      longitude: 76.3953,
      peopleAffected: 19,
      requiredAssistance: 'Food & Water',
      photoPaths: [],
      contactNumber: '+91 90000 10002',
      verificationStatus: 'Verified',
      currentStatus: 'In Progress',
      reportedDate: hoursAgo(6),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1006',
      citizenId: demoCitizen.id,
      disasterType: 'Cyclones',
      description:
        '[DEMONSTRATION DATA] Coastal surge and fallen trees near Kodungallur shelter access road.',
      severity: 'High',
      location: 'Kodungallur Coastal Road (Demo)',
      district: 'Thrissur',
      latitude: 10.2236,
      longitude: 76.1973,
      peopleAffected: 14,
      requiredAssistance: 'Road Clearance',
      photoPaths: [],
      contactNumber: '+91 90000 10001',
      verificationStatus: 'Pending',
      currentStatus: 'Pending',
      reportedDate: hoursAgo(8),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1007',
      citizenId: secondaryCitizen.id,
      disasterType: 'Landslides',
      description:
        '[DEMONSTRATION DATA] Mudslide threatening low-density hill cottages near Thodupuzha.',
      severity: 'High',
      location: 'Thodupuzha Hill Sector (Demo)',
      district: 'Idukki',
      latitude: 9.8959,
      longitude: 76.7184,
      peopleAffected: 9,
      requiredAssistance: 'Medical Evacuation',
      photoPaths: [],
      contactNumber: '+91 90000 10002',
      verificationStatus: 'Verified',
      currentStatus: 'Assigned',
      reportedDate: hoursAgo(10),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1008',
      citizenId: demoCitizen.id,
      disasterType: 'Floods',
      description:
        '[DEMONSTRATION DATA] Drainage overflow near Chalakudy transit hub; traffic diverted.',
      severity: 'Medium',
      location: 'Chalakudy Municipal Bridge (Demo)',
      district: 'Thrissur',
      latitude: 10.307,
      longitude: 76.334,
      peopleAffected: 8,
      requiredAssistance: 'Food & Water',
      photoPaths: [],
      contactNumber: '+91 90000 10001',
      verificationStatus: 'Verified',
      currentStatus: 'Verified',
      reportedDate: hoursAgo(12),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1009',
      citizenId: secondaryCitizen.id,
      disasterType: 'Earthquakes',
      description:
        '[DEMONSTRATION DATA] Mild tremor felt across Pala municipal blocks; minor masonry cracks reported.',
      severity: 'Medium',
      location: 'Pala Municipal Zone (Demo)',
      district: 'Kottayam',
      latitude: 9.7138,
      longitude: 76.6826,
      peopleAffected: 6,
      requiredAssistance: 'Shelter Support',
      photoPaths: [],
      contactNumber: '+91 90000 10002',
      verificationStatus: 'Verified',
      currentStatus: 'Resolved',
      reportedDate: hoursAgo(18),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1010',
      citizenId: demoCitizen.id,
      disasterType: 'Fire',
      description:
        '[DEMONSTRATION DATA] Dry brush fire near Beypore timber yard perimeter, awaiting inspection.',
      severity: 'Medium',
      location: 'Beypore Port Perimeter (Demo)',
      district: 'Kozhikode',
      latitude: 11.1676,
      longitude: 75.8053,
      peopleAffected: 5,
      requiredAssistance: 'Fire Suppression',
      photoPaths: [],
      contactNumber: '+91 90000 10001',
      verificationStatus: 'Pending',
      currentStatus: 'Pending',
      reportedDate: hoursAgo(20),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1011',
      citizenId: secondaryCitizen.id,
      disasterType: 'Earthquakes',
      description:
        '[DEMONSTRATION DATA] Minor seismic vibration logged near Kumarakom lakefront; no injuries.',
      severity: 'Low',
      location: 'Kumarakom Jetty Road (Demo)',
      district: 'Kottayam',
      latitude: 9.6175,
      longitude: 76.4301,
      peopleAffected: 3,
      requiredAssistance: 'Shelter Support',
      photoPaths: [],
      contactNumber: '+91 90000 10002',
      verificationStatus: 'Verified',
      currentStatus: 'Resolved',
      reportedDate: hoursAgo(28),
      isDemo: true,
    },
    {
      incidentId: 'DEMO-INC-1012',
      citizenId: demoCitizen.id,
      disasterType: 'Cyclones',
      description:
        '[DEMONSTRATION DATA] Gusty coastal squall uprooting roadside signage near Vadakara beach.',
      severity: 'Low',
      location: 'Vadakara Coastal Ward 2 (Demo)',
      district: 'Kozhikode',
      latitude: 11.5993,
      longitude: 75.5917,
      peopleAffected: 4,
      requiredAssistance: 'Road Clearance',
      photoPaths: [],
      contactNumber: '+91 90000 10001',
      verificationStatus: 'Verified',
      currentStatus: 'Verified',
      reportedDate: hoursAgo(32),
      isDemo: true,
    },
  ];

  const incidentByCode = {};
  for (const item of demoIncidents) {
    let existing = await Incident.findOne({
      where: { incidentId: item.incidentId },
    });
    if (!existing) {
      existing = await Incident.create(item);
      created.incidents += 1;
    }
    incidentByCode[item.incidentId] = existing;
  }

  // ---------------------------------------------------------------------------
  // 4. Assistance Requests (8 records) & Multi-Stage Progress History
  // ---------------------------------------------------------------------------
  const demoRequests = [
    {
      requestId: 'DEMO-REQ-2001',
      citizenId: demoCitizen.id,
      requestCategory: 'Rescue',
      description:
        '[DEMONSTRATION DATA] Family of 4 stranded on upper floor due to rising floodwater.',
      urgency: 'Critical',
      location: 'Aluva Ward 7, Ernakulam (Demo)',
      contactNumber: '+91 90000 10001',
      assignedOrganisationId: primaryOrg.id,
      currentStatus: 'Team Dispatched',
      stageIndex: 4,
      stageNotes: {
        'Request Submitted': 'Submitted via Citizen Portal (Demo)',
        'Report Received': 'Logged at Ernakulam Command Desk',
        Verification: 'Verified with local ward volunteer',
        'Organisation Assigned': 'Assigned to Coastal Rescue & Command Unit (Demo)',
        'Team Dispatched': 'Inflatable Boat Team B2 en route',
      },
    },
    {
      requestId: 'DEMO-REQ-2002',
      citizenId: demoCitizen.id,
      requestCategory: 'Drinking water',
      description:
        '[DEMONSTRATION DATA] Need 150 litres of potable drinking water for community relief camp.',
      urgency: 'High',
      location: 'Fort Kochi Relief Shelter 2 (Demo)',
      contactNumber: '+91 90000 10001',
      assignedOrganisationId: shelterOrg.id,
      currentStatus: 'Organisation Assigned',
      stageIndex: 3,
      stageNotes: {
        'Request Submitted': 'Submitted via Citizen Portal (Demo)',
        'Report Received': 'Queued at central relief desk',
        Verification: 'Shelter headcount verified (45 residents)',
        'Organisation Assigned': 'Assigned to District Relief & Shelter Board (Demo)',
      },
    },
    {
      requestId: 'DEMO-REQ-2003',
      citizenId: demoCitizen.id,
      requestCategory: 'Medical assistance',
      description:
        '[DEMONSTRATION DATA] Insulin packs and first-aid trauma kits needed for elderly evacuees.',
      urgency: 'High',
      location: 'Kalamassery Relief Hall (Demo)',
      contactNumber: '+91 90000 10001',
      assignedOrganisationId: medicalOrg.id,
      currentStatus: 'Request Completed',
      stageIndex: 7,
      stageNotes: {
        'Request Submitted': 'Submitted via Citizen Portal (Demo)',
        'Report Received': 'Received by medical triage unit',
        Verification: 'Prescription & patient count confirmed',
        'Organisation Assigned': 'Assigned to Rapid Medical Aid Corps (Demo)',
        'Team Dispatched': 'Mobile medical van departed depot',
        'Team Arrived': 'Medical team arrived at Kalamassery hall',
        'Assistance Provided': 'Delivered insulin & trauma dressing kits',
        'Request Completed': 'Closed after nurse confirmation (Demo)',
      },
    },
    {
      requestId: 'DEMO-REQ-2004',
      citizenId: demoCitizen.id,
      requestCategory: 'Food',
      description:
        '[DEMONSTRATION DATA] Hot meals and dry ration packets requested for 30 displaced residents.',
      urgency: 'Medium',
      location: 'Chalakudy Community Centre (Demo)',
      contactNumber: '+91 90000 10001',
      assignedOrganisationId: shelterOrg.id,
      currentStatus: 'Assistance Provided',
      stageIndex: 6,
      stageNotes: {
        'Request Submitted': 'Submitted via Citizen Portal (Demo)',
        'Report Received': 'Acknowledged by relief logistics team',
        Verification: 'Confirmed shelter occupancy',
        'Organisation Assigned': 'Assigned to District Relief & Shelter Board (Demo)',
        'Team Dispatched': 'Supply truck dispatched from depot',
        'Team Arrived': 'Truck reached Chalakudy centre',
        'Assistance Provided': '60 ready-to-eat food packets handed over',
      },
    },
    {
      requestId: 'DEMO-REQ-2005',
      citizenId: demoCitizen.id,
      requestCategory: 'Transportation',
      description:
        '[DEMONSTRATION DATA] 4x4 evacuation vehicle needed to shift residents from flood-prone lane.',
      urgency: 'High',
      location: 'Kuttanad Ferry Point (Demo)',
      contactNumber: '+91 90000 10001',
      assignedOrganisationId: highlandOrg.id,
      currentStatus: 'Team Arrived',
      stageIndex: 5,
      stageNotes: {
        'Request Submitted': 'Submitted via Citizen Portal (Demo)',
        'Report Received': 'Reviewed by transport coordinator',
        Verification: 'Road access confirmed passable for 4x4',
        'Organisation Assigned': 'Assigned to Highland Civil Defence (Demo)',
        'Team Dispatched': 'Rescue SUV unit dispatched',
        'Team Arrived': 'Evacuation vehicle arrived at ferry point',
      },
    },
    {
      requestId: 'DEMO-REQ-2006',
      citizenId: demoCitizen.id,
      requestCategory: 'Shelter',
      description:
        '[DEMONSTRATION DATA] Temporary family tarpaulins and bedding requested after roof damage.',
      urgency: 'Low',
      location: 'Kodungallur Ward 5 (Demo)',
      contactNumber: '+91 90000 10001',
      assignedOrganisationId: null,
      currentStatus: 'Verification',
      stageIndex: 2,
      stageNotes: {
        'Request Submitted': 'Submitted via Citizen Portal (Demo)',
        'Report Received': 'Received by district coordinator',
        Verification: 'Ward officer reviewing shelter availability',
      },
    },
    {
      requestId: 'DEMO-REQ-2007',
      citizenId: secondaryCitizen.id,
      requestCategory: 'Medical assistance',
      description:
        '[DEMONSTRATION DATA] Basic oxygen cylinder and first-aid support at highland road camp.',
      urgency: 'Critical',
      location: 'Munnar Approach Camp (Demo)',
      contactNumber: '+91 90000 10002',
      assignedOrganisationId: null,
      currentStatus: 'Report Received',
      stageIndex: 1,
      stageNotes: {
        'Request Submitted': 'Submitted via Citizen Portal (Demo)',
        'Report Received': 'Flagged for immediate medical assignment',
      },
    },
    {
      requestId: 'DEMO-REQ-2008',
      citizenId: secondaryCitizen.id,
      requestCategory: 'Other assistance',
      description:
        '[DEMONSTRATION DATA] Solar lanterns and mobile charging unit needed during power outage.',
      urgency: 'Low',
      location: 'Pala Ward 2 Shelter (Demo)',
      contactNumber: '+91 90000 10002',
      assignedOrganisationId: null,
      currentStatus: 'Request Submitted',
      stageIndex: 0,
      stageNotes: {
        'Request Submitted': 'Submitted via Citizen Portal (Demo)',
      },
    },
  ];

  for (const reqData of demoRequests) {
    let reqRow = await AssistanceRequest.findOne({
      where: { requestId: reqData.requestId },
    });

    if (!reqRow) {
      reqRow = await AssistanceRequest.create({
        requestId: reqData.requestId,
        citizenId: reqData.citizenId,
        requestCategory: reqData.requestCategory,
        description: reqData.description,
        urgency: reqData.urgency,
        location: reqData.location,
        contactNumber: reqData.contactNumber,
        assignedOrganisationId: reqData.assignedOrganisationId,
        currentStatus: reqData.currentStatus,
        isDemo: true,
      });
      created.assistanceRequests += 1;
    }

    const existingHistoryCount = await RequestProgressHistory.count({
      where: { assistanceRequestId: reqRow.id },
    });
    if (existingHistoryCount === 0) {
      const stagesToSeed = ASSISTANCE_STAGES.slice(0, reqData.stageIndex + 1);
      const historyRows = stagesToSeed.map((stage, idx) => ({
        assistanceRequestId: reqRow.id,
        stage,
        note: reqData.stageNotes[stage] || `${stage} (Demo)`,
        updatedAt: hoursAgo(Math.max(1, stagesToSeed.length - idx)),
      }));
      await RequestProgressHistory.bulkCreate(historyRows);
      created.progressHistoryRows += historyRows.length;
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Resource Inventory Records (12 records across all 7 categories)
  // ---------------------------------------------------------------------------
  const demoResources = [
    {
      resourceName: 'Inflatable Rescue Boats (Demo)',
      resourceCategory: 'Rescue boats',
      quantity: 12,
      availableQuantity: 9,
      minThreshold: 4,
      unit: 'units',
      organisationId: primaryOrg.id,
      location: 'Ernakulam Harbour Depot (Demo)',
      availabilityStatus: 'Available',
    },
    {
      resourceName: 'Potable Drinking Water 20L Cans (Demo)',
      resourceCategory: 'Drinking water',
      quantity: 320,
      availableQuantity: 260,
      minThreshold: 100,
      unit: 'cans',
      organisationId: primaryOrg.id,
      location: 'Aluva Supply Hub (Demo)',
      availabilityStatus: 'Available',
    },
    {
      resourceName: 'Ready-to-Eat Food Packets (Demo)',
      resourceCategory: 'Food packets',
      quantity: 600,
      availableQuantity: 140,
      minThreshold: 200,
      unit: 'packs',
      organisationId: primaryOrg.id,
      location: 'Kochi Port Warehouse (Demo)',
      availabilityStatus: 'Low Stock',
    },
    {
      resourceName: 'Emergency Trauma Medical Kits (Demo)',
      resourceCategory: 'Medical kits',
      quantity: 60,
      availableQuantity: 12,
      minThreshold: 20,
      unit: 'kits',
      organisationId: primaryOrg.id,
      location: 'Ernakulam General Depot (Demo)',
      availabilityStatus: 'Low Stock',
    },
    {
      resourceName: '4x4 Amphibious Rescue Vehicles (Demo)',
      resourceCategory: 'Rescue vehicles',
      quantity: 8,
      availableQuantity: 5,
      minThreshold: 3,
      unit: 'vehicles',
      organisationId: primaryOrg.id,
      location: 'Kalamassery Fleet Yard (Demo)',
      availabilityStatus: 'Available',
    },
    {
      resourceName: 'Portable Solar Emergency Lanterns (Demo)',
      resourceCategory: 'Other resources',
      quantity: 180,
      availableQuantity: 145,
      minThreshold: 40,
      unit: 'units',
      organisationId: primaryOrg.id,
      location: 'Ernakulam Harbour Depot (Demo)',
      availabilityStatus: 'Available',
    },
    {
      resourceName: 'Mobile ICU & First Aid Kits (Demo)',
      resourceCategory: 'Medical kits',
      quantity: 90,
      availableQuantity: 72,
      minThreshold: 25,
      unit: 'kits',
      organisationId: medicalOrg.id,
      location: 'Idukki Medical Depot (Demo)',
      availabilityStatus: 'Available',
    },
    {
      resourceName: 'Rapid Response Ambulances (Demo)',
      resourceCategory: 'Rescue vehicles',
      quantity: 6,
      availableQuantity: 2,
      minThreshold: 2,
      unit: 'vehicles',
      organisationId: medicalOrg.id,
      location: 'Painavu Dispatch Bay (Demo)',
      availabilityStatus: 'Low Stock',
    },
    {
      resourceName: 'Heavy Debris Clearance Trucks (Demo)',
      resourceCategory: 'Rescue vehicles',
      quantity: 5,
      availableQuantity: 0,
      minThreshold: 2,
      unit: 'vehicles',
      organisationId: highlandOrg.id,
      location: 'Thrissur Civil Yard (Demo)',
      availabilityStatus: 'Deployed',
    },
    {
      resourceName: 'Modular Family Relief Tents (Demo)',
      resourceCategory: 'Temporary shelters',
      quantity: 45,
      availableQuantity: 34,
      minThreshold: 10,
      unit: 'tents',
      organisationId: shelterOrg.id,
      location: 'Kottayam Relief Store (Demo)',
      availabilityStatus: 'Available',
    },
    {
      resourceName: 'Community School Shelter Halls (Demo)',
      resourceCategory: 'Temporary shelters',
      quantity: 20,
      availableQuantity: 16,
      minThreshold: 5,
      unit: 'facilities',
      organisationId: shelterOrg.id,
      location: 'District Shelter Network (Demo)',
      availabilityStatus: 'Available',
    },
    {
      resourceName: 'Water Purification Tablets Boxes (Demo)',
      resourceCategory: 'Drinking water',
      quantity: 250,
      availableQuantity: 210,
      minThreshold: 60,
      unit: 'boxes',
      organisationId: fireOrg.id,
      location: 'Kozhikode Central Depot (Demo)',
      availabilityStatus: 'Available',
    },
  ];

  for (const resData of demoResources) {
    const existing = await Resource.findOne({
      where: {
        resourceName: resData.resourceName,
        organisationId: resData.organisationId,
        isDemo: true,
      },
    });
    if (!existing) {
      await Resource.create({ ...resData, isDemo: true });
      created.resources += 1;
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Coordination Tasks (6 inter-agency tasks linked to incidents & orgs)
  // ---------------------------------------------------------------------------
  const demoTasks = [
    {
      taskTitle: 'Deploy 2 rescue boats to Aluva Riverside Ward 7 (Demo)',
      description:
        '[DEMONSTRATION DATA] Coordinate river evacuation and hand off evacuees to shelter transport.',
      assignedOrganisationId: primaryOrg.id,
      createdByOrganisationId: primaryOrg.id,
      relatedIncidentId: incidentByCode['DEMO-INC-1001']?.id || null,
      priority: 'Critical',
      status: 'In Progress',
    },
    {
      taskTitle: 'Dispatch trauma & oxygen backup to Munnar Km 14 (Demo)',
      description:
        '[DEMONSTRATION DATA] Support highland road clearance crew with standby medical paramedics.',
      assignedOrganisationId: medicalOrg.id,
      createdByOrganisationId: primaryOrg.id,
      relatedIncidentId: incidentByCode['DEMO-INC-1002']?.id || null,
      priority: 'Critical',
      status: 'Assigned',
    },
    {
      taskTitle: 'Clear fallen trees on Kodungallur Coastal Road (Demo)',
      description:
        '[DEMONSTRATION DATA] Reopen coastal corridor for drinking water tanker passage.',
      assignedOrganisationId: highlandOrg.id,
      createdByOrganisationId: primaryOrg.id,
      relatedIncidentId: incidentByCode['DEMO-INC-1006']?.id || null,
      priority: 'High',
      status: 'In Progress',
    },
    {
      taskTitle: 'Activate Fort Kochi shelter tents & potable water (Demo)',
      description:
        '[DEMONSTRATION DATA] Prepare 15 modular tents and water cans ahead of gusty squalls.',
      assignedOrganisationId: shelterOrg.id,
      createdByOrganisationId: primaryOrg.id,
      relatedIncidentId: incidentByCode['DEMO-INC-1003']?.id || null,
      priority: 'High',
      status: 'Assigned',
    },
    {
      taskTitle: 'Contain transformer fire in Kalamassery Sector (Demo)',
      description:
        '[DEMONSTRATION DATA] Foam tender support and perimeter safety clearance.',
      assignedOrganisationId: fireOrg.id,
      createdByOrganisationId: primaryOrg.id,
      relatedIncidentId: incidentByCode['DEMO-INC-1004']?.id || null,
      priority: 'Medium',
      status: 'In Progress',
    },
    {
      taskTitle: 'Post-tremor structural check at Pala Municipal Zone (Demo)',
      description:
        '[DEMONSTRATION DATA] Complete joint municipal inspection and file clearance note.',
      assignedOrganisationId: shelterOrg.id,
      createdByOrganisationId: primaryOrg.id,
      relatedIncidentId: incidentByCode['DEMO-INC-1009']?.id || null,
      priority: 'Low',
      status: 'Completed',
    },
  ];

  for (const taskData of demoTasks) {
    const existing = await CoordinationTask.findOne({
      where: {
        taskTitle: taskData.taskTitle,
        createdByOrganisationId: taskData.createdByOrganisationId,
        isDemo: true,
      },
    });
    if (!existing) {
      await CoordinationTask.create({ ...taskData, isDemo: true });
      created.coordinationTasks += 1;
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Notifications (12 records: 6 Citizen + 6 Organisation)
  // ---------------------------------------------------------------------------
  const demoNotifications = [
    // Citizen Notifications
    {
      userId: demoCitizen.id,
      title: 'Critical Flood Advisory: Aluva Ward 7 (Demo)',
      message:
        'DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION: Water level watch issued for Aluva riverside.',
      notificationType: 'Emergency Alert',
      isRead: false,
      createdDate: hoursAgo(1),
    },
    {
      userId: demoCitizen.id,
      title: 'Request DEMO-REQ-2001: Team Dispatched (Demo)',
      message:
        'Coastal Rescue & Command Unit (Demo) dispatched Boat Team B2 toward Aluva Ward 7.',
      notificationType: 'Request Update',
      isRead: false,
      createdDate: hoursAgo(2),
    },
    {
      userId: demoCitizen.id,
      title: 'Request DEMO-REQ-2005: Rescue Vehicle Arrived (Demo)',
      message:
        'Highland Civil Defence (Demo) 4x4 evacuation vehicle has arrived at Kuttanad Ferry Point.',
      notificationType: 'Request Update',
      isRead: false,
      createdDate: hoursAgo(3),
    },
    {
      userId: demoCitizen.id,
      title: 'Shelter Capacity Update: Fort Kochi Camp 2 (Demo)',
      message:
        'District Relief & Shelter Board (Demo) confirmed potable water and bedding are ready.',
      notificationType: 'Organisation Message',
      isRead: false,
      createdDate: hoursAgo(5),
    },
    {
      userId: demoCitizen.id,
      title: 'Cyclone Wind Watch: Coastal Sectors (Demo)',
      message:
        'DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION: Secure loose items and follow safety guidelines.',
      notificationType: 'Emergency Alert',
      isRead: true,
      createdDate: hoursAgo(9),
    },
    {
      userId: demoCitizen.id,
      title: 'Request DEMO-REQ-2003 Completed (Demo)',
      message:
        'Rapid Medical Aid Corps (Demo) completed insulin & trauma kit delivery at Kalamassery.',
      notificationType: 'Request Update',
      isRead: true,
      createdDate: hoursAgo(14),
    },
    // Organisation Notifications
    {
      userId: demoOrgUser.id,
      title: 'New Critical Incident DEMO-INC-1001 (Demo)',
      message:
        'DEMONSTRATION DATA – NOT LIVE EMERGENCY INFORMATION: 24 residents affected in Aluva Ward 7.',
      notificationType: 'New Incident Alert',
      isRead: false,
      createdDate: hoursAgo(1),
    },
    {
      userId: demoOrgUser.id,
      title: 'Low Stock Alert: Food Packets & Medical Kits (Demo)',
      message:
        'Ready-to-Eat Food Packets (140/200) and Trauma Medical Kits (12/20) are below minimum threshold.',
      notificationType: 'Resource Shortage Alert',
      isRead: false,
      createdDate: hoursAgo(2),
    },
    {
      userId: demoOrgUser.id,
      title: 'New Critical Assistance Request DEMO-REQ-2007 (Demo)',
      message:
        'Oxygen cylinder and first-aid support requested at Munnar Approach Camp.',
      notificationType: 'Assistance Request',
      isRead: false,
      createdDate: hoursAgo(4),
    },
    {
      userId: demoOrgUser.id,
      title: 'Coordination Update: Highland Civil Defence (Demo)',
      message:
        'Highland Civil Defence (Demo) marked In Progress on Kodungallur Coastal Road clearance.',
      notificationType: 'Coordination Update',
      isRead: false,
      createdDate: hoursAgo(6),
    },
    {
      userId: demoOrgUser.id,
      title: 'Pending Report Verification: DEMO-INC-1003 (Demo)',
      message:
        'Cyclone wind damage report at Fort Kochi Harbour Sector 4 awaits command review.',
      notificationType: 'New Incident Alert',
      isRead: true,
      createdDate: hoursAgo(10),
    },
    {
      userId: demoOrgUser.id,
      title: 'Task Completed: Pala Structural Inspection (Demo)',
      message:
        'District Relief & Shelter Board (Demo) marked Pala Municipal Zone inspection Completed.',
      notificationType: 'Coordination Update',
      isRead: true,
      createdDate: hoursAgo(18),
    },
  ];

  for (const notifData of demoNotifications) {
    const existing = await Notification.findOne({
      where: {
        userId: notifData.userId,
        title: notifData.title,
        isDemo: true,
      },
    });
    if (!existing) {
      await Notification.create({ ...notifData, isDemo: true });
      created.notifications += 1;
    }
  }

  console.log(
    'Demonstration data check/seed completed safely (no existing records overwritten):',
    created,
  );

  return {
    created,
    totals: {
      organisations: demoOrganisations.length,
      users: 3,
      incidents: demoIncidents.length,
      assistanceRequests: demoRequests.length,
      resources: demoResources.length,
      coordinationTasks: demoTasks.length,
      notifications: demoNotifications.length,
    },
  };
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith('seedDemoData.js') ||
    process.argv[1].endsWith('seedDemoData.mjs'));

if (isDirectRun) {
  connectDatabase()
    .then(() => seedDemoData())
    .then(() => sequelize.close())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed script failed:', err.message);
      process.exit(1);
    });
}
