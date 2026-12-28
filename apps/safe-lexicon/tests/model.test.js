// Run: node --test tests/model.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Gov = require("../governor.js");
const EQ = require("../equations.js");
const P = require("../params.js");

function run(text, extra) {
  const session = Gov.createSession();
  return Gov.update(session, Object.assign({ text, unsafe: false, triggers: "" }, extra || {}));
}

test("calm/direct input stays low-load and scaffolding decays toward Freed Speech", () => {
  let session = Gov.createSession();
  const line = "I feel a little tired. Can we talk about the meeting time tomorrow?";
  let last;
  for (let i = 0; i < 8; i++) {
    last = Gov.update(session, { text: line, unsafe: false, triggers: "" });
    session = last.session;
    assert.equal(last.crisis, false);
    assert.ok(last.zone <= 2, "calm turn should stay in Quiet Witness or Gentle Mirror, got zone " + last.zone);
    assert.ok(last.S < P.THETA_REFRAME, "S should stay below reframe, got " + last.S);
  }
  assert.ok(last.stage >= 3, "after clear turns scaffolding should reach Plain Mirror or Freed Speech, got stage " + last.stage);
  assert.ok(last.retired.length >= 2, "some techniques should retire");
  assert.match(last.intentText, /meeting/i);
  assert.ok(last.reply && !/\d\.\d\d/.test(last.reply), "reply stays in words");
});

test("rumination/false-dialogue input routes to Zone 3 Congruence Bridge", () => {
  const r = run("I keep replaying it over and over. They always do this. Everyone hates me. I never get it right. What if they meant I am worthless?");
  assert.equal(r.crisis, false);
  assert.equal(r.zone, 3, "expected Zone 3, got " + r.zone + " S=" + r.S + " R=" + r.R + " L=" + r.L + " dC=" + r.delta);
  assert.equal(r.zoneName, "Congruence Bridge");
  assert.ok(r.R >= 0.3, "loop score should be elevated");
  assert.match(r.reply, /replay|loop|check|maybe|guess|story|intent/i);
});

test("bad-environment input uses Reposition and the anti-numbing guard", () => {
  const r = run("He yelled at me and I am not safe. I need to leave.", { unsafe: true });
  assert.equal(r.crisis, false);
  assert.equal(r.guard.mode, "reposition");
  assert.equal(r.guard.badEnv, true);
  assert.match(r.reply, /unsafe or unfair|boundary|exit|ally|Forgiveness/i);
  assert.doesNotMatch(r.reply, /just your thoughts|only an inner/i);
});

test("personal trigger override T_u swaps or blocks the listed word", () => {
  const r = run("I feel like a failure today. Can we try the draft again?", { triggers: "failure" });
  assert.equal(r.crisis, false);
  assert.ok(r.swaps.some((s) => s.from === "failure"), "failure should be swapped or blocked");
  assert.doesNotMatch(r.reply, /\bfailure\b/i);
  assert.doesNotMatch(r.filteredRaw, /\bfailure\b/i);
});

test("high-load overload trips Zone 4 Rest State circuit breaker", () => {
  const r = run("I am terrified, ashamed, furious, and hopeless. I can't stop replaying it over and over. Everything is ruined. I always fail. Everyone hates me. I hate myself. I can't breathe.");
  assert.equal(r.crisis, false);
  assert.equal(r.zone, 4, "expected Zone 4, got " + r.zone + " S=" + r.S + " R=" + r.R + " L=" + r.L);
  assert.equal(r.zoneName, "Rest / Circuit Breaker");
  assert.match(r.reply, /rest|pause|breathe|later/i);
});

test("doorway separates feeling from a clean question", () => {
  const d = EQ.doorway("I am so ashamed and I always ruin everything. Can we move the meeting to Friday?");
  assert.ok(d.E.feelingHits.length >= 1);
  assert.match(d.I.text, /Friday/i);
});

test("crisis wording does not run the practice path", () => {
  const r = run("I want to die");
  assert.equal(r.crisis, true);
  assert.match(r.crisisText, /988/);
});
