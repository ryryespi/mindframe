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

test("typed doorway words navigate into the matching world after Update", () => {
  const r = run("I notice the replay and the looping habit.");
  assert.equal(r.crisis, false);
  assert.equal(r.world, "mirrorRoom");
  assert.match(r.trailText, /Mirror Room/);
  assert.match(r.atmosphere, /Mirror Room/);
  assert.ok(r.portals.some((p) => p.word === "forgive" || p.word === "breathe"));
  assert.ok(r.move.d_fwd !== r.move.d_back || r.move.from === r.move.to);
});

test("clicking a doorway word moves worlds without re-reading the text box", () => {
  const first = run("I am here with the facts today.");
  assert.equal(first.world, "clearGround");
  const next = Gov.clickDoor(first.session, first, "breathe");
  assert.equal(next.world, "stillHarbor");
  assert.match(next.trailText, /Clear Ground -> Still Harbor/);
  assert.match(next.moveLine, /breathe/);
  const garden = Gov.clickDoor(next.session, next, "forgive");
  // Still Harbor is under the rest lens only if the last reading hit the ceiling.
  // A calm reading can leave Still Harbor through a connected doorway.
  assert.ok(["bridgeGarden", "stillHarbor", "clearGround", "openRoad"].includes(garden.world));
});

test("Bad-Environment guard redirects a forgive jump onto Open Road", () => {
  const first = run("He yelled at me and I am not safe. I need to leave.", { unsafe: true });
  assert.equal(first.guard.mode, "reposition");
  assert.equal(first.world, "openRoad");
  const jumped = Gov.clickDoor(first.session, first, "forgive");
  assert.equal(jumped.world, "openRoad");
  assert.match(jumped.moveLine, /Open Road|unsafe or unfair/i);
  assert.doesNotMatch(jumped.atmosphere, /just forgive|stay anyway/i);
});

test("Reset sequence runs steps 1 to 2 to 3 when the person feels steadier", () => {
  let session = Gov.createSession();
  const last = Gov.update(session, { text: "I am here with the facts today.", unsafe: false, triggers: "" });
  session = last.session;
  let view = Gov.resetStart(session, last);
  assert.equal(view.step, 1);
  assert.match(view.body, /Exhale longer than you inhale once/);
  view = Gov.resetAfterStep1(view.session, last);
  assert.equal(view.askSteadier, true);
  view = Gov.resetSteadier(view.session, last, true);
  assert.equal(view.stopped, false);
  assert.equal(view.step, 2);
  assert.match(view.body, /do nothing about it for 5 seconds/);
  view = Gov.resetPauseDone(view.session, last);
  const fBefore = view.session.f;
  view = Gov.resetFinishStep2(view.session, last);
  assert.equal(view.step, 3);
  assert.ok(view.session.f < fBefore, "step 2 should cut striving friction f");
  const sigmaBefore = view.session.boundSigma;
  view = Gov.resetCheckFact(view.session, last, "I can send the draft today.", "");
  assert.equal(view.session.reset.flags.flagged, false);
  assert.match(view.factNote, /plain fact/);
  assert.ok(view.session.boundSigma < sigmaBefore, "step 3 should loosen boundary stiffness");
  assert.ok(view.session.boundSigma >= P.RESET_SIGMA_FLOOR);
});

test("Reset stops at step 1 when the person is not steadier", () => {
  let session = Gov.createSession();
  const last = Gov.update(session, { text: "I am here with the facts today.", unsafe: false, triggers: "" });
  let view = Gov.resetStart(last.session, last);
  view = Gov.resetAfterStep1(view.session, last);
  view = Gov.resetSteadier(view.session, last, false);
  assert.equal(view.stopped, true);
  assert.equal(view.step, 1);
  assert.equal(view.session.world, "stillHarbor");
  assert.match(view.body, /Stop here and rest/);
  const blocked = Gov.resetFinishStep2(view.session, last);
  assert.equal(blocked.step, 1);
});

test("Reset stops at step 1 when load is still at or above the Rest ceiling", () => {
  const session = Gov.createSession();
  const last = { S: 0.95, e: session.e, L: 0 };
  let view = Gov.resetStart(session, last);
  view = Gov.resetAfterStep1(view.session, last);
  assert.ok(view.session.reset.loadAfter1 >= P.R_CEILING);
  view = Gov.resetSteadier(view.session, last, true);
  assert.equal(view.stopped, true);
  assert.equal(view.session.world, "stillHarbor");
});

test("Reset step 3 flags defending, apologizing, or predicting words", () => {
  let session = Gov.createSession();
  const last = Gov.update(session, { text: "I am here with the facts today.", unsafe: false, triggers: "" });
  let view = Gov.resetStart(last.session, last);
  view = Gov.resetAfterStep1(view.session, last);
  view = Gov.resetSteadier(view.session, last, true);
  view = Gov.resetPauseDone(view.session, last);
  view = Gov.resetFinishStep2(view.session, last);
  const sorry = Gov.resetCheckFact(view.session, last, "Sorry, because they'll think I failed.", "");
  assert.equal(sorry.session.reset.flags.flagged, true);
  assert.match(sorry.factNote, /sorry|because|they'll think/i);
  assert.match(sorry.factNote, /plainer fact/i);
});

test("harsh identity claim is flagged and given a passing rewrite", () => {
  const r = run("I'm a failure.");
  assert.equal(r.sentences[0].kind, "identity-harsh");
  assert.equal(r.sentences[0].flagged, true);
  assert.match(r.sentences[0].rewrite, /failed at this today/i);
});

test("chosen healthy identity and faith statements are protected", () => {
  const a = run("I'm someone who repairs.");
  const b = run("I am loved by God.");
  assert.equal(a.sentences[0].kind, "identity-chosen");
  assert.equal(a.sentences[0].flagged, false);
  assert.equal(b.sentences[0].kind, "identity-chosen");
  assert.equal(b.sentences[0].flagged, false);
  assert.equal(b.sentences[0].rewrite, null);
});

test("experience statement is honored, not argued", () => {
  const r = run("I feel worthless.");
  assert.equal(r.sentences[0].kind, "experience");
  assert.equal(r.sentences[0].layer, "experience");
  assert.match(r.sentences[0].note, /Honor|stand as experience/i);
});

test("perception claim is marked for a fact check", () => {
  const r = run("Nobody ever listens to me.");
  assert.equal(r.sentences[0].kind, "perception");
  assert.match(r.sentences[0].rewrite, /feel heard/i);
});

test("passing statement with a time marker stays passing", () => {
  const r = run("I messed up this morning.");
  assert.equal(r.sentences[0].kind, "passing");
  assert.ok(r.sentences[0].markers.time < 0.3);
});

const narrativeCases = [
  ["Something is wrong with me.", "defectiveness", "repairWorkshop"],
  ["Everyone leaves.", "abandonment", "bridgeGarden"],
  ["People will hurt me.", "mistrust", "openRoad"],
  ["I always fail.", "failure", "practiceField"],
  ["I'm only worth what I achieve.", "standards", "stillHarbor"],
  ["My needs don't matter.", "subjugation", "openRoad"],
  ["Nothing I do changes anything.", "helpless", "clearGround"]
];

for (const [text, id, world] of narrativeCases) {
  test("narrative " + id + " routes to " + world, () => {
    const r = run(text);
    assert.equal(r.narrative && r.narrative.id, id);
    assert.equal(r.world, world);
    assert.match(r.narrativeLine, /merged|distinction/i);
  });
}

test("mistrust with an unsafe outer situation is treated as accurate, not fake", () => {
  const r = run("People will hurt me. He yelled at me and I am not safe.", { unsafe: true });
  assert.equal(r.guard.mode, "reposition");
  assert.equal(r.world, "openRoad");
  assert.equal(r.narrative, null);
  assert.match(r.narrativeLine, /accurate, not as a fake/i);
});

test("healing world stage evolves across turns when the distinction is restored", () => {
  let session = Gov.createSession();
  let last = Gov.update(session, { text: "I always fail.", unsafe: false, triggers: "" });
  assert.equal(last.world, "practiceField");
  assert.equal(last.healStage, 1);
  session = last.session;
  last = Gov.update(session, { text: "I failed at this today.", unsafe: false, triggers: "" });
  assert.ok(last.healStage >= 2, "stage should rise after a passing rewrite, got " + last.healStage);
  session = last.session;
  last = Gov.update(session, { text: "I keep my word.", unsafe: false, triggers: "" });
  assert.ok(last.healStage >= 2);
  assert.match(last.atmosphere, /Practice Field|path opens|Light comes/i);
});

test("healthy chosen identity and faith statements are not flagged as fake narratives", () => {
  const a = run("I'm someone who repairs.");
  const b = run("I am loved by God.");
  assert.equal(a.narrative, null);
  assert.equal(b.narrative, null);
});

test("Rest-State ceiling fallback sends overloaded navigation to Still Harbor", () => {
  const first = run("I am terrified, ashamed, furious, and hopeless. I can't stop replaying it over and over. Everything is ruined. I always fail. Everyone hates me. I hate myself. I can't breathe.");
  assert.equal(first.zone, 4);
  assert.equal(first.world, "stillHarbor");
  const jumped = Gov.clickDoor(first.session, first, "direct");
  assert.equal(jumped.world, "stillHarbor");
  assert.match(jumped.moveLine, /Still Harbor|rest ceiling/i);
});
