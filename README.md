# Marketplace Grid Repeater

A multi-column grid/repeater custom field for Sitecore Marketplace. This custom field allows content authors to create and manage tabular data with configurable columns and unlimited rows (up to 50).

## ✨ Features

- **Configurable Columns**: Define up to 10 columns with custom labels
- **Inline Editing**: Edit cell values directly in the grid
- **Row Operations**: Add, remove, duplicate, and reorder rows
- **Drag & Drop**: Reorder rows by dragging
- **Data Persistence**: Stores data as JSON in a single Sitecore field
- **Sitecore Blok Design System**: Styled using the official Sitecore design tokens

## 📦 Running the Application Locally

You can run this application locally, however note that it requires loading within the Sitecore Marketplace to enable full functionality.

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd marketplace-grid-repeater
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

## 🔗 Sitecore Integration

This application is designed to function using the [Custom Field extension point](https://doc.sitecore.com/mp/en/developers/marketplace/page-builder-custom-fields.html) in the Sitecore Marketplace.

To test the application, follow the guide above to register the application using the Custom Field Extension Point, tied to a specific field in XM Cloud.

## 📊 Data Schema

The custom field stores data as JSON with the following structure:

```json
{
  "columns": [
    { "key": "stat_prefix", "label": "Stat Prefix" },
    { "key": "stat_number", "label": "Stat Number" },
    { "key": "stat_suffix", "label": "Stat Suffix" },
    { "key": "subline", "label": "Subline" }
  ],
  "rows": [
    {
      "id": "uuid-1",
      "values": {
        "stat_prefix": "$",
        "stat_number": "1.2M",
        "stat_suffix": "+",
        "subline": "Revenue Generated"
      }
    },
    {
      "id": "uuid-2",
      "values": {
        "stat_prefix": "",
        "stat_number": "500",
        "stat_suffix": "K",
        "subline": "Active Users"
      }
    }
  ]
}
```

## 🌎 Head Application Integration

After configuring this application as a custom field and storing data in a field, you need to parse the JSON in your head application.

### Example Usage (React/Next.js)

```tsx
interface Column {
  key: string;
  label: string;
}

interface Row {
  id: string;
  values: Record<string, string>;
}

interface GridData {
  columns: Column[];
  rows: Row[];
}

// In your component
function StatsGrid({ field }: { field: { value: string } }) {
  const data: GridData = JSON.parse(field.value || '{"columns":[],"rows":[]}');
  
  return (
    <div className="stats-grid">
      {data.rows.map((row) => (
        <div key={row.id} className="stat-item">
          <span className="prefix">{row.values.stat_prefix}</span>
          <span className="number">{row.values.stat_number}</span>
          <span className="suffix">{row.values.stat_suffix}</span>
          <span className="subline">{row.values.subline}</span>
        </div>
      ))}
    </div>
  );
}
```

## ⚙️ Configuration

### Default Columns

The default column configuration is set to the following statistics layout:

- **Stat Prefix**: Text before the number (e.g., "$", "#")
- **Stat Number**: The main statistic value
- **Stat Suffix**: Text after the number (e.g., "M", "K", "+")
- **Subline**: Description text below the stat

You can modify the default columns in `src/types/index.ts`:

```typescript
export const DEFAULT_COLUMNS: Column[] = [
  { key: "stat_prefix", "label": "Stat Prefix" },
  { key: "stat_number", "label": "Stat Number" },
  { key: "stat_suffix", "label": "Stat Suffix" },
  { key: "subline", "label": "Subline" },
];
```

### Limits

- **Maximum Rows**: 50 (configurable in `src/types/index.ts`)
- **Maximum Columns**: 10 (configurable in `src/types/index.ts`)

## 🎨 Styling

This application uses the [Sitecore Blok Design System](https://blok.sitecore.com/) color palette and design tokens. The styling is implemented using Tailwind CSS v4 with custom theme extensions.

## 📝 License

This project is licensed under the terms specified in the [LICENSE](LICENSE) file.

## 🐛 Issues

If you encounter any issues or have suggestions for improvements, please open an issue on the repository.
