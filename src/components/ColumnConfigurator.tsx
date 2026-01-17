import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Plus, Trash2, GripVertical, Asterisk } from "lucide-react";
import type { Column } from "../types";
import { MAX_COLUMNS, MIN_COLUMNS, generateColumnKey } from "../types";

interface ColumnConfiguratorProps {
  initialColumns: Column[];
  onConfirm: (columns: Column[]) => void;
  onCancel?: () => void;
  isEditing?: boolean;
}

export function ColumnConfigurator({
  initialColumns,
  onConfirm,
  onCancel,
  isEditing = false,
}: ColumnConfiguratorProps) {
  const [columns, setColumns] = useState<Column[]>(
    initialColumns.length > 0
      ? initialColumns
      : [{ key: "column_1", label: "", required: false }]
  );

  const addColumn = () => {
    if (columns.length >= MAX_COLUMNS) return;
    
    const existingKeys = columns.map((c) => c.key);
    const newKey = generateColumnKey(`column_${columns.length + 1}`, existingKeys);
    
    setColumns([...columns, { key: newKey, label: "", required: false }]);
  };

  const removeColumn = (index: number) => {
    if (columns.length <= MIN_COLUMNS) return;
    setColumns(columns.filter((_, i) => i !== index));
  };

  const updateColumnLabel = (index: number, label: string) => {
    const updated = [...columns];
    const existingKeys = columns.filter((_, i) => i !== index).map((c) => c.key);
    updated[index] = {
      ...updated[index],
      key: generateColumnKey(label || `column_${index + 1}`, existingKeys),
      label,
    };
    setColumns(updated);
  };

  const toggleRequired = (index: number) => {
    const updated = [...columns];
    updated[index] = {
      ...updated[index],
      required: !updated[index].required,
    };
    setColumns(updated);
  };

  const moveColumn = (fromIndex: number, direction: "up" | "down") => {
    const toIndex = direction === "up" ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= columns.length) return;
    
    const updated = [...columns];
    [updated[fromIndex], updated[toIndex]] = [updated[toIndex], updated[fromIndex]];
    setColumns(updated);
  };

  const handleConfirm = () => {
    // Ensure all columns have labels, use placeholder if empty
    const finalColumns = columns.map((col, index) => ({
      ...col,
      label: col.label.trim() || `Column ${index + 1}`,
      key: col.key || generateColumnKey(`column_${index + 1}`, columns.filter((_, i) => i !== index).map((c) => c.key)),
    }));
    onConfirm(finalColumns);
  };

  const isValid = columns.length >= MIN_COLUMNS && columns.length <= MAX_COLUMNS;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-blackAlpha-200">
        <h2 className="text-xl font-semibold text-blackAlpha-900">
          {isEditing ? "Edit Columns" : "Configure Columns"}
        </h2>
        <p className="text-sm text-blackAlpha-500 mt-1">
          Define the columns for your grid. Each row will have these fields.
          {!isEditing && " You can change this later."}
        </p>
      </div>

      {/* Column List */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="space-y-3">
          {columns.map((column, index) => (
            <div
              key={column.key}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-blackAlpha-100 group"
            >
              {/* Drag Handle / Index */}
              <div className="flex items-center gap-2 text-blackAlpha-400">
                <GripVertical className="w-4 h-4" />
                <span className="text-sm font-medium w-5">{index + 1}</span>
              </div>

              {/* Column Label Input */}
              <Input
                type="text"
                placeholder={`Column ${index + 1} label`}
                value={column.label}
                onChange={(e) => updateColumnLabel(index, e.target.value)}
                className="flex-1"
              />

              {/* Required Toggle */}
              <Button
                variant={column.required ? "default" : "outline"}
                colorScheme={column.required ? "primary" : undefined}
                size="xs"
                onClick={() => toggleRequired(index)}
                title={column.required ? "Required field (click to make optional)" : "Optional field (click to make required)"}
                className="min-w-[90px]"
              >
                <Asterisk className="w-3 h-3" />
                {column.required ? "Required" : "Optional"}
              </Button>

              {/* Move Buttons */}
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => moveColumn(index, "up")}
                  disabled={index === 0}
                  title="Move up"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => moveColumn(index, "down")}
                  disabled={index === columns.length - 1}
                  title="Move down"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </Button>
              </div>

              {/* Remove Button */}
              <Button
                variant="ghost"
                size="icon-xs"
                colorScheme="danger"
                onClick={() => removeColumn(index)}
                disabled={columns.length <= MIN_COLUMNS}
                title="Remove column"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>

        {/* Add Column Button */}
        <Button
          variant="outline"
          onClick={addColumn}
          disabled={columns.length >= MAX_COLUMNS}
          className="mt-4 w-full"
        >
          <Plus className="w-4 h-4" />
          Add Column ({columns.length}/{MAX_COLUMNS})
        </Button>
      </div>

      {/* Footer */}
      <div className="p-6 border-t border-blackAlpha-200 flex justify-end gap-3">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button
          variant="default"
          colorScheme="primary"
          onClick={handleConfirm}
          disabled={!isValid}
        >
          {isEditing ? "Update Columns" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
