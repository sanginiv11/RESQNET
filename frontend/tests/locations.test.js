import test from "node:test";
import assert from "node:assert/strict";
import {
  samples,
  searchPlace,
  valid,
  start,
} from "../src/services/locations.js";

test("manual pin entry accepts zero and rejects invalid coordinates", async () => {
  const p = await searchPlace("0, 0");
  assert.ok(valid(p));
  await assert.rejects(searchPlace("91, 0"));
  await assert.rejects(searchPlace("0, 200"));
  await assert.rejects(searchPlace("1,"));
});
test("simulated markers are labelled and in bounds", () => {
  const markers = samples(start);
  assert.equal(markers.length, 10);
  assert.ok(markers.every((s) => s.sample && valid(s)));
});
test("search uses explicit requests and returns an address", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.ok(url.includes("Pune%20Station"));
    return Response.json([
      { lat: "18.52", lon: "73.86", display_name: "Pune Station" },
    ]);
  });
  assert.equal((await searchPlace("Pune Station")).label, "Pune Station");
});
