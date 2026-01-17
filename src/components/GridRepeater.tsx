import { useState, useCallback, useEffect, useMemo } from "react";
import { Button } from "./ui/button";
import { GridRow } from "./GridRow";
import { ColumnConfigurator } from "./ColumnConfigurator";
import { Plus, Settings, Save, AlertCircle, Code, Copy, Check, AlertTriangle, X } from "lucide-react";
import type { Column, Row, GridData } from "../types";
import {
  MAX_ROWS,
  DEFAULT_COLUMNS,
  createEmptyRow,
} from "../types";

type ViewMode = "configure" | "grid";

interface GridRepeaterProps {
  initialData: GridData | null;
  onSave: (data: GridData) => Promise<void>;
  saveStatus: "idle" | "saving" | "saved" | "error";
}

export function GridRepeater({
  initialData,
  onSave,
  saveStatus,
}: GridRepeaterProps) {
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return initialData?.columns?.length ? "grid" : "configure";
  });
  
  const [columns, setColumns] = useState<Column[]>(
    initialData?.columns?.length ? initialData.columns : DEFAULT_COLUMNS
  );
  
  const [rows, setRows] = useState<Row[]>(
    initialData?.rows || []
  );

  const [draggedRowId, setDraggedRowId] = useState<string | null>(null);
  const [dragOverRowId, setDragOverRowId] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [jsonCopied, setJsonCopied] = useState(false);

  // Copy JSON to clipboard
  const copyJson = useCallback(() => {
    const json = JSON.stringify({ columns, rows }, null, 2);
    navigator.clipboard.writeText(json).then(() => {
      setJsonCopied(true);
      setTimeout(() => setJsonCopied(false), 2000);
    });
  }, [columns, rows]);

  // Validation: count empty required fields
  const validationErrors = useMemo(() => {
    const requiredColumns = columns.filter((col) => col.required);
    let emptyRequiredCount = 0;
    
    for (const row of rows) {
      for (const col of requiredColumns) {
        const value = row.values[col.key]?.trim();
        if (!value) {
          emptyRequiredCount++;
        }
      }
    }
    
    return {
      emptyRequiredCount,
      isValid: emptyRequiredCount === 0,
    };
  }, [columns, rows]);

  // Update state when initial data changes
  useEffect(() => {
    if (initialData) {
      if (initialData.columns?.length) {
        setColumns(initialData.columns);
        setViewMode("grid");
      }
      if (initialData.rows) {
        setRows(initialData.rows);
      }
    }
  }, [initialData]);

  // Row operations
  const addRow = useCallback(() => {
    if (rows.length >= MAX_ROWS) return;
    setRows((prev) => [...prev, createEmptyRow(columns)]);
  }, [columns, rows.length]);

  const updateRow = useCallback((rowId: string, columnKey: string, value: string) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === rowId
          ? { ...row, values: { ...row.values, [columnKey]: value } }
          : row
      )
    );
  }, []);

  const duplicateRow = useCallback((rowId: string) => {
    if (rows.length >= MAX_ROWS) return;
    
    setRows((prev) => {
      const index = prev.findIndex((r) => r.id === rowId);
      if (index === -1) return prev;
      
      const originalRow = prev[index];
      const duplicatedRow: Row = {
        id: crypto.randomUUID(),
        values: { ...originalRow.values },
      };
      
      const newRows = [...prev];
      newRows.splice(index + 1, 0, duplicatedRow);
      return newRows;
    });
  }, [rows.length]);

  const removeRow = useCallback((rowId: string) => {
    setRows((prev) => prev.filter((r) => r.id !== rowId));
  }, []);

  const moveRow = useCallback((rowId: string, direction: "up" | "down") => {
    setRows((prev) => {
      const index = prev.findIndex((r) => r.id === rowId);
      if (index === -1) return prev;
      
      const newIndex = direction === "up" ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      
      const newRows = [...prev];
      [newRows[index], newRows[newIndex]] = [newRows[newIndex], newRows[index]];
      return newRows;
    });
  }, []);

  // Drag and drop handlers
  const handleDragStart = useCallback((e: React.DragEvent, rowId: string) => {
    setDraggedRowId(rowId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", rowId);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, rowId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (rowId !== draggedRowId) {
      setDragOverRowId(rowId);
    }
  }, [draggedRowId]);

  const handleDragLeave = useCallback(() => {
    setDragOverRowId(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, targetRowId: string) => {
    e.preventDefault();
    const sourceRowId = e.dataTransfer.getData("text/plain");
    
    setDragOverRowId(null);
    
    if (sourceRowId === targetRowId) {
      setDraggedRowId(null);
      return;
    }
    
    setRows((prev) => {
      const sourceIndex = prev.findIndex((r) => r.id === sourceRowId);
      const targetIndex = prev.findIndex((r) => r.id === targetRowId);
      
      if (sourceIndex === -1 || targetIndex === -1) return prev;
      
      const newRows = [...prev];
      const [movedRow] = newRows.splice(sourceIndex, 1);
      newRows.splice(targetIndex, 0, movedRow);
      return newRows;
    });
    
    setDraggedRowId(null);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedRowId(null);
    setDragOverRowId(null);
  }, []);

  // Column configuration handlers
  const handleColumnsConfirmed = (newColumns: Column[]) => {
    setRows((prevRows) =>
      prevRows.map((row) => ({
        ...row,
        values: newColumns.reduce(
          (acc, col) => ({
            ...acc,
            [col.key]: row.values[col.key] || "",
          }),
          {}
        ),
      }))
    );
    setColumns(newColumns);
    setViewMode("grid");
  };

  // Save handler
  const handleSave = async () => {
    await onSave({ columns, rows });
  };

  // Render column configurator
  if (viewMode === "configure") {
    return (
      <div className="h-full min-h-screen bg-white">
        <ColumnConfigurator
          initialColumns={columns}
          onConfirm={handleColumnsConfirmed}
          onCancel={rows.length > 0 ? () => setViewMode("grid") : undefined}
          isEditing={rows.length > 0}
        />
      </div>
    );
  }

  // Render grid
  return (
    <div className="flex flex-col h-full min-h-screen bg-white relative">
      {/* JSON Overlay */}
      {showJson && (
        <div className="absolute inset-0 z-50 bg-gray-900 flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
            <span className="text-sm font-medium text-white">
              JSON Output
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={copyJson}
                className="text-gray-300 hover:text-white hover:bg-gray-700"
              >
                {jsonCopied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                {jsonCopied ? "Copied!" : "Copy"}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowJson(false)}
                className="text-gray-300 hover:text-white hover:bg-gray-700"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
          <pre className="flex-1 p-4 text-sm overflow-auto font-mono text-gray-100">
            {JSON.stringify({ columns, rows }, null, 2)}
          </pre>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-blackAlpha-200">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold text-blackAlpha-900">
            Grid Data
          </h2>
          <span className="text-sm text-blackAlpha-500">
            {rows.length} / {MAX_ROWS} rows
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowJson(true)}
          >
            <Code className="w-4 h-4" />
            JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode("configure")}
          >
            <Settings className="w-4 h-4" />
            Edit Columns
          </Button>
        </div>
      </div>

      {/* Table Container */}
      <div className="flex-1 overflow-auto p-4">
        {rows.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-blackAlpha-300" />
            </div>
            <h3 className="text-lg font-medium text-blackAlpha-700 mb-2">
              No rows yet
            </h3>
            <p className="text-sm text-blackAlpha-500 mb-4 max-w-sm">
              Add your first row to start entering data. Each row will have {columns.length} field{columns.length !== 1 ? "s" : ""}.
            </p>
            <Button variant="default" colorScheme="primary" onClick={addRow}>
              <Plus className="w-4 h-4" />
              Add First Row
            </Button>
          </div>
        ) : (
          /* Data Table */
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-blackAlpha-200">
                  <th className="px-3 py-3 text-left text-xs font-semibold text-blackAlpha-500 uppercase tracking-wider w-16">
                    #
                  </th>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className="px-2 py-3 text-left text-xs font-semibold text-blackAlpha-500 uppercase tracking-wider min-w-[120px]"
                    >
                      {column.label}
                      {column.required && (
                        <span className="text-danger-500 ml-0.5">*</span>
                      )}
                    </th>
                  ))}
                  <th className="px-3 py-3 text-left text-xs font-semibold text-blackAlpha-500 uppercase tracking-wider w-36">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <GridRow
                    key={row.id}
                    row={row}
                    columns={columns}
                    index={index}
                    totalRows={rows.length}
                    onUpdate={updateRow}
                    onDuplicate={duplicateRow}
                    onRemove={removeRow}
                    onMoveUp={(id) => moveRow(id, "up")}
                    onMoveDown={(id) => moveRow(id, "down")}
                    isDragging={draggedRowId === row.id}
                    isDragOver={dragOverRowId === row.id}
                    onDragStart={(e) => handleDragStart(e, row.id)}
                    onDragOver={(e) => handleDragOver(e, row.id)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, row.id)}
                    onDragEnd={handleDragEnd}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between p-4 border-t border-blackAlpha-200 bg-gray-50">
        <Button
          variant="outline"
          onClick={addRow}
          disabled={rows.length >= MAX_ROWS}
        >
          <Plus className="w-4 h-4" />
          Add Row
        </Button>

        <div className="flex items-center gap-3">
          {/* Validation Error Message */}
          {!validationErrors.isValid && rows.length > 0 && (
            <div className="flex items-center gap-1.5 text-danger-600 text-sm">
              <AlertTriangle className="w-4 h-4" />
              <span>
                {validationErrors.emptyRequiredCount} required field{validationErrors.emptyRequiredCount !== 1 ? "s" : ""} empty
              </span>
            </div>
          )}

          <Button
            variant="default"
            colorScheme="primary"
            onClick={handleSave}
            disabled={
              saveStatus === "saving" || 
              saveStatus === "saved" || 
              (!validationErrors.isValid && rows.length > 0)
            }
            title={!validationErrors.isValid && rows.length > 0 ? "Fill in all required fields to save" : undefined}
          >
            <Save className="w-4 h-4" />
            {saveStatus === "saving"
              ? "Saving..."
              : saveStatus === "saved"
                ? "Saved!"
                : saveStatus === "error"
                  ? "Error - Try Again"
                  : "Save"}
          </Button>
        </div>
      </div>
    </div>
  );
}
