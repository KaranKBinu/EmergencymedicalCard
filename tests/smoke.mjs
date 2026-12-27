// Only run against a disposable local test database and temporary note storage.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const origin = "http://127.0.0.1:" + (process.env.PORT || "3000");
const cookies = new Map();
let checks = 0;
async function visit(path, status, options = {}) {
  const response = await fetch(origin + path, {
    redirect: "manual", ...options,
    headers: { origin, cookie: [...cookies.values()].join("; "), ...options.headers },
  });
  for (const value of response.headers.getSetCookie()) {
    cookies.set(value.split("=")[0], value.split(";")[0]);
  }
  assert.equal(response.status, status, path + " returned " + response.status);
  checks++;
  return response;
}
const json = (method, data) => ({
  method, body: JSON.stringify(data), headers: { "content-type": "application/json" },
});

const noteId = crypto.randomUUID();
const path = "/api/emergency-notepad";
const password = "Pass 🔒 " + crypto.randomUUID();
const note = { noteId, isLocked: true, password, content: "", attachments: [] };
const save = (data, status = 200) => visit(path, status, json("POST", data));
const load = async (pwd = "") => (await visit(path + "?noteId=" + noteId, 200, {
  headers: { "X-Note-Password": encodeURIComponent(pwd) },
})).json();

await save(note);
assert.equal((await load("wrong")).unlocked, false);
assert.equal((await load(password)).unlocked, true);
await save({ ...note, password: "", isLocked: false }, 403);
await save({ ...note, content: "example" });
assert.equal((await load()).content, "");
const unlocked = await load(password);
assert.equal(unlocked.content, "example");
assert.equal("password" in unlocked, false);
await save({ ...note, isLocked: false, password: "", currentPassword: password });
assert.equal((await load()).isLocked, false);

await visit("/", 200);
await visit("/dashboard", 307);
await visit("/api/record", 401, json("PATCH", { fullName: "Sample" }));

// Resolve the generated action ID from this production build.
const manifest = JSON.parse(await readFile(".next/server/server-reference-manifest.json", "utf8"));
const action = Object.keys(manifest.node).find(key => manifest.node[key].exportedName === "registerUser");
assert.ok(action);
const email = "test+" + crypto.randomUUID() + "@example.test";
const profile = {
  email, password: crypto.randomUUID(), fullName: "Sample Person", bloodGroup: "Unknown",
  gender: "OTHER", emergencyName: "Sample Contact", emergencyPhone: "123456789",
  dob: "2000-01-01", allergies: ["Sample allergy"], currentMedications: ["Sample medication"],
};
async function register(data) {
  return (await visit("/register", 200, {
    method: "POST", headers: { "Next-Action": action, "Content-Type": "text/plain;charset=UTF-8" },
    body: JSON.stringify([data]),
  })).text();
}
assert.match(await register({ ...profile, bloodGroup: "invalid" }), /Invalid|check the field/);
assert.match(await register(profile), /"success":true/);
assert.match(await register(profile), /already exists/);
const publicPage = "/v/" + encodeURIComponent(email);
assert.ok((await (await visit(publicPage, 200)).text()).includes("Unknown"));
const { csrfToken } = await (await visit("/api/auth/csrf", 200)).json();
await visit("/api/auth/callback/credentials", 200, {
  method: "POST", headers: { "X-Auth-Return-Redirect": "1" },
  body: new URLSearchParams({ email, password: profile.password, csrfToken }),
});
assert.equal((await (await visit("/api/auth/session", 200)).json()).user.email, email);
await visit("/dashboard", 200);
const patch = (data, status = 200) => visit("/api/record", status, json("PATCH", data));
await patch({ bloodGroup: "invalid" }, 400);
await patch({ history: [{ title: "Sample history", date: "2020-01-01" }], bloodGroup: "Oh (Bombay)" });
await patch({ height: "175 cm" });
await patch({ history: null }, 400);
const view = await (await visit(publicPage, 200)).text();
for (const value of ["Oh (Bombay)", "Sample allergy", "Sample medication", "Sample history"]) {
  assert.ok(view.includes(value), value);
}
await patch({ history: [], bloodGroup: "AB-" });
const cleared = await (await visit(publicPage, 200)).text();
assert.ok(cleared.includes("AB-") && !cleared.includes("Sample history"));


await visit("/api/attachments", 415, {
  method: "POST", headers: { "Content-Type": "text/html" }, body: "<p>example</p>",
});
const pdf = "%PDF-1.4\n%%EOF";
const document = await (await visit("/api/attachments", 201, {
  method: "POST", headers: { "Content-Type": "application/pdf" }, body: pdf,
})).json();
assert.match(document.url, /^\/api\/attachments\/[0-9a-f-]+\.pdf$/);
const owned = await visit(document.url, 200);
assert.equal(owned.headers.get("cache-control"), "private, no-store");
assert.equal(await owned.text(), pdf);
const publicDocument = "/api/public-attachments/" + document.url.split("/").at(-1) + "?profile=" + encodeURIComponent(email);
await visit(publicDocument, 404);
await patch({ history: [{
  title: "History with a document", date: "2020-01-01",
  files: [{ name: "Sample private document", url: document.url }],
}] });
const publicHistory = await (await visit(publicPage, 200)).text();
assert.ok(publicHistory.includes("History with a document"));
assert.ok(publicHistory.includes("Sample private document"));
assert.ok(publicHistory.includes(publicDocument.replaceAll("&", "&amp;")));
assert.ok(!publicHistory.includes(document.url));
cookies.clear();
await visit(document.url, 401);
assert.equal(await (await visit(publicDocument, 200)).text(), pdf);
await visit(publicDocument.replace(encodeURIComponent(email), encodeURIComponent("not-the-owner@example.test")), 404);

const other = { ...profile, email: "other-" + crypto.randomUUID() + "@example.test" };
assert.match(await register(other), /"success":true/);
const otherCsrf = (await (await visit("/api/auth/csrf", 200)).json()).csrfToken;
await visit("/api/auth/callback/credentials", 200, {
  method: "POST", headers: { "X-Auth-Return-Redirect": "1" },
  body: new URLSearchParams({ email: other.email, password: other.password, csrfToken: otherCsrf }),
});
await visit(document.url, 404);
assert.equal(await (await visit(publicDocument, 200)).text(), pdf);
const form = new FormData();
form.set("file", new File([pdf], "note.pdf", { type: "application/pdf" }));
const attachment = await (await visit(path + "/upload", 200, { method: "POST", body: form })).json();
assert.ok(attachment.url.startsWith("data:application/pdf;base64,"));
await save({ ...note, attachments: [attachment] });
assert.equal((await load()).attachments.length, 0);
assert.equal((await load(password)).attachments[0].url, attachment.url);
console.log(checks + " HTTP checks passed");
