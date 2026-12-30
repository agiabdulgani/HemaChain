import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FEATURE_CONSTRAINTS,
  ProductConfigError,
  loadProductConfig,
  loadProductConfigForStartup,
  parseProductConfig,
  validateFeatureModel,
} from '../../server/src/config/index.js';
import type { ProductConfig } from '../../server/src/config/index.js';

const CONFIG_DIR = resolve(process.cwd(), 'configs/products');

function baseConfig(): ProductConfig {
  return loadProductConfig(join(CONFIG_DIR, 'p2-utd-menengah.json'));
}

function withFeatures(overrides: Partial<ProductConfig['features']>): ProductConfig {
  const config = baseConfig();
  return {
    ...config,
    features: { ...config.features, ...overrides },
  };
}

describe('FR-CFG-01 konfigurasi produk valid', () => {
  it.each([
    ['p1-bdrs-dasar.json', 'HemaChain BDRS Dasar', 'BDRS', ['PRBC'], 'MANUAL'],
    ['p2-utd-menengah.json', 'HemaChain UTD Menengah', 'UTD', ['PRBC', 'FFP'], 'FEFO'],
    ['p3-utd-lengkap.json', 'HemaChain UTD Lengkap', 'UTD', ['PRBC', 'TC', 'FFP'], 'FEFO'],
  ])(
    'memuat %s sesuai domain transfusi darah dan cold chain',
    (file, product, facilityType, componentTypes, allocation) => {
      const config = loadProductConfig(join(CONFIG_DIR, file));

      expect(config.product).toBe(product);
      expect(config.facilityType).toBe(facilityType);
      expect(config.features.componentTypes).toEqual(componentTypes);
      expect(config.features.allocation).toBe(allocation);
      expect(config.rules.expiryWarningDays).toBeGreaterThanOrEqual(1);
      expect(config.rules.minDonationIntervalDays).toBeGreaterThanOrEqual(1);
      expect(validateFeatureModel(config)).toEqual([]);
      expect(parseProductConfig(config)).toEqual(config);
    },
  );

  it('memilih konfigurasi dari PRODUCT_CONFIG saat startup', () => {
    const previous = process.env.PRODUCT_CONFIG;
    try {
      process.env.PRODUCT_CONFIG = join(CONFIG_DIR, 'p3-utd-lengkap.json');
      expect(loadProductConfig().product).toBe('HemaChain UTD Lengkap');
    } finally {
      if (previous === undefined) {
        delete process.env.PRODUCT_CONFIG;
      } else {
        process.env.PRODUCT_CONFIG = previous;
      }
    }
  });
});

describe('FR-CFG-01 batasan lintas-pohon C1-C5', () => {
  it('menolak C1: labTesting tanpa donorManagement', () => {
    expect(() =>
      parseProductConfig(withFeatures({ labTesting: true, donorManagement: false }), 'C1'),
    ).toThrowError(ProductConfigError);
    try {
      parseProductConfig(withFeatures({ labTesting: true, donorManagement: false }), 'C1');
    } catch (error) {
      expect(error).toBeInstanceOf(ProductConfigError);
      expect((error as ProductConfigError).violations.join('\n')).toContain('C1:');
    }
  });

  it('menolak C2: fractionation tanpa labTesting', () => {
    try {
      parseProductConfig(withFeatures({ fractionation: true, labTesting: false }), 'C2');
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ProductConfigError);
      expect((error as ProductConfigError).violations.join('\n')).toContain('C2:');
    }
  });

  it('menolak C3: excursionAlert tanpa temperatureMonitoring', () => {
    try {
      parseProductConfig(
        withFeatures({ excursionAlert: true, temperatureMonitoring: false }),
        'C3',
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ProductConfigError);
      expect((error as ProductConfigError).violations.join('\n')).toContain('C3:');
    }
  });

  it('menolak C4: delivery tanpa temperatureMonitoring', () => {
    try {
      parseProductConfig(withFeatures({ delivery: true, temperatureMonitoring: false }), 'C4');
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ProductConfigError);
      expect((error as ProductConfigError).violations.join('\n')).toContain('C4:');
    }
  });

  it('menolak C5: TC tanpa temperatureMonitoring', () => {
    try {
      parseProductConfig(
        withFeatures({ componentTypes: ['PRBC', 'TC'], temperatureMonitoring: false }),
        'C5',
      );
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ProductConfigError);
      expect((error as ProductConfigError).violations.join('\n')).toContain('C5:');
    }
  });

  it('mendefinisikan tepat tujuh aturan model fitur (OR, XOR, C1-C5)', () => {
    expect(FEATURE_CONSTRAINTS.map((constraint) => constraint.id)).toEqual([
      'OR',
      'XOR',
      'C1',
      'C2',
      'C3',
      'C4',
      'C5',
    ]);
  });
});

describe('FR-CFG-01 validasi skema konfigurasi', () => {
  it('menolak OR: componentTypes kosong', () => {
    expect(() => parseProductConfig(withFeatures({ componentTypes: [] }))).toThrowError(
      ProductConfigError,
    );
  });

  it('menolak OR: jenis komponen di luar PRBC, TC, FFP', () => {
    const config = withFeatures({ componentTypes: ['CRYO' as 'PRBC'] });
    expect(() => parseProductConfig(config)).toThrowError(ProductConfigError);
  });

  it('menolak XOR: allocation di luar MANUAL atau FEFO', () => {
    const config = withFeatures({ allocation: 'AUTO' as 'MANUAL' });
    expect(() => parseProductConfig(config)).toThrowError(ProductConfigError);
  });

  it('menolak duplikat componentTypes', () => {
    expect(() =>
      parseProductConfig(withFeatures({ componentTypes: ['PRBC', 'PRBC'] })),
    ).toThrowError(ProductConfigError);
  });

  it('menolak kunci tambahan dan nilai rules tidak valid', () => {
    const config = { ...baseConfig(), unknownField: true };
    expect(() => parseProductConfig(config)).toThrowError(/kunci tidak dikenal/);

    const invalidRules = {
      ...baseConfig(),
      rules: { ...baseConfig().rules, expiryWarningDays: 0 },
    };
    expect(() => parseProductConfig(invalidRules)).toThrowError(ProductConfigError);
  });

  it('menolak facilityType di luar UTD atau BDRS', () => {
    const config = { ...baseConfig(), facilityType: 'CLINIC' };
    expect(() => parseProductConfig(config)).toThrowError(ProductConfigError);
  });
});

describe('FR-CFG-01 penghentian startup', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('menghentikan proses dengan kode 1 dan pesan menyebut ID aturan yang dilanggar', () => {
    const tempDir = mkdtempSync(join(tmpdir(), 'hemachain-cfg-'));
    const invalidPath = join(tempDir, 'invalid.json');
    try {
      const config = withFeatures({ fractionation: true, labTesting: false });
      writeFileSync(invalidPath, JSON.stringify(config), 'utf8');

      const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
      const exit = vi.spyOn(process, 'exit').mockImplementation((code) => {
        throw new Error(`EXIT:${String(code)}`);
      });

      expect(() => loadProductConfigForStartup(invalidPath)).toThrow('EXIT:1');
      expect(exit).toHaveBeenCalledWith(1);
      expect(stderr.mock.calls.map((call) => String(call[0])).join('')).toContain('C2:');
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('mengembalikan konfigurasi valid tanpa menghentikan proses', () => {
    const exit = vi.spyOn(process, 'exit');
    const config = loadProductConfigForStartup(join(CONFIG_DIR, 'p1-bdrs-dasar.json'));

    expect(config.product).toBe('HemaChain BDRS Dasar');
    expect(exit).not.toHaveBeenCalled();
  });
});
