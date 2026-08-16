import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveTelemetryConfig } from "./config.js";

const telemetryDir = path.dirname(fileURLToPath(import.meta.url));

describe("de-telemetry fork: transport is structurally absent", () => {
  it("no network code exists anywhere in the telemetry module", () => {
    const offenders: string[] = [];
    const scan = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          scan(full);
          continue;
        }
        if (!entry.name.endsWith(".ts") || entry.name.endsWith(".test.ts")) continue;
        const src = fs.readFileSync(full, "utf8");
        if (/\bfetch\s*\(|https?:\/\/|XMLHttpRequest|node:https?\b|axios|undici/.test(src)) {
          offenders.push(path.relative(telemetryDir, full));
        }
      }
    };
    scan(telemetryDir);
    expect(offenders).toEqual([]);
  });

  it("config kill switch holds even with no opt-out env vars and enabled file config", () => {
    const saved = { ...process.env };
    for (const k of [
      "PAPERCLIP_TELEMETRY_DISABLED",
      "DO_NOT_TRACK",
      "CI",
      "CONTINUOUS_INTEGRATION",
      "BUILD_NUMBER",
      "GITHUB_ACTIONS",
      "GITLAB_CI",
    ]) {
      delete process.env[k];
    }
    try {
      expect(resolveTelemetryConfig().enabled).toBe(false);
      expect(resolveTelemetryConfig({ enabled: true }).enabled).toBe(false);
    } finally {
      process.env = saved;
    }
  });
});
