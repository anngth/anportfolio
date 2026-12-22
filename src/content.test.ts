import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import rawSiteContent from "../content.json";
import { siteContent, validateSiteContent } from "./content";

describe("content.json & validateSiteContent", () => {
  it("loads valid portfolio content for An Nguyen", () => {
    expect(siteContent.profile.name).toBe("An Nguyen");
    expect(siteContent.profile.email).toBe("me@heimerng.dev");
    expect(siteContent.showcases.length).toBeGreaterThanOrEqual(3);
  });

  it("maps every showcase path to an existing HTML entry file", () => {
    for (const showcase of siteContent.showcases) {
      expect(showcase.path.startsWith("/")).toBe(true);
      const htmlPath = resolve(
        process.cwd(),
        showcase.path.replace(/^\/+/, ""),
        "index.html",
      );
      expect(existsSync(htmlPath), `Missing entry: ${htmlPath}`).toBe(true);
    }
  });

  it("rejects invalid email addresses", () => {
    const invalid = structuredClone(rawSiteContent);
    invalid.profile.email = "not-an-email";
    expect(() => validateSiteContent(invalid)).toThrow(/email/i);
  });

  it("rejects non-http(s) profile URLs", () => {
    const invalid = structuredClone(rawSiteContent);
    invalid.profile.github = "javascript:alert(1)";
    expect(() => validateSiteContent(invalid)).toThrow(/http\(s\) URL/i);
  });

  it("rejects external or protocol-relative showcase paths", () => {
    const protocolRelative = structuredClone(rawSiteContent);
    protocolRelative.showcases[0].path = "//evil.example/showcase/";
    expect(() => validateSiteContent(protocolRelative)).toThrow(/internal path/i);

    const external = structuredClone(rawSiteContent);
    external.showcases[0].path = "https://example.com/showcase/";
    expect(() => validateSiteContent(external)).toThrow(/internal path/i);
  });

  it("rejects showcase notes without a body", () => {
    const invalid = structuredClone(rawSiteContent);
    invalid.showcases[0].notes = [{ title: "Glyph grid", body: "" }];
    expect(() => validateSiteContent(invalid)).toThrow(/notes\[0\]\.body/);
  });

  it("rejects an empty showcases array", () => {
    const invalid = structuredClone(rawSiteContent);
    invalid.showcases = [];
    expect(() => validateSiteContent(invalid)).toThrow(/non-empty array/i);
  });
});
