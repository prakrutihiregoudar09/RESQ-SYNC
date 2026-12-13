import { z } from 'zod';
import { ASSISTANCE_STAGES } from '../models/AssistanceRequest.js';

const phoneSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      const digits = val.replace(/\D/g, '');
      return digits.length >= 10 && digits.length <= 15;
    },
    { message: 'Please provide a valid phone number (10 to 15 digits).' },
  );

const positiveIntId = z.coerce
  .number({ message: 'Valid numeric ID is required.' })
  .int()
  .positive('ID must be a positive integer.');

export const citizenRegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().email('Please provide a valid email address.'),
  phone: phoneSchema,
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.'),
  address: z.string().trim().min(3, 'Address is required.'),
  district: z.string().trim().min(2, 'District is required.'),
  state: z.string().trim().min(2, 'State is required.'),
});

export const organisationRegisterSchema = z.object({
  organisationName: z
    .string()
    .trim()
    .min(2, 'Organisation name is required.'),
  organisationType: z
    .string()
    .trim()
    .min(2, 'Organisation type is required.'),
  officialEmail: z
    .string()
    .trim()
    .email('Please provide a valid official email address.'),
  contactNumber: phoneSchema,
  registrationId: z.string().trim().min(3, 'Registration ID is required.'),
  address: z.string().trim().min(3, 'Address is required.'),
  district: z.string().trim().min(2, 'District is required.'),
  state: z.string().trim().min(2, 'State is required.'),
  accreditationDetails: z.string().trim().optional(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).optional(),
  phone: phoneSchema.optional(),
  address: z.string().trim().min(3).optional(),
  district: z.string().trim().min(2).optional(),
  state: z.string().trim().min(2).optional(),
});

export const createIncidentSchema = z.object({
  disasterType: z.string().trim().min(2, 'Disaster type is required.'),
  description: z.string().trim().min(5, 'Description is required.'),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low']).default('Medium'),
  location: z.string().trim().min(2, 'Location is required.'),
  district: z.string().trim().min(2).optional(),
  latitude: z.coerce
    .number()
    .min(-90, 'Latitude must be between -90 and 90.')
    .max(90, 'Latitude must be between -90 and 90.'),
  longitude: z.coerce
    .number()
    .min(-180, 'Longitude must be between -180 and 180.')
    .max(180, 'Longitude must be between -180 and 180.'),
  peopleAffected: z.coerce.number().int().min(0).default(1),
  requiredAssistance: z
    .string()
    .trim()
    .min(2, 'Required assistance is required.'),
  contactNumber: phoneSchema,
});

export const updateIncidentSchema = z.object({
  disasterType: z.string().trim().min(2).optional(),
  description: z.string().trim().min(5).optional(),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low']).optional(),
  location: z.string().trim().min(2).optional(),
  district: z.string().trim().min(2).optional(),
  peopleAffected: z.coerce.number().int().min(0).optional(),
  requiredAssistance: z.string().trim().min(2).optional(),
});

export const updateIncidentStatusSchema = z.object({
  currentStatus: z.enum([
    'Pending',
    'Verified',
    'Assigned',
    'In Progress',
    'Resolved',
    'Rejected',
  ]),
  severity: z.enum(['Critical', 'High', 'Medium', 'Low']).optional(),
});

export const rejectIncidentSchema = z.object({
  reason: z.string().trim().min(3).optional(),
});

export const createAssistanceRequestSchema = z.object({
  requestCategory: z.enum([
    'Rescue',
    'Medical assistance',
    'Food',
    'Drinking water',
    'Shelter',
    'Transportation',
    'Other assistance',
  ]),
  description: z.string().trim().min(5, 'Description is required.'),
  urgency: z.enum(['Critical', 'High', 'Medium', 'Low']).default('Medium'),
  location: z.string().trim().min(2, 'Location is required.'),
  contactNumber: phoneSchema,
});

export const assignRequestSchema = z.object({
  organisationId: positiveIntId,
  note: z.string().trim().optional(),
});

export const updateRequestStatusSchema = z.object({
  currentStatus: z.enum(ASSISTANCE_STAGES),
  note: z.string().trim().optional(),
});

export const createResourceSchema = z.object({
  resourceName: z.string().trim().min(2, 'Resource name is required.'),
  resourceCategory: z.enum([
    'Rescue boats',
    'Food packets',
    'Drinking water',
    'Medical kits',
    'Temporary shelters',
    'Rescue vehicles',
    'Other resources',
  ]),
  quantity: z.coerce.number().int().min(0),
  availableQuantity: z.coerce.number().int().min(0).optional(),
  minThreshold: z.coerce.number().int().min(0).default(10),
  unit: z.string().trim().min(1).default('units'),
  location: z.string().trim().min(2, 'Location is required.'),
  availabilityStatus: z
    .enum(['Available', 'Low Stock', 'Deployed', 'Unavailable'])
    .optional(),
});

export const updateResourceQuantitySchema = z.object({
  quantity: z.coerce.number().int().min(0),
  availableQuantity: z.coerce.number().int().min(0).optional(),
});

export const updateResourceAvailabilitySchema = z.object({
  availabilityStatus: z.enum([
    'Available',
    'Low Stock',
    'Deployed',
    'Unavailable',
  ]),
});

export const createTaskSchema = z.object({
  taskTitle: z.string().trim().min(3, 'Task title is required.'),
  description: z.string().trim().optional(),
  assignedOrganisation: positiveIntId,
  relatedIncident: z
    .union([positiveIntId, z.null()])
    .optional(),
  priority: z.enum(['Critical', 'High', 'Medium', 'Low']).default('Medium'),
});

export const assignTaskSchema = z.object({
  assignedOrganisation: positiveIntId,
});

export const updateTaskStatusSchema = z.object({
  status: z.enum(['Assigned', 'In Progress', 'Completed']),
});

export const createNotificationSchema = z.object({
  userId: positiveIntId,
  title: z.string().trim().min(2, 'Title is required.'),
  message: z.string().trim().min(2, 'Message is required.'),
  notificationType: z
    .enum([
      'Emergency Alert',
      'Request Update',
      'Organisation Message',
      'New Incident Alert',
      'Assistance Request',
      'Resource Shortage Alert',
      'Coordination Update',
    ])
    .default('Request Update'),
});

const scoreField = z.coerce
  .number()
  .min(0, 'Factor score must be at least 0.')
  .max(100, 'Factor score cannot exceed 100.');

export const reachabilitySchema = z.object({
  proximity: scoreField,
  areaCoverage: scoreField,
  serviceMatch: scoreField,
  liveResources: scoreField,
  responseCapability: scoreField,
  operationalReadiness: scoreField,
  historicalPerformance: scoreField,
  terrainAccessibility: scoreField,
});
