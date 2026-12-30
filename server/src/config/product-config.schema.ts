import { z } from 'zod';
import { ALLOCATION_STRATEGIES, COMPONENT_TYPES, FACILITY_TYPES } from './constants.js';

export const componentTypeSchema = z.enum(COMPONENT_TYPES);
export const allocationStrategySchema = z.enum(ALLOCATION_STRATEGIES);
export const facilityTypeSchema = z.enum(FACILITY_TYPES);

export const featuresSchema = z.strictObject({
  componentTypes: z
    .array(componentTypeSchema)
    .min(1)
    .refine((items) => new Set(items).size === items.length, {
      message: 'Jenis komponen tidak boleh duplikat',
    }),
  allocation: allocationStrategySchema,
  donorManagement: z.boolean(),
  labTesting: z.boolean(),
  fractionation: z.boolean(),
  temperatureMonitoring: z.boolean(),
  excursionAlert: z.boolean(),
  delivery: z.boolean(),
  expiryAlert: z.boolean(),
  csvExport: z.boolean(),
});

export const rulesSchema = z.strictObject({
  expiryWarningDays: z.number().int().min(1),
  minDonationIntervalDays: z.number().int().min(1),
});

export const productConfigSchema = z.strictObject({
  product: z.string().min(1),
  facilityType: facilityTypeSchema,
  features: featuresSchema,
  rules: rulesSchema,
});

export type ProductConfig = z.infer<typeof productConfigSchema>;
export type ProductFeatures = ProductConfig['features'];
export type ComponentType = z.infer<typeof componentTypeSchema>;
export type AllocationStrategy = z.infer<typeof allocationStrategySchema>;
export type FacilityType = z.infer<typeof facilityTypeSchema>;
