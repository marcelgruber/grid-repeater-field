import type { GridData } from "../types";

/**
 * Serializes grid data as JSON.
 */
export function serializeWithPreview(data: GridData): string {
  return JSON.stringify(data);
}

/**
 * Parses the stored JSON value.
 */
export function parseStoredValue(value: string): GridData | null {
  if (!value || !value.trim()) {
    return null;
  }

  try {
    return JSON.parse(value) as GridData;
  } catch (e) {
    console.error("Failed to parse grid data:", e);
    return null;
  }
}
