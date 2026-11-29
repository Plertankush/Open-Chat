import { describe, expect, it } from "vitest";
import { isSafeImage, isSafeLink } from "./safe-url";

describe("isSafeLink", () => {
  it("allows http, https and mailto", () => {
    for (const link of ["https://planwise.app", "http://example.com/a?b=1", "mailto:hi@example.com"]) {
      expect(isSafeLink(link), link).toBe(true);
    }
  });

  it("refuses scripts, data, files and relative text", () => {
    for (const link of ["javascript:alert(1)", "data:text/html,<b>x</b>", "file:///etc/passwd", "/relative", "planwise.app", ""]) {
      expect(isSafeLink(link), link).toBe(false);
    }
  });
});

describe("isSafeImage", () => {
  it("allows https, same-site paths and inline bitmaps", () => {
    for (const image of ["https://cdn.example.com/a.png", "/library/a.png", "data:image/png;base64,iVBORw0KGgo="]) {
      expect(isSafeImage(image), image).toBe(true);
    }
  });

  it("refuses http, protocol-relative, SVG data and scripts", () => {
    for (const image of ["http://example.com/a.png", "//evil.example/a.png", "data:image/svg+xml;base64,PHN2Zz4=", "javascript:alert(1)"]) {
      expect(isSafeImage(image), image).toBe(false);
    }
  });
});
