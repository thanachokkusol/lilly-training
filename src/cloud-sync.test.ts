// @vitest-environment jsdom
import "./test-fresh-idb";
import { it, expect, vi } from "vitest";
import { putEntry, storePhoto, photoBlob, getEntry } from "./db";
import type { Entry } from "./types";

// Fixture rows only: this file never reaches a real Supabase project.
const remote = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[] }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => {
    const page = () => {
      const query = {
        select: () => query, or: () => query, order: () => query, limit: () => query, gt: () => query,
        then: (resolve: (value: unknown) => void) => resolve({ data: remote.rows, error: null }),
      };
      return query;
    };
    return {
      auth: { getUser: async () => ({ data: { user: { id: "u1" } }, error: null }) },
      rpc: async () => ({ data: true, error: null }),
      from: page,
      storage: { from: () => ({ download: async () => ({ data: new Blob(["remote"]) }) }) },
    };
  },
}));
vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");

const photo = (id: string, data: Record<string, unknown>): Entry => ({
  id, kind: "photo", data: { label: "รูปทดสอบ", mime: "image/jpeg", ...data },
  version: 2, updatedAt: "2026-12-01T00:00:00Z", dirty: false,
});

it("frees a photo deleted on another device only when the server still keeps its file", async () => {
  const { sync } = await import("./cloud");
  const uploaded = photo("synced", { _photoPath: "u1/synced/abc.jpg" });
  const neverUploaded = photo("local-only", {});
  for (const entry of [uploaded, neverUploaded]) {
    await putEntry(entry);
    await storePhoto(entry.id, new Blob(["local"]));
  }
  remote.rows = [uploaded, neverUploaded].map((entry) => ({
    id: entry.id, kind: "photo", payload: entry.data, version: 3, deleted: true,
    updated_at: "2026-12-02T00:00:00Z", user_id: "u1",
  }));
  const result = await sync();
  expect(result.pulled).toBe(2);
  expect(await getEntry("synced")).toMatchObject({ deleted: true, version: 3, dirty: false });
  expect(await photoBlob("synced")).toBeUndefined();
  // Without a server copy the picture stays here, so restoring it from the trash cannot lose it.
  expect(await getEntry("local-only")).toMatchObject({ deleted: true, version: 3 });
  expect(await photoBlob("local-only")).toBeDefined();
});
