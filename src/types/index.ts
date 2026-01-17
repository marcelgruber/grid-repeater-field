// Grid Repeater Types

export interface Column {
  /** Unique identifier for the column */
  key: string;
  /** Display label for the column header */
  label: string;
  /** Whether the field is required */
  required?: boolean;
}

export interface Row {
  /** Unique identifier for the row */
  id: string;
  /** Column values keyed by column.key */
  values: Record<string, string>;
}

export interface GridData {
  /** Column definitions */
  columns: Column[];
  /** Row data */
  rows: Row[];
}

// Constants
export const MAX_ROWS = 50;
export const MAX_COLUMNS = 10;
export const MIN_COLUMNS = 1;

// Default columns for initial state
export const DEFAULT_COLUMNS: Column[] = [
  { key: "stat_prefix", label: "Stat Prefix", required: false },
  { key: "stat_number", label: "Stat Number", required: true },
  { key: "stat_suffix", label: "Stat Suffix", required: false },
  { key: "subline", label: "Subline", required: true },
];

// Utility to create an empty row based on columns
export function createEmptyRow(columns: Column[]): Row {
  return {
    id: crypto.randomUUID(),
    values: columns.reduce((acc, col) => ({ ...acc, [col.key]: "" }), {}),
  };
}

// Utility to generate a unique column key from label
export function generateColumnKey(label: string, existingKeys: string[]): string {
  const baseKey = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "") || "column";
  
  let key = baseKey;
  let counter = 1;
  
  while (existingKeys.includes(key)) {
    key = `${baseKey}_${counter}`;
    counter++;
  }
  
  return key;
}
