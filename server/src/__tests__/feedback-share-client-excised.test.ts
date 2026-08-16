import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createFeedbackTraceShareClientFromConfig } from "../services/feedback-share-client.js";

describe("feedback share client (de-telemetry fork)", () => {
  it("rejects without fetching, even with a configured backend URL", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const client = createFeedbackTraceShareClientFromConfig({
      feedbackExportBackendUrl: "https://example.invalid",
      feedbackExportBackendToken: "tok",
    });
    await expect(
      client.uploadTraceBundle({ companyId: "c1", traceId: "t1" } as never),
    ).rejects.toThrow(/removed in this fork/);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("module source contains no network code or vendor URL", () => {
    const src = fs.readFileSync(
      path.resolve(
        path.dirname(fileURLToPath(import.meta.url)),
        "../services/feedback-share-client.ts",
      ),
      "utf8",
    );
    expect(src).not.toMatch(/\bfetch\s*\(|https?:\/\//);
  });
});
