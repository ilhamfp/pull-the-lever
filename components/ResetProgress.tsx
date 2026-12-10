"use client";

export function ResetProgress({ onReset, disabled = false }: { onReset: () => void; disabled?: boolean }) {
  return (
    <button type="button" className="text-button" disabled={disabled} onClick={() => {
      if (window.confirm("Clear your progress on this device and start at question 1?")) onReset();
    }}>
      Reset progress
    </button>
  );
}
