import test from "node:test";
import assert from "node:assert/strict";

test("preview dispatch stays in memory and never contacts production", async () => {
  globalThis.location = {
    hostname: "deploy-preview-3--resqnetapp.netlify.app",
  };
  const { apiFetch, preview } = await import("../src/services/api.js");
  assert.equal(preview, true);
  const body = JSON.stringify({
    description: "injured child trapped",
    lat: 18,
    lng: 73,
  });
  const response = await apiFetch("/request-help", { body });
  assert.equal(response.status, 201);
  const [report] = await (await apiFetch("/requests")).json();
  const [unit] = await (await apiFetch("/responders")).json();
  assert.equal(report.priority, "CRITICAL");
  assert.equal(unit.request_id, report.id);
});
