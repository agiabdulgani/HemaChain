import { ALLOCATION_STRATEGIES, COMPONENT_TYPES } from './constants.js';
import type { ProductConfig } from './product-config.schema.js';

export type ConstraintId = 'OR' | 'XOR' | 'C1' | 'C2' | 'C3' | 'C4' | 'C5';

export interface FeatureConstraint {
  id: ConstraintId;
  description: string;
  check: (config: ProductConfig) => boolean;
}

export const FEATURE_CONSTRAINTS: readonly FeatureConstraint[] = [
  {
    id: 'OR',
    description: 'OR Jenis Komponen: minimal satu jenis dari PRBC, TC, FFP',
    check: (config) =>
      config.features.componentTypes.length >= 1 &&
      config.features.componentTypes.every((type) => COMPONENT_TYPES.includes(type)),
  },
  {
    id: 'XOR',
    description: 'XOR Alokasi: tepat satu strategi dari MANUAL atau FEFO',
    check: (config) => ALLOCATION_STRATEGIES.includes(config.features.allocation),
  },
  {
    id: 'C1',
    description: 'C1: Pengujian Lab membutuhkan Manajemen Donor',
    check: (config) => !config.features.labTesting || config.features.donorManagement,
  },
  {
    id: 'C2',
    description: 'C2: Fraksionasi membutuhkan Pengujian Lab',
    check: (config) => !config.features.fractionation || config.features.labTesting,
  },
  {
    id: 'C3',
    description: 'C3: Peringatan Excursion membutuhkan Pemantauan Suhu',
    check: (config) => !config.features.excursionAlert || config.features.temperatureMonitoring,
  },
  {
    id: 'C4',
    description: 'C4: Pengiriman membutuhkan Pemantauan Suhu',
    check: (config) => !config.features.delivery || config.features.temperatureMonitoring,
  },
  {
    id: 'C5',
    description: 'C5: TC membutuhkan Pemantauan Suhu',
    check: (config) =>
      !config.features.componentTypes.includes('TC') || config.features.temperatureMonitoring,
  },
];

export function validateFeatureModel(config: ProductConfig): string[] {
  return FEATURE_CONSTRAINTS.filter((constraint) => !constraint.check(config)).map(
    (constraint) => `${constraint.id}: ${constraint.description}`,
  );
}
