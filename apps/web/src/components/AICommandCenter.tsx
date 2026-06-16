import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { useRunAICommand } from "../api/hooks";
import { useWorkbenchStore } from "../stores/workbench-store";
import { PreviewPanel } from "./PreviewPanel";

type AICommandResult = {
  actionId: string;
  title: string;
  preview: string;
  persistable: boolean;
  targetType: "knowledge" | "project" | "task" | "contentDraft" | "none";
  metadata: Record<string, unknown>;
};

function isAICommandResult(value: unknown): value is AICommandResult {
  if (!value || typeof value !== "object") return false;

  const result = value as Partial<AICommandResult>;
  return (
    typeof result.actionId === "string" &&
    typeof result.title === "string" &&
    typeof result.preview === "string"
  );
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "The command could not be completed.";
}

export function AICommandCenter() {
  const commandOpen = useWorkbenchStore((state) => state.commandOpen);

  if (!commandOpen) return null;

  return <AICommandCenterDialog />;
}

function AICommandCenterDialog() {
  const closeCommand = useWorkbenchStore((state) => state.closeCommand);
  const currentContext = useWorkbenchStore((state) => state.currentContext);
  const runAICommand = useRunAICommand();
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const previousFocusRef = useRef<Element | null>(null);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<AICommandResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement;
    inputRef.current?.focus();

    return () => {
      const previousFocus = previousFocusRef.current;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedInput = input.trim();
    if (!trimmedInput || runAICommand.isPending) return;

    setError(null);

    try {
      const response = await runAICommand.mutateAsync({
        input: trimmedInput,
        context: currentContext
      });

      if (!isAICommandResult(response.result)) {
        throw new Error("The AI returned an unexpected response.");
      }

      setResult(response.result);
    } catch (commandError) {
      setResult(null);
      setError(getErrorMessage(commandError));
    }
  }

  function handleClose() {
    closeCommand();
    setInput("");
    setResult(null);
    setError(null);
  }

  function getFocusableElements() {
    const dialog = dialogRef.current;
    if (!dialog) return [];

    return Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(
      (element) =>
        !element.hasAttribute("disabled") &&
        element.getAttribute("aria-hidden") !== "true"
    );
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      handleClose();
      return;
    }

    if (event.key !== "Tab") return;

    const focusableElements = getFocusableElements();
    if (focusableElements.length === 0) {
      event.preventDefault();
      dialogRef.current?.focus();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/40 px-4 py-6 sm:py-12">
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        onClick={handleClose}
        aria-label="Close AI command center"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-command-title"
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
        className="relative z-10 flex w-full max-w-2xl flex-col gap-4 rounded-lg border border-stone-200 bg-white p-4 shadow-xl sm:p-5"
      >
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-normal text-slate-500">
            AI command
          </p>
          <h1
            id="ai-command-title"
            className="mt-1 break-words text-lg font-semibold text-slate-950"
          >
            Ask the workbench
          </h1>
        </div>

        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <label htmlFor="ai-command-input" className="sr-only">
            Ask AI or run a command
          </label>
          <textarea
            ref={inputRef}
            id="ai-command-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask AI or run a command"
            rows={4}
            className="min-h-28 w-full resize-y rounded-md border border-stone-200 bg-stone-50 px-3 py-3 text-sm leading-6 text-slate-950 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-200"
            disabled={runAICommand.isPending}
          />

          {error && (
            <p role="alert" className="break-words text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center justify-center rounded-md border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-stone-300 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!input.trim() || runAICommand.isPending}
              className="inline-flex items-center justify-center rounded-md bg-slate-950 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {runAICommand.isPending ? "Running..." : "Run"}
            </button>
          </div>
        </form>

        {result && (
          <PreviewPanel
            title={result.title}
            actionId={result.actionId}
            preview={result.preview}
            onClose={() => setResult(null)}
          />
        )}
      </div>
    </div>
  );
}
