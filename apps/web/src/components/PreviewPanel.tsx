import { useState } from "react";

type PreviewPanelProps = {
  title: string;
  actionId: string;
  preview: string;
  onClose: () => void;
};

export function PreviewPanel({
  title,
  actionId,
  preview,
  onClose
}: PreviewPanelProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  async function handleCopy() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }

      await navigator.clipboard.writeText(preview);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <section className="rounded-lg border border-stone-200 bg-stone-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="break-words text-base font-semibold text-slate-950">
            {title}
          </h2>
          <p className="mt-1 break-all text-xs font-medium text-slate-500">
            {actionId}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            disabled
            aria-label="Save result unavailable"
            className="inline-flex cursor-not-allowed items-center justify-center rounded-md border border-stone-200 bg-stone-100 px-3 py-2 text-sm font-medium text-slate-400"
          >
            Save unavailable
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center rounded-md border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-stone-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center rounded-md border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-stone-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
          >
            Close
          </button>
        </div>
      </div>

      <div className="mt-4 whitespace-pre-wrap break-words rounded-md border border-stone-200 bg-white p-4 text-sm leading-6 text-slate-700">
        {preview}
      </div>

      {copyStatus !== "idle" && (
        <p
          role="status"
          className={`mt-3 text-sm ${
            copyStatus === "copied" ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {copyStatus === "copied"
            ? "Copied result."
            : "Could not copy result."}
        </p>
      )}
    </section>
  );
}
