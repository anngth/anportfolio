import rawSiteContent from "../content.json";

export type ShowcaseNote = {
  title: string;
  body: string;
};

export type Showcase = {
  name: string;
  category: string;
  preview?: string;
  description: string;
  focus: string;
  stack: string;
  path: string;
  notes?: ShowcaseNote[];
};

export type SiteContent = {
  profile: {
    name: string;
    role: string;
    location: string;
    positioning: string;
    summary: string;
    email: string;
    github: string;
    linkedin: string;
    resume: string;
  };
  showcases: Showcase[];
  contact: {
    eyebrow: string;
    availability: string;
  };
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireString(
  source: Record<string, unknown>,
  key: string,
  path: string,
): string {
  const value = source[key];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(
      `Invalid content: ${path}.${key} must be a non-empty string.`,
    );
  }

  return value;
}

function requireEmail(
  source: Record<string, unknown>,
  key: string,
  path: string,
): string {
  const value = requireString(source, key, path);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(value)) {
    throw new Error(
      `Invalid content: ${path}.${key} must be a valid email address.`,
    );
  }

  return value;
}

function requireWebUrl(
  source: Record<string, unknown>,
  key: string,
  path: string,
  options: { allowHash?: boolean } = {},
): string {
  const value = requireString(source, key, path);

  if (options.allowHash && value === "#") {
    return value;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error();
    }
  } catch {
    throw new Error(
      `Invalid content: ${path}.${key} must be an http(s) URL${options.allowHash ? " or #." : "."}`,
    );
  }

  return value;
}

function requireInternalPath(
  source: Record<string, unknown>,
  key: string,
  path: string,
): string {
  const value = requireString(source, key, path);

  if (!value.startsWith("/") || value.startsWith("//")) {
    throw new Error(
      `Invalid content: ${path}.${key} must be an internal path starting with /.`,
    );
  }

  return value;
}

function requireRecord(
  source: Record<string, unknown>,
  key: string,
  path: string,
): Record<string, unknown> {
  const value = source[key];

  if (!isRecord(value)) {
    throw new Error(`Invalid content: ${path}.${key} must be an object.`);
  }

  return value;
}

function parseShowcase(value: unknown, index: number): Showcase {
  if (!isRecord(value)) {
    throw new Error(`Invalid content: showcases[${index}] must be an object.`);
  }

  const showcase: Showcase = {
    name: requireString(value, "name", `showcases[${index}]`),
    category: requireString(value, "category", `showcases[${index}]`),
    description: requireString(value, "description", `showcases[${index}]`),
    focus: requireString(value, "focus", `showcases[${index}]`),
    stack: requireString(value, "stack", `showcases[${index}]`),
    path: requireInternalPath(value, "path", `showcases[${index}]`),
  };

  if (value.preview !== undefined) {
    showcase.preview = requireString(value, "preview", `showcases[${index}]`);
  }

  if (value.notes !== undefined) {
    if (!Array.isArray(value.notes)) {
      throw new Error(
        `Invalid content: showcases[${index}].notes must be an array.`,
      );
    }

    showcase.notes = value.notes.map((note: unknown, noteIndex: number) => {
      const notePath = `showcases[${index}].notes[${noteIndex}]`;
      if (!isRecord(note)) {
        throw new Error(`Invalid content: ${notePath} must be an object.`);
      }
      return {
        title: requireString(note, "title", notePath),
        body: requireString(note, "body", notePath),
      };
    });
  }

  return showcase;
}

export function validateSiteContent(value: unknown): SiteContent {
  if (!isRecord(value)) {
    throw new Error("Invalid content: root must be an object.");
  }

  const profile = requireRecord(value, "profile", "root");
  const contact = requireRecord(value, "contact", "root");
  const showcases = value.showcases;

  if (!Array.isArray(showcases) || showcases.length === 0) {
    throw new Error(
      "Invalid content: root.showcases must be a non-empty array.",
    );
  }

  return {
    profile: {
      name: requireString(profile, "name", "profile"),
      role: requireString(profile, "role", "profile"),
      location: requireString(profile, "location", "profile"),
      positioning: requireString(profile, "positioning", "profile"),
      summary: requireString(profile, "summary", "profile"),
      email: requireEmail(profile, "email", "profile"),
      github: requireWebUrl(profile, "github", "profile"),
      linkedin: requireWebUrl(profile, "linkedin", "profile"),
      resume: requireWebUrl(profile, "resume", "profile", { allowHash: true }),
    },
    showcases: showcases.map(parseShowcase),
    contact: {
      eyebrow: requireString(contact, "eyebrow", "contact"),
      availability: requireString(contact, "availability", "contact"),
    },
  };
}

export const siteContent = validateSiteContent(rawSiteContent);
