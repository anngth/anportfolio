import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";
import { siteContent } from "./content";

describe("App", () => {
  it("renders profile identity and email", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: siteContent.profile.name }),
    ).toBeInTheDocument();
    expect(screen.getByText(siteContent.profile.email)).toHaveAttribute(
      "href",
      `mailto:${siteContent.profile.email}`,
    );
  });

  it("renders all interactive showcase cards with internal links", () => {
    render(<App />);

    for (const showcase of siteContent.showcases) {
      const card = screen.getByRole("link", {
        name: new RegExp(showcase.name, "i"),
      });
      expect(card).toHaveAttribute("href", showcase.path);
    }
  });

  it("opens external social links safely in a new tab and hides dead resume link", () => {
    render(<App />);

    const githubLink = screen.getByRole("link", { name: "GitHub" });
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener noreferrer");

    const linkedinLink = screen.getByRole("link", { name: "LinkedIn" });
    expect(linkedinLink).toHaveAttribute("target", "_blank");
    expect(linkedinLink).toHaveAttribute("rel", "noopener noreferrer");

    if (siteContent.profile.resume === "#") {
      expect(
        screen.queryByRole("link", { name: "Resume" }),
      ).not.toBeInTheDocument();
    }
  });
});
