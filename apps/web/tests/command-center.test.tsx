import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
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
  vi.unstubAllGlobals();
});

describe("AICommandCenter", () => {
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

    useWorkbenchStore.getState().openCommand();

    renderWithQuery(<AICommandCenter />);

    await userEvent.type(
      screen.getByPlaceholderText("Ask AI or run a command"),
      "Summarize my knowledge"
    );
    await userEvent.click(screen.getByRole("button", { name: "Run" }));

    expect(await screen.findByText("Knowledge summary")).toBeInTheDocument();
    expect(screen.getByText("Mock result")).toBeInTheDocument();
  });
});
