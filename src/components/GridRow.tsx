import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { GripVertical, Copy, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import type { Column, Row } from "../types";

interface GridRowProps {
  row: Row;
  columns: Column[];
  index: number;
  totalRows: number;
  onUpdate: (rowId: string, columnKey: string, value: string) => void;
  onDuplicate: (rowId: string) => void;
  onRemove: (rowId: string) => void;
  onMoveUp: (rowId: string) => void;
  onMoveDown: (rowId: string) => void;
  isDragging?: boolean;
  isDragOver?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragLeave?: () => void;
  onDrop?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}

export function GridRow({
  row,
  columns,
  index,
  totalRows,
  onUpdate,
  onDuplicate,
  onRemove,
  onMoveUp,
  onMoveDown,
  isDragging = false,
  isDragOver = false,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
}: GridRowProps) {
  return (
    <tr
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`
        transition-all duration-150 ease-out relative
        ${isDragging 
          ? "opacity-30 bg-gray-200" 
          : isDragOver 
            ? "bg-primary-50 shadow-[inset_0_3px_0_0_var(--color-primary-500)]" 
            : "hover:bg-gray-50"
        }
      `}
    >
      {/* Drag Handle & Row Number */}
      <td className="px-3 py-2 w-16">
        <div
          draggable
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          className={`
            flex items-center gap-1 cursor-grab active:cursor-grabbing select-none
            transition-colors duration-150
            ${isDragging ? "text-primary-500" : "text-blackAlpha-400 hover:text-blackAlpha-600"}
          `}
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
          <span className="text-sm font-medium">{index + 1}</span>
        </div>
      </td>

      {/* Data Cells */}
      {columns.map((column) => {
        const value = row.values[column.key] || "";
        const isEmpty = !value.trim();
        const isRequiredEmpty = column.required && isEmpty;
        
        return (
          <td key={column.key} className="px-2 py-2">
            <Input
              type="text"
              value={value}
              onChange={(e) => onUpdate(row.id, column.key, e.target.value)}
              placeholder={column.required ? `${column.label} *` : column.label}
              className={`w-full min-w-[100px] transition-colors ${
                isRequiredEmpty ? "border-danger-300 bg-danger-50 focus:border-danger-500" : ""
              }`}
            />
          </td>
        );
      })}

      {/* Actions - Always visible */}
      <td className="px-3 py-2 w-36">
        <div className="flex items-center gap-0.5">
          {/* Move Up */}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onMoveUp(row.id)}
            disabled={index === 0}
            title="Move up"
            className="text-blackAlpha-500 hover:text-blackAlpha-700"
          >
            <ChevronUp className="w-4 h-4" />
          </Button>

          {/* Move Down */}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onMoveDown(row.id)}
            disabled={index === totalRows - 1}
            title="Move down"
            className="text-blackAlpha-500 hover:text-blackAlpha-700"
          >
            <ChevronDown className="w-4 h-4" />
          </Button>

          {/* Duplicate */}
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDuplicate(row.id)}
            title="Duplicate row"
            className="text-blackAlpha-500 hover:text-blackAlpha-700"
          >
            <Copy className="w-4 h-4" />
          </Button>

          {/* Remove */}
          <Button
            variant="ghost"
            size="icon-xs"
            colorScheme="danger"
            onClick={() => onRemove(row.id)}
            title="Remove row"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </td>
    </tr>
  );
}
