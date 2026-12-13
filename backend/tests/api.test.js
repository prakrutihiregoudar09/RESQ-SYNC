import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

import app from '../src/app.js';
import { connectDatabase, sequelize } from '../src/config/database.js';
import { initSocket } from '../src/config/socket.js';
import { seedDemoData } from '../src/utils/seedDemoData.js';

dotenv.config();

let httpServer;
let baseUrl;

async function api(route, options = {}) {
  const response = await fetch(`${baseUrl}${route}`, options);
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();
  return { status: response.status, data };
}

describe('RESQ-SYNC Backend MySQL + Sequelize End-to-End Tests', () => {
  let citizenToken;
  let citizenId;
  let orgToken;
  let orgId;
  let orgTwoId;
  let createdIncidentId;
  let uploadedPhotoPath;
  let createdRequestId;
  let createdResourceId;
  let createdTaskId;
  let createdNotificationId;

  before(async () => {
    process.env.JWT_SECRET =
      process.env.JWT_SECRET || 'test_only_jwt_secret_for_mysql_suite_12345';

    const testDbName = process.env.TEST_DB_NAME || 'resq_sync_test';
    await connectDatabase({ database: testDbName });

    // Guard against ever truncating the main development database
    const [[activeDb]] = await sequelize.query('SELECT DATABASE() AS db');
    assert.equal(activeDb.db, testDbName);

    // Clean only the dedicated test database tables in dependency order
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    const tables = [
      'request_progress_history',
      'coordination_tasks',
      'notifications',
      'resources',
      'assistance_requests',
      'incidents',
      'users',
      'organisations',
    ];
    for (const table of tables) {
      await sequelize.query(`TRUNCATE TABLE \`${table}\``);
    }
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

    httpServer = http.createServer(app);
    initSocket(httpServer, 'http://localhost:5173');
    await new Promise((resolve) => {
      httpServer.listen(0, () => {
        const { port } = httpServer.address();
        baseUrl = `http://localhost:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (uploadedPhotoPath) {
      const diskPath = path.resolve(
        process.cwd(),
        uploadedPhotoPath.replace(/^\//, ''),
      );
      if (fs.existsSync(diskPath)) {
        fs.unlinkSync(diskPath);
      }
    }
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await sequelize.close();
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await api('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.equal(res.data.status, 'ok');
  });

  it('registers & logs in Citizen, enforces validation, and hides passwordHash', async () => {
    const badRes = await api('/api/auth/citizen/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    assert.equal(badRes.status, 400);

    const regRes = await api('/api/auth/citizen/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test Citizen',
        email: 'citizen.test@example.com',
        phone: '+91 98470 11223',
        password: 'Password123!',
        address: '12 Harbour Road',
        district: 'Ernakulam',
        state: 'Kerala',
      }),
    });
    assert.equal(regRes.status, 201);
    assert.ok(regRes.data.token);
    assert.equal(regRes.data.user.passwordHash, undefined);
    assert.equal(regRes.data.user.role, 'citizen');
    assert.ok(regRes.data.user._id);
    citizenId = regRes.data.user.id;

    // Duplicate email prevention
    const dupRes = await api('/api/auth/citizen/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Test Citizen 2',
        email: 'citizen.test@example.com',
        phone: '+91 98470 11223',
        password: 'Password123!',
        address: '12 Harbour Road',
        district: 'Ernakulam',
        state: 'Kerala',
      }),
    });
    assert.equal(dupRes.status, 409);

    const loginRes = await api('/api/auth/citizen/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'citizen.test@example.com',
        password: 'Password123!',
      }),
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.data.token);
    citizenToken = loginRes.data.token;
  });

  it('registers & logs in Organisations and keeps roles separate', async () => {
    const org1Res = await api('/api/auth/organisation/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        organisationName: 'Coastal Relief Command',
        organisationType: 'Disaster Response Force',
        officialEmail: 'org1.test@example.com',
        contactNumber: '+91 484 239 0100',
        registrationId: 'REG-TEST-001',
        address: 'Marine Drive Sector',
        district: 'Ernakulam',
        state: 'Kerala',
        password: 'OrgPassword123!',
      }),
    });
    assert.equal(org1Res.status, 201);
    assert.equal(org1Res.data.user.role, 'organisation');
    assert.equal(org1Res.data.user.passwordHash, undefined);
    orgId = org1Res.data.organisation.id;
    orgToken = org1Res.data.token;

    const org2Res = await api('/api/auth/organisation/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        organisationName: 'Highland Medical Aid',
        organisationType: 'Emergency Medical Services',
        officialEmail: 'org2.test@example.com',
        contactNumber: '+91 486 222 0200',
        registrationId: 'REG-TEST-002',
        address: 'Hill Road Depot',
        district: 'Idukki',
        state: 'Kerala',
        password: 'OrgPassword123!',
      }),
    });
    assert.equal(org2Res.status, 201);
    orgTwoId = org2Res.data.organisation.id;

    const crossLogin = await api('/api/auth/organisation/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'citizen.test@example.com',
        password: 'Password123!',
      }),
    });
    assert.equal(crossLogin.status, 403);
  });

  it('protects private routes, allows profile update, and enforces role permissions', async () => {
    const unauth = await api('/api/auth/profile');
    assert.equal(unauth.status, 401);

    const profileRes = await api('/api/auth/profile', {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.data.user.email, 'citizen.test@example.com');

    const updateRes = await api('/api/auth/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${citizenToken}`,
      },
      body: JSON.stringify({ district: 'Thrissur' }),
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.user.district, 'Thrissur');

    const forbiddenAnalytics = await api('/api/analytics', {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(forbiddenAnalytics.status, 403);
  });

  it('supports Incident submission with Multer photo upload, filtering, and verification', async () => {
    const goodForm = new FormData();
    goodForm.append('disasterType', 'Floods');
    goodForm.append('description', 'Water rising rapidly near river bank');
    goodForm.append('severity', 'Critical');
    goodForm.append('location', 'Aluva Ward 7');
    goodForm.append('district', 'Ernakulam');
    goodForm.append('latitude', '10.1004');
    goodForm.append('longitude', '76.357');
    goodForm.append('peopleAffected', '8');
    goodForm.append('requiredAssistance', 'Rescue Boat');
    goodForm.append('contactNumber', '+91 98470 11223');
    goodForm.append(
      'photos',
      new Blob([Buffer.from([0xff, 0xd8, 0xff, 0xe0])], { type: 'image/jpeg' }),
      'evidence.jpg',
    );

    const createRes = await api('/api/incidents', {
      method: 'POST',
      headers: { Authorization: `Bearer ${citizenToken}` },
      body: goodForm,
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.data.incident.photoPaths.length, 1);
    createdIncidentId = createRes.data.incident.id;
    uploadedPhotoPath = createRes.data.incident.photoPaths[0];

    const fileRes = await fetch(`${baseUrl}${uploadedPhotoPath}`);
    assert.equal(fileRes.status, 200);

    const citizenVerify = await api(`/api/incidents/${createdIncidentId}/verify`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(citizenVerify.status, 403);

    const orgVerify = await api(`/api/incidents/${createdIncidentId}/verify`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${orgToken}` },
    });
    assert.equal(orgVerify.status, 200);
    assert.equal(orgVerify.data.incident.verificationStatus, 'Verified');

    const sevRes = await api('/api/incidents/severity/Critical', {
      headers: { Authorization: `Bearer ${orgToken}` },
    });
    assert.equal(sevRes.status, 200);
    assert.equal(sevRes.data.count, 1);

    const distRes = await api('/api/incidents/district/Ernakulam', {
      headers: { Authorization: `Bearer ${orgToken}` },
    });
    assert.equal(distRes.status, 200);
    assert.equal(distRes.data.count, 1);
  });

  it('supports Assistance Request submission, 8-stage relational tracking, and assignment', async () => {
    const reqRes = await api('/api/requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${citizenToken}`,
      },
      body: JSON.stringify({
        requestCategory: 'Rescue',
        description: 'Need boat evacuation for 4 residents',
        urgency: 'Critical',
        location: 'Aluva Ward 7',
        contactNumber: '+91 98470 11223',
      }),
    });
    assert.equal(reqRes.status, 201);
    createdRequestId = reqRes.data.request.id;

    const assignRes = await api(`/api/requests/${createdRequestId}/assign`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${orgToken}`,
      },
      body: JSON.stringify({ organisationId: orgId }),
    });
    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.data.request.currentStatus, 'Organisation Assigned');

    const statusRes = await api(`/api/requests/${createdRequestId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${orgToken}`,
      },
      body: JSON.stringify({ currentStatus: 'Team Dispatched' }),
    });
    assert.equal(statusRes.status, 200);

    const trackRes = await api(`/api/requests/${createdRequestId}/track`, {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(trackRes.status, 200);
    assert.equal(trackRes.data.tracking.stages.length, 8);
    assert.equal(trackRes.data.tracking.currentStageIndex, 4);
    assert.equal(trackRes.data.tracking.stageHistory.length, 3);
  });

  it('supports Resource Management, Low-Stock checks, and Coordination Tasks', async () => {
    const addRes = await api('/api/resources', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${orgToken}`,
      },
      body: JSON.stringify({
        resourceName: 'Inflatable Boats',
        resourceCategory: 'Rescue boats',
        quantity: 10,
        availableQuantity: 3,
        minThreshold: 5,
        location: 'Ernakulam Depot',
      }),
    });
    assert.equal(addRes.status, 201);
    assert.equal(addRes.data.resource.availabilityStatus, 'Low Stock');
    createdResourceId = addRes.data.resource.id;

    const lowStockRes = await api('/api/resources/low-stock', {
      headers: { Authorization: `Bearer ${orgToken}` },
    });
    assert.equal(lowStockRes.status, 200);
    assert.equal(lowStockRes.data.count, 1);

    const qtyRes = await api(`/api/resources/${createdResourceId}/quantity`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${orgToken}`,
      },
      body: JSON.stringify({ quantity: 12, availableQuantity: 10 }),
    });
    assert.equal(qtyRes.status, 200);
    assert.equal(qtyRes.data.resource.availabilityStatus, 'Available');

    const taskRes = await api('/api/coordination/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${orgToken}`,
      },
      body: JSON.stringify({
        taskTitle: 'Send medical kit backup',
        assignedOrganisation: orgTwoId,
        relatedIncident: createdIncidentId,
        priority: 'High',
      }),
    });
    assert.equal(taskRes.status, 201);
    createdTaskId = taskRes.data.task.id;

    const statusTaskRes = await api(
      `/api/coordination/tasks/${createdTaskId}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${orgToken}`,
        },
        body: JSON.stringify({ status: 'In Progress' }),
      },
    );
    assert.equal(statusTaskRes.status, 200);

    const sharedRes = await api('/api/coordination/shared-requests', {
      headers: { Authorization: `Bearer ${orgToken}` },
    });
    assert.equal(sharedRes.status, 200);
    assert.equal(sharedRes.data.sharedRequests[0].contactNumber, undefined);
  });

  it('computes 8-factor Reachability Analysis, Notifications, Analytics, and safe Seed', async () => {
    const reachRes = await api('/api/reachability/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${orgToken}`,
      },
      body: JSON.stringify({
        proximity: 90,
        areaCoverage: 85,
        serviceMatch: 95,
        liveResources: 80,
        responseCapability: 88,
        operationalReadiness: 90,
        historicalPerformance: 75,
        terrainAccessibility: 70,
      }),
    });
    assert.equal(reachRes.status, 200);
    assert.equal(reachRes.data.reachability.confidenceLevel, 'High');

    const notifRes = await api('/api/notifications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${orgToken}`,
      },
      body: JSON.stringify({
        userId: citizenId,
        title: 'Boat Team En Route',
        message: 'Rescue team dispatched to your ward.',
        notificationType: 'Request Update',
      }),
    });
    assert.equal(notifRes.status, 201);
    createdNotificationId = notifRes.data.notification.id;

    const myNotifs = await api('/api/notifications', {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(myNotifs.status, 200);
    assert.equal(myNotifs.data.unreadCount, 1);

    const readRes = await api(`/api/notifications/${createdNotificationId}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(readRes.status, 200);
    assert.equal(readRes.data.notification.isRead, true);

    const analyticsRes = await api('/api/analytics', {
      headers: { Authorization: `Bearer ${orgToken}` },
    });
    assert.equal(analyticsRes.status, 200);
    assert.equal(analyticsRes.data.summary.totalIncidents, 1);

    await seedDemoData();
    await seedDemoData();
    const afterSeedAnalytics = await api('/api/analytics', {
      headers: { Authorization: `Bearer ${orgToken}` },
    });
    assert.equal(afterSeedAnalytics.data.summary.totalIncidents, 13);
  });

  it('revokes token on logout', async () => {
    const logoutRes = await api('/api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(logoutRes.status, 200);

    const afterLogout = await api('/api/auth/profile', {
      headers: { Authorization: `Bearer ${citizenToken}` },
    });
    assert.equal(afterLogout.status, 401);
  });
});
