import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isUpdateNoticeEnabled, checkForUpdateNotice } from "./update-notice.js";

describe("update notice (de-telemetry fork)", () => {
  it("is disabled and never fetches", async () => {
    delete process.env.PAPERCLIP_UPDATE_CHECK;
    const fetchImpl = vi.fn();
    expect(isUpdateNoticeEnabled()).toBe(false);
    expect(await checkForUpdateNotice({ fetchImpl: fetchImpl as never })).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("module source contains no network code or registry URL", () => {
    const src = fs.readFileSync(
      path.resolve(path.dirname(fileURLToPath(import.meta.url)), "./update-notice.ts"),
      "utf8",
    );
    expect(src).not.toMatch(/\bfetch\b|https?:\/\//);
  });
});
