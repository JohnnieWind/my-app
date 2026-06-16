import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { DashboardPage } from "../src/modules/dashboard/DashboardPage";
import { AppsPage } from "../src/modules/apps/AppsPage";

function renderWithQuery(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("module pages", () => {
  it("renders the dashboard positioning", () => {
    renderWithQuery(<DashboardPage />);

    expect(screen.getByText("AI Workbench")).toBeInTheDocument();
    expect(
      screen.getByText("Knowledge to projects to content")
    ).toBeInTheDocument();
  });

  it("renders app modules and AI action ids", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input) === "/api/apps") {
          return Response.json({
            modules: [
              {
                id: "knowledge",
                name: "Knowledge",
                aiActions: [{ id: "knowledge.summarize" }]
              }
            ]
          });
        }

        return Response.json({}, { status: 404 });
      })
    );

    renderWithQuery(
      <Routes>
        <Route path="/" element={<AppsPage />} />
      </Routes>
    );

    expect(await screen.findByText("Knowledge")).toBeInTheDocument();
    expect(screen.getByText("knowledge.summarize")).toBeInTheDocument();
  });

  it("shows API failures instead of an empty app state", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ error: "API unavailable" }, { status: 500 })
      )
    );

    renderWithQuery(
      <Routes>
        <Route path="/" element={<AppsPage />} />
      </Routes>
    );

    expect(await screen.findByText("Unable to load apps")).toBeInTheDocument();
    expect(screen.queryByText("No apps available")).not.toBeInTheDocument();
  });
});
