export { ALLOCATION_STRATEGIES, COMPONENT_TYPES, FACILITY_TYPES } from './constants.js';
export { ProductConfigError } from './errors.js';
export { FEATURE_CONSTRAINTS, validateFeatureModel } from './featureModel.js';
export type { ConstraintId, FeatureConstraint } from './featureModel.js';
export {
  DEFAULT_PRODUCT_CONFIG,
  loadProductConfig,
  loadProductConfigForStartup,
  parseProductConfig,
  resolveConfigPath,
} from './loader.js';
export {
  allocationStrategySchema,
  componentTypeSchema,
  facilityTypeSchema,
  featuresSchema,
  productConfigSchema,
  rulesSchema,
} from './product-config.schema.js';
export type {
  AllocationStrategy,
  ComponentType,
  FacilityType,
  ProductConfig,
  ProductFeatures,
} from './product-config.schema.js';
