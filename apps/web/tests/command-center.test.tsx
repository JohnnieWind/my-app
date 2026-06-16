import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AICommandCenter } from "../src/components/AICommandCenter";
import { useWorkbenchStore } from "../src/stores/workbench-store";

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

afterEach(() => {
  useWorkbenchStore.setState({
    commandOpen: false,
    currentContext: undefined
  });
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("AICommandCenter", () => {
  it("focuses the command input on open, closes on Escape, and restores prior focus", async () => {
    const user = userEvent.setup();
    const opener = document.createElement("button");
    opener.textContent = "Open command";
    document.body.appendChild(opener);
    opener.focus();

    act(() => {
      useWorkbenchStore.getState().openCommand();
    });

    renderWithQuery(<AICommandCenter />);

    const input = screen.getByPlaceholderText("Ask AI or run a command");
    expect(input).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();

    if (opener.isConnected) opener.remove();
  });

  it("keeps Tab focus inside the command dialog while open", async () => {
    const user = userEvent.setup();

    act(() => {
      useWorkbenchStore.getState().openCommand();
    });

    renderWithQuery(<AICommandCenter />);

    expect(screen.getByPlaceholderText("Ask AI or run a command")).toHaveFocus();

    await user.tab({ shift: true });

    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();

    await user.tab();

    expect(screen.getByPlaceholderText("Ask AI or run a command")).toHaveFocus();
  });

  it("runs an AI command and renders the preview result", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          result: {
            actionId: "knowledge.summarize",
            title: "Knowledge summary",
            preview: "Mock result",
            persistable: true,
            targetType: "knowledge",
            metadata: {}
          }
        })
      )
    );

    act(() => {
      useWorkbenchStore.getState().openCommand();
    });

    renderWithQuery(<AICommandCenter />);

    await userEvent.type(
      screen.getByPlaceholderText("Ask AI or run a command"),
      "Summarize my knowledge"
    );
    await userEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByText("Knowledge summary")).toBeInTheDocument();
    expect(screen.getByText("Mock result")).toBeInTheDocument();
  });

  it("renders unavailable save state and copy failure feedback in previews", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          result: {
            actionId: "knowledge.summarize",
            title: "Knowledge summary",
            preview: "Mock result",
            persistable: true,
            targetType: "knowledge",
            metadata: {}
          }
        })
      )
    );
    vi.spyOn(navigator, "clipboard", "get").mockReturnValue({
      writeText: vi.fn(async () => {
        throw new Error("Clipboard denied");
      })
    } as unknown as Clipboard);

    act(() => {
      useWorkbenchStore.getState().openCommand();
    });

    renderWithQuery(<AICommandCenter />);

    await user.type(
      screen.getByPlaceholderText("Ask AI or run a command"),
      "Summarize my knowledge"
    );
    await user.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByText("Knowledge summary")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Save result unavailable" })
    ).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Copy" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Could not copy result."
    );
  });

  it("renders API errors without showing a preview", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ error: "Command failed" }, { status: 500 })
      )
    );

    act(() => {
      useWorkbenchStore.getState().openCommand();
    });

    renderWithQuery(<AICommandCenter />);

    await user.type(
      screen.getByPlaceholderText("Ask AI or run a command"),
      "Summarize my knowledge"
    );
    await user.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "POST /ai/command failed with 500"
    );
    expect(screen.queryByText("Knowledge summary")).not.toBeInTheDocument();
  });
});
