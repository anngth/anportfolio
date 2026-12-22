import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ShowcaseBar } from "./ShowcaseBar";

describe("ShowcaseBar", () => {
  it("renders portfolio link, active showcase counter, and prev/next navigation", () => {
    render(<ShowcaseBar current="elastic-surface" tone="light" />);

    expect(screen.getByRole("link", { name: /portfolio/i })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("button", { name: /elastic surface/i })).toHaveTextContent(
      "2/3",
    );
    expect(
      screen.getByRole("link", { name: /previous showcase: algorithmic flow/i }),
    ).toHaveAttribute("href", "/showcase/algorithmic-flow/");
    expect(
      screen.getByRole("link", { name: /next showcase: magnetic grid/i }),
    ).toHaveAttribute("href", "/showcase/magnetic-grid/");
  });

  it("opens the showcase menu on click and closes it on Escape", () => {
    render(<ShowcaseBar current="elastic-surface" tone="light" />);

    const trigger = screen.getByRole("button", { name: /elastic surface/i });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(screen.getByRole("menu", { name: /all showcases/i })).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(3);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("labels the page as a demo and shows build notes on request", () => {
    render(<ShowcaseBar current="magnetic-grid" tone="dark" />);

    const demoButton = screen.getByRole("button", { name: /demo/i });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(demoButton);
    const panel = screen.getByRole("dialog", { name: /about magnetic grid/i });
    expect(panel).toHaveTextContent(/fictional/i);
    expect(panel).toHaveTextContent("Vector field");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
