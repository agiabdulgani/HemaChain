import { existsSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { z } from 'zod';
import { ProductConfigError } from './errors.js';
import { validateFeatureModel } from './featureModel.js';
import { productConfigSchema } from './product-config.schema.js';
import type { ProductConfig } from './product-config.schema.js';

export const DEFAULT_PRODUCT_CONFIG = 'configs/products/p1-bdrs-dasar.json';
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');

function formatZodIssues(error: z.ZodError): string[] {
  return error.issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join('.') : 'root';
    if (issue.code === 'unrecognized_keys') {
      return `${path}: kunci tidak dikenal (${issue.keys.join(', ')})`;
    }
    return `${path}: ${issue.message}`;
  });
}

export function resolveConfigPath(
  configPath = process.env.PRODUCT_CONFIG ?? DEFAULT_PRODUCT_CONFIG,
): string {
  if (isAbsolute(configPath)) {
    return configPath;
  }
  const fromCwd = resolve(process.cwd(), configPath);
  if (existsSync(fromCwd)) {
    return fromCwd;
  }
  return resolve(REPO_ROOT, configPath);
}

export function parseProductConfig(raw: unknown, source = 'konfigurasi'): ProductConfig {
  const parsed = productConfigSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ProductConfigError(source, formatZodIssues(parsed.error));
  }
  const violations = validateFeatureModel(parsed.data);
  if (violations.length > 0) {
    throw new ProductConfigError(source, violations);
  }
  return parsed.data;
}

export function loadProductConfig(configPath?: string): ProductConfig {
  const path = resolveConfigPath(configPath);
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(path, 'utf8')) as unknown;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new ProductConfigError(path, [
      `Berkas tidak dapat dibaca atau JSON tidak valid: ${detail}`,
    ]);
  }
  return parseProductConfig(raw, path);
}

export function loadProductConfigForStartup(configPath?: string): ProductConfig {
  try {
    return loadProductConfig(configPath);
  } catch (error) {
    if (error instanceof ProductConfigError) {
      process.stderr.write(`${error.message}\n`);
      process.exit(1);
    }
    throw error;
  }
}
