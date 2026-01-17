import { useState, useEffect, useCallback } from "react";
import { useMarketplaceClient } from "./utils/hooks/useMarketplaceClient";
import { GridRepeater } from "./components/GridRepeater";
import { serializeWithPreview, parseStoredValue } from "./utils/gridPreview";
import type { GridData } from "./types";

// Check if we're running in demo mode (not inside Sitecore iframe)
function isDemoMode(): boolean {
  try {
    // If we're the top window, we're not in an iframe (demo mode)
    if (window.self === window.top) {
      return true;
    }
    // If parent origin is different and not Sitecore, likely demo mode
    return false;
  } catch {
    // Cross-origin error means we're in an iframe (production mode)
    return false;
  }
}

// Demo storage key for localStorage
const DEMO_STORAGE_KEY = "grid-repeater-demo-data";

function App() {
  const isDemo = isDemoMode();
  const { client, isLoading, error } = useMarketplaceClient({
    // Skip auto-init in demo mode to avoid waiting for timeout
    autoInit: !isDemo,
    retryAttempts: isDemo ? 0 : 3,
  });

  const [initialData, setInitialData] = useState<GridData | null>(null);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [dataLoaded, setDataLoaded] = useState(false);

  // Load existing data from the custom field or localStorage (demo mode)
  useEffect(() => {
    async function loadData() {
      if (dataLoaded) return;

      // Demo mode: load from localStorage
      if (isDemo) {
        try {
          const stored = localStorage.getItem(DEMO_STORAGE_KEY);
          if (stored) {
            // Demo mode uses plain JSON for simplicity
            const parsed = JSON.parse(stored) as GridData;
            if (parsed.columns && Array.isArray(parsed.columns)) {
              setInitialData(parsed);
            }
          }
        } catch (e) {
          console.warn("Failed to load demo data:", e);
        }
        setDataLoaded(true);
        return;
      }

      // Production mode: load from Sitecore
      if (!client) return;

      try {
        const value = await client.getValue();

        if (value && typeof value === "string" && value.trim()) {
          // Use the parser that handles both preview format and legacy JSON
          const parsed = parseStoredValue(value);
          if (parsed && parsed.columns && Array.isArray(parsed.columns)) {
            setInitialData(parsed);
          }
        }
      } catch (loadError) {
        console.error("Failed to load field value:", loadError);
      } finally {
        setDataLoaded(true);
      }
    }

    loadData();
  }, [client, dataLoaded, isDemo]);

  // Save handler
  const handleSave = useCallback(async (data: GridData) => {
    setSaveStatus("saving");

    // Demo mode: save to localStorage (plain JSON for dev tools visibility)
    if (isDemo) {
      try {
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus("idle"), 2000);
      } catch (e) {
        console.error("Failed to save demo data:", e);
        setSaveStatus("error");
        setTimeout(() => setSaveStatus("idle"), 3000);
      }
      return;
    }

    // Production mode: save to Sitecore with preview
    if (!client) return;

    try {
      // Serialize with human-readable preview prepended
      const valueWithPreview = serializeWithPreview(data);
      await client.setValue(valueWithPreview, true);
      setSaveStatus("saved");

      // Close the app after a brief delay to show success state
      setTimeout(() => {
        client.closeApp();
      }, 1000);
    } catch (error) {
      console.error("Failed to save:", error);
      setSaveStatus("error");

      // Reset error status after a delay
      setTimeout(() => {
        setSaveStatus("idle");
      }, 3000);
    }
  }, [client, isDemo]);

  // Loading state (only show in production mode)
  if (!isDemo && (isLoading || !dataLoaded)) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
          <p className="text-sm text-blackAlpha-500">Loading...</p>
        </div>
      </div>
    );
  }

  // Error state (only in production mode)
  if (!isDemo && error) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="flex flex-col items-center gap-4 text-center p-8">
          <div className="w-12 h-12 rounded-full bg-danger-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-danger-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-blackAlpha-900">Connection Error</h3>
          <p className="text-sm text-blackAlpha-500 max-w-sm">
            Failed to connect to the Sitecore Marketplace. Make sure this application is loaded within a Sitecore custom field context.
          </p>
          <p className="text-xs text-blackAlpha-400 font-mono bg-gray-100 px-3 py-2 rounded">
            {error.message}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Demo Mode Banner */}
      {isDemo && (
        <div className="bg-warning-100 border-b border-warning-300 px-4 py-2 flex items-center justify-center gap-2">
          <svg className="w-4 h-4 text-warning-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm text-warning-700 font-medium">
            Demo Mode — Data is saved to browser localStorage
          </span>
        </div>
      )}
      <GridRepeater
        initialData={initialData}
        onSave={handleSave}
        saveStatus={saveStatus}
      />
    </div>
  );
}

export default App;
