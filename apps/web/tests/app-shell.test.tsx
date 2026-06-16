import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AppShell } from "../src/shell/AppShell";

describe("AppShell", () => {
  it("renders navigation and command hint", () => {
    render(
      <MemoryRouter>
        <AppShell />
      </MemoryRouter>
    );

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Knowledge")).toBeInTheDocument();
    expect(screen.getByText(/Cmd\/Ctrl \+ K/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Open command palette" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Open navigation menu" })
    ).toBeInTheDocument();
  });
});
