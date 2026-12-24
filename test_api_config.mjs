// Real assertion tests for src/services/apiConfig.ts (the pure resolver).
// Transpiled to ESM via esbuild, then exercised in plain Node — no Vite/Vercel
// runtime needed.
//
// Run from the frontend/ directory:
//   mkdir -p /tmp/vercel_test
//   npx esbuild src/services/apiConfig.ts --format=esm --outfile=/tmp/vercel_test/apiConfig.mjs
//   node ../scripts/test_api_config.mjs
import assert from "node:assert/strict";
import { resolveApiConfig } from "/tmp/vercel_test/apiConfig.mjs";

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed += 1;
  } catch (e) {
    console.log(`  FAIL  ${name}\n        ${e.message}`);
    failed += 1;
  }
}

console.log("\n[1] Local development fallback (no API URL configured)");
check("dev + no URL -> localhost:8000, configured, dev-default", () => {
  const r = resolveApiConfig({ PROD: false });
  assert.equal(r.baseUrl, "http://localhost:8000/api/v1");
  assert.equal(r.configured, true);
  assert.equal(r.source, "dev-default");
});
check("undefined env -> dev default (safe in dev)", () => {
  const r = resolveApiConfig(undefined);
  assert.equal(r.configured, true);
  assert.equal(r.source, "dev-default");
});

console.log("\n[2] Production with VITE_API_BASE_URL supplied");
check("prod + URL -> URL used, configured, env", () => {
  const r = resolveApiConfig({ VITE_API_BASE_URL: "https://api.elgoodie.com/api/v1", PROD: true });
  assert.equal(r.baseUrl, "https://api.elgoodie.com/api/v1");
  assert.equal(r.configured, true);
  assert.equal(r.source, "env");
});
check("trailing slashes trimmed", () => {
  const r = resolveApiConfig({ VITE_API_BASE_URL: "https://api.elgoodie.com/api/v1///", PROD: true });
  assert.equal(r.baseUrl, "https://api.elgoodie.com/api/v1");
});
check("whitespace URL trimmed", () => {
  const r = resolveApiConfig({ VITE_API_BASE_URL: "  https://api.elgoodie.com/api/v1  ", PROD: true });
  assert.equal(r.baseUrl, "https://api.elgoodie.com/api/v1");
});

console.log("\n[3] Production missing URL -> NOT CONFIGURED (no localhost fallback)");
check("prod + no URL -> empty baseUrl, not configured, not-configured source", () => {
  const r = resolveApiConfig({ PROD: true });
  assert.equal(r.baseUrl, "");
  assert.equal(r.configured, false);
  assert.equal(r.source, "not-configured");
});
check("prod + whitespace-only URL -> not configured", () => {
  const r = resolveApiConfig({ VITE_API_BASE_URL: "    ", PROD: true });
  assert.equal(r.configured, false);
  assert.equal(r.source, "not-configured");
});
check("CRITICAL: production NEVER returns a localhost baseUrl", () => {
  for (const env of [
    { PROD: true },
    { VITE_API_BASE_URL: "", PROD: true },
    { VITE_API_BASE_URL: "   ", PROD: true },
    { VITE_API_BASE_URL: undefined, PROD: true },
  ]) {
    const r = resolveApiConfig(env);
    assert.equal(r.configured, false, `expected not-configured for ${JSON.stringify(env)}`);
    assert.ok(!r.baseUrl.includes("localhost"), `localhost leaked in prod: ${r.baseUrl}`);
    assert.equal(r.baseUrl, "", `expected empty baseUrl in prod-missing, got ${r.baseUrl}`);
  }
});

console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
