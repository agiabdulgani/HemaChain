export class ProductConfigError extends Error {
  readonly code = 'INVALID_PRODUCT_CONFIG';
  readonly violations: readonly string[];

  constructor(source: string, violations: readonly string[]) {
    super(
      `FR-CFG-01 konfigurasi produk tidak valid (${source}):\n` +
        violations.map((violation) => ` - ${violation}`).join('\n'),
    );
    this.name = 'ProductConfigError';
    this.violations = violations;
  }
}
