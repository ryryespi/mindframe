/* apps/safe-lexicon/equations.js
 * Pure equation, doorway, and filter-map functions.
 * Reads params.js and strings.js. No DOM, no storage, no clock.
 *
 * Dual state:
 *   e_{t+1} = act(clip(e_t + a(e_t)(h - e_t) + b s(e_t)))
 *   Δc_t    = d_inner(e_t) - d_outer(F)
 * Scores:
 *   S_t = w1 R_t + w2 |Δc_t| + w3 L_t
 * Filter:
 *   V_allowed = (V_7-bucket ∪ V_user-anchor) \ (V_chaos ∪ T_u)
 *   admit w only if L_t + c(w | e_t, T_u) < r
 */
(function (root) {
  "use strict";

  var P = (typeof module !== "undefined" && module.exports)
    ? require("./params.js")
    : root.SL_PARAMS;
  var Str = (typeof module !== "undefined" && module.exports)
    ? require("./strings.js")
    : root.SL_STRINGS;

  function clamp01(x) {
    if (!Number.isFinite(x)) return 0;
    return Math.min(1, Math.max(0, x));
  }
  function r2(x) { return Math.round(x * 100) / 100; }
  function sat(raw) { return clamp01(1 - Math.exp(-Math.max(0, raw))); }
  function cue(k) { return sat(P.CUE_RATE * Math.max(0, k)); }
  function norm(v) {
    var s = 0;
    for (var i = 0; i < v.length; i++) s += v[i] * v[i];
    return Math.sqrt(s);
  }
  function mean(arr) {
    if (!arr.length) return 0;
    var s = 0;
    for (var i = 0; i < arr.length; i++) s += arr[i];
    return s / arr.length;
  }
  function lower(t) { return String(t || "").toLowerCase(); }
  function tokens(text) {
    return lower(text).replace(/[^a-z0-9'\s-]/g, " ").split(/\s+/).filter(Boolean);
  }
  function countHits(text, list) {
    var t = lower(text), n = 0, hits = [];
    for (var i = 0; i < list.length; i++) {
      var w = list[i];
      var re = w.indexOf(" ") >= 0
        ? new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")
        : new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g");
      var m = t.match(re);
      if (m && m.length) { n += m.length; hits.push(w); }
    }
    return { n: n, hits: hits };
  }
  function parseTriggers(raw) {
    return String(raw || "").split(/[,;\n]/).map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
  }

  function restVec() {
    return P.NAMES.map(function (n) { return P.GROUND.indexOf(n) >= 0 ? P.REST_GROUND : 0; });
  }
  function homeVec() {
    return P.NAMES.map(function (n) { return P.HOME[n] || 0; });
  }
  function isGroundName(n) { return P.GROUND.indexOf(n) >= 0; }

  /** Word read → a 9-vector of saturating contributions. */
  function readMovers(text) {
    var e = restVec();
    P.NAMES.forEach(function (name, i) {
      var hits = countHits(text, Str.lexicon[name] || []);
      var n = sat(hits.n * 1.05);
      if (isGroundName(name)) e[i] = clamp01(e[i] + n * (1 - e[i]));
      else e[i] = clamp01(1 - (1 - e[i]) * (1 - n));
    });
    var hardHit = P.HARD.concat(P.PROCESS).some(function (n) {
      return e[P.NAMES.indexOf(n)] >= 0.25;
    });
    if (hardHit) {
      P.GROUND.forEach(function (n) {
        var i = P.NAMES.indexOf(n);
        e[i] = clamp01(e[i] - 0.18);
      });
    }
    return e.map(r2);
  }

  function mixState(prev, reading) {
    var a = P.SESSION_MIX;
    return prev.map(function (x, i) { return r2(clamp01((1 - a) * x + a * reading[i])); });
  }

  function distHome(e) {
    var h = homeVec();
    return norm(e.map(function (x, i) { return x - h[i]; }));
  }

  function stepSize(e) {
    return Math.min(P.A_MAX, P.A0 + P.K_DIST * distHome(e));
  }

  /** s_j: grounding movers press hard/process movers above home. */
  function sVec(e) {
    var h = homeVec();
    return e.map(function (ej, j) {
      var name = P.NAMES[j];
      if (isGroundName(name) || ej <= h[j]) return 0;
      var press = 0;
      P.EDGES.forEach(function (ed) {
        if (ed[1] !== name) return;
        var gi = P.NAMES.indexOf(ed[0]);
        if (gi >= 0) press += Math.min(0, ed[2]) * h[gi];
      });
      return ej * press;
    });
  }

  function stepNext(e) {
    var h = homeVec();
    var a = stepSize(e);
    var s = sVec(e);
    return e.map(function (x, j) {
      return r2(clamp01(x + a * (h[j] - x) + P.B * s[j]));
    });
  }

  /** act(): name the mover that moved most toward home. */
  function actName(before, after) {
    var h = homeVec();
    var best = P.NAMES[0], gain = -Infinity;
    for (var i = 0; i < before.length; i++) {
      var g = Math.abs(before[i] - h[i]) - Math.abs(after[i] - h[i]);
      if (g > gain) { gain = g; best = P.NAMES[i]; }
    }
    return { mover: best, gain: r2(gain) };
  }

  function step(e) {
    var next = stepNext(e);
    return { e: next, act: actName(e, next), a: r2(stepSize(e)) };
  }

  function dInner(e) {
    var hard = [], ground = [];
    P.NAMES.forEach(function (n, i) {
      if (isGroundName(n)) ground.push(e[i]);
      else hard.push(e[i]);
    });
    return r2(clamp01(P.INNER_HARD_W * mean(hard) + P.INNER_GROUND_W * (1 - mean(ground))));
  }

  function harmStrength(text) {
    return cue(countHits(text, Str.harmCues).n);
  }

  function needStrength(intent) {
    var t = lower(intent);
    if (!t) return 0;
    if (/\?/.test(intent) || Str.doorway.intentLeads.some(function (p) { return t.indexOf(p) >= 0; })) return 0.55;
    return 0.2;
  }

  function dOuter(F) {
    var U = F.unsafe ? 1 : 0;
    return r2(clamp01(P.OUTER_UNSAFE_W * U + P.OUTER_HARM_W * (F.harm || 0) + P.OUTER_NEED_W * (F.need || 0)));
  }

  function congruenceGap(e, F) {
    var di = dInner(e), dout = dOuter(F);
    return { dInner: di, dOuter: dout, delta: r2(di - dout) };
  }

  function loopScore(text, e) {
    var rum = e[P.NAMES.indexOf("rumination")];
    var phrases = cue(countHits(text, Str.doorway.loopPhrases).n);
    var toks = tokens(text);
    var uniq = {};
    toks.forEach(function (w) { uniq[w] = 1; });
    var repeat = toks.length >= 8 ? clamp01(2 * Math.max(0, 0.5 - Object.keys(uniq).length / toks.length)) : 0;
    return r2(clamp01(P.LOOP_RUM_W * rum + P.LOOP_PHRASE_W * phrases + P.LOOP_REPEAT_W * repeat));
  }

  function chaosHits(text) {
    var all = []
      .concat(Str.chaos.absolutist, Str.chaos.labels, Str.chaos.contempt, Str.chaos.coerce);
    return countHits(text, all);
  }

  function lexicalCost(text, e, triggers) {
    var chaos = chaosHits(text);
    var trig = 0;
    var t = lower(text);
    (triggers || []).forEach(function (w) {
      if (!w) return;
      var re = new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
      if (re.test(t)) trig += 1;
    });
    var labels = countHits(text, Str.chaos.labels).n;
    var hardVals = P.HARD.concat(P.PROCESS).map(function (n) { return e[P.NAMES.indexOf(n)]; });
    var hard = mean(hardVals);
    var stacked = hardVals.filter(function (x) { return x >= 0.35; }).length;
    var L = clamp01(
      chaos.n * P.CHAOS_COST + trig * P.TRIGGER_COST + labels * P.LABEL_COST
      + P.LOAD_FROM_HARD * hard + P.HARD_STACK_W * Math.max(0, stacked - 1) / 4
    );
    return { L: r2(L), chaos: chaos, triggerHits: trig, labels: labels };
  }

  function scoreS(R, delta, L) {
    return r2(clamp01(P.W1 * R + P.W2 * Math.abs(delta) + P.W3 * L));
  }

  function isCrisis(text) {
    var t = lower(text);
    return Str.doorway.crisis.some(function (p) { return t.indexOf(p) >= 0; });
  }

  /** Split raw language into Emotional Channel E and Clean Intent I. */
  function doorway(text) {
    var raw = String(text || "").trim();
    var t = lower(raw);
    var feelingHits = countHits(raw, Str.doorway.feelingWords);
    var loopHits = countHits(raw, Str.doorway.loopPhrases);
    var load = r2(clamp01(0.18 * feelingHits.n + 0.22 * loopHits.n + 0.12 * chaosHits(raw).n));

    var sentences = raw.split(/(?<=[.!?])\s+/).filter(Boolean);
    var intentParts = [];
    sentences.forEach(function (s) {
      var sl = lower(s);
      var lead = Str.doorway.intentLeads.some(function (p) { return sl.indexOf(p) >= 0; });
      if (lead || /\?/.test(s)) intentParts.push(s.trim());
    });
    var intent = intentParts.join(" ").trim();
    if (!intent) {
      // Drop leading self-attack clauses, keep the remainder as the working intent.
      intent = raw
        .replace(/\b(i am|i'm) (so |really )?(stupid|worthless|a failure|useless|an idiot)[,.]?\s*/ig, "")
        .replace(/\b(always|never|everything|nothing)\b/ig, "")
        .replace(/\s+/g, " ")
        .trim();
    }
    if (!intent) intent = raw;

    return {
      E: {
        raw: raw,
        feelingHits: feelingHits.hits,
        loopHits: loopHits.hits,
        load: load,
        tone: feelingHits.n || loopHits.n ? "loaded" : "plain"
      },
      I: {
        text: intent,
        isQuestion: /\?/.test(intent) || /^(can|could|will|would|how|what|when|where|why)\b/i.test(intent)
      }
    };
  }

  function bucketWords() {
    var out = [];
    Object.keys(Str.buckets).forEach(function (b) { out = out.concat(Str.buckets[b]); });
    return out;
  }

  function inChaos(word) {
    var w = lower(word);
    var all = [].concat(Str.chaos.absolutist, Str.chaos.labels, Str.chaos.contempt, Str.chaos.coerce);
    return all.indexOf(w) >= 0;
  }

  function wordCost(word, e, triggers, L) {
    var w = lower(word);
    var c = 0;
    if (inChaos(w)) c += P.CHAOS_COST;
    if ((triggers || []).indexOf(w) >= 0) c += P.TRIGGER_COST;
    if (Str.chaos.labels.indexOf(w) >= 0) c += P.LABEL_COST;
    return r2(L + c);
  }

  /**
   * Filter a candidate reply (or the raw text) through the swap map and T_u.
   * Returns filtered text plus a list of swaps/blocks.
   */
  function filterText(text, e, triggers, L) {
    var swaps = [];
    var out = String(text || "");
    var trig = triggers || [];

    function replaceWord(from, to, blocked) {
      var re = new RegExp("\\b" + from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "ig");
      if (!re.test(out) && lower(text).indexOf(from) < 0) return;
      re.lastIndex = 0;
      if (blocked) {
        out = out.replace(re, "[…]");
        swaps.push({ from: from, to: null, blocked: true });
      } else {
        out = out.replace(re, to);
        swaps.push({ from: from, to: to, blocked: false });
      }
    }

    // Personal triggers first: always override.
    trig.forEach(function (w) {
      var mapped = Str.swapMap[w];
      var cost = wordCost(w, e, trig, L);
      if (mapped && cost < P.R_CEILING + 0.2) replaceWord(w, mapped, false);
      else replaceWord(w, null, true);
    });

    Object.keys(Str.swapMap).forEach(function (from) {
      if (trig.indexOf(from) >= 0) return;
      var re = new RegExp("\\b" + from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      if (!re.test(out)) return;
      var cost = wordCost(from, e, trig, L);
      if (inChaos(from) || cost >= P.R_CEILING) replaceWord(from, Str.swapMap[from], false);
    });

    // Multi-word chaos phrases
    Str.chaos.contempt.concat(Str.chaos.coerce).forEach(function (phrase) {
      if (phrase.indexOf(" ") < 0) return;
      if (lower(out).indexOf(phrase) >= 0) {
        var to = Str.swapMap[phrase] || "this is hard";
        out = out.replace(new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), to);
        swaps.push({ from: phrase, to: to, blocked: false });
      }
    });

    return { text: out.replace(/\s+/g, " ").trim(), swaps: swaps };
  }

  function allowedVocabulary(triggers) {
    var banned = {};
    [].concat(Str.chaos.absolutist, Str.chaos.labels, Str.chaos.contempt, triggers || []).forEach(function (w) {
      banned[lower(w)] = 1;
    });
    return bucketWords().filter(function (w) { return !banned[w]; });
  }

  // ---------- Word-driven world graph ----------
  function worldMeta(id) {
    return Str.worlds[id] || Str.worlds[P.START_WORLD];
  }

  function worldOfWord(word) {
    var w = lower(word).trim();
    var ids = P.WORLD_ORDER;
    for (var i = 0; i < ids.length; i++) {
      var doors = (Str.worlds[ids[i]] && Str.worlds[ids[i]].doors) || [];
      if (doors.indexOf(w) >= 0) return ids[i];
    }
    return null;
  }

  /** Doorway words found in raw text, in reading order. */
  function detectDoorways(text) {
    var t = lower(text);
    var found = [];
    P.WORLD_ORDER.forEach(function (id) {
      (Str.worlds[id].doors || []).forEach(function (door) {
        var re = door.indexOf(" ") >= 0
          ? new RegExp(door.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")
          : new RegExp("\\b" + door.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "g");
        var m;
        while ((m = re.exec(t))) found.push({ word: door, world: id, index: m.index });
      });
    });
    found.sort(function (a, b) { return a.index - b.index; });
    return found;
  }

  function listedCost(from, to) {
    if (from === to) return { d_fwd: 0, d_back: 0, direct: true };
    var edges = P.WORLD_EDGES;
    for (var i = 0; i < edges.length; i++) {
      if (edges[i].from === from && edges[i].to === to) {
        return { d_fwd: edges[i].d_fwd, d_back: edges[i].d_back, direct: true };
      }
      if (edges[i].from === to && edges[i].to === from) {
        return { d_fwd: edges[i].d_back, d_back: edges[i].d_fwd, direct: true };
      }
    }
    return null;
  }

  function edgeCost(from, to) {
    var direct = listedCost(from, to);
    if (direct) return direct;
    // Unlisted pair: hop through Clear Ground, still asymmetric.
    var a = listedCost(from, "clearGround") || { d_fwd: 2, d_back: 2 };
    var b = listedCost("clearGround", to) || { d_fwd: 2, d_back: 2 };
    return { d_fwd: a.d_fwd + b.d_fwd, d_back: a.d_back + b.d_back, direct: false };
  }

  function neighbors(id) {
    var seen = {};
    var out = [];
    P.WORLD_EDGES.forEach(function (ed) {
      var other = null;
      if (ed.from === id) other = ed.to;
      else if (ed.to === id) other = ed.from;
      if (!other || seen[other]) return;
      seen[other] = 1;
      var cost = edgeCost(id, other);
      var doors = Str.worlds[other].doors || [];
      out.push({
        world: other,
        name: Str.worlds[other].name,
        word: doors[0],
        doors: doors.slice(),
        d_fwd: cost.d_fwd,
        d_back: cost.d_back
      });
    });
    return out;
  }

  /**
   * Pick a destination world from doorway hits, then apply rest and bad-environment guards.
   * ctx: { from, hits, clickWord, zone, S, guardMode, stage, clear }
   */
  function navigateWorld(ctx) {
    var from = ctx.from || P.START_WORLD;
    var hits = ctx.hits || [];
    var word = ctx.clickWord || (hits.length ? hits[hits.length - 1].word : null);
    var wanted = ctx.clickWord ? worldOfWord(ctx.clickWord) : (hits.length ? hits[hits.length - 1].world : null);
    var reason = "stay";
    var redirected = false;

    if (!wanted) {
      if (ctx.zone >= 4 || ctx.S >= P.R_CEILING) wanted = "stillHarbor";
      else if (ctx.guardMode === "reposition") wanted = "openRoad";
      else if (ctx.healWorld) wanted = ctx.healWorld;
      else if (ctx.zone === 3) wanted = "mirrorRoom";
      else if (ctx.stage >= 4 && ctx.clear) wanted = "directSky";
      else wanted = from;
      reason = wanted === from ? "stay" : (ctx.healWorld && wanted === ctx.healWorld ? "heal" : "governor");
    } else {
      reason = ctx.clickWord ? "click" : "typed";
    }
    // Narrative routing yields to rest and to the bad-environment guard.
    if (!ctx.clickWord && ctx.healWorld && !(ctx.zone >= 4 || ctx.S >= P.R_CEILING) && ctx.guardMode !== "reposition") {
      wanted = ctx.healWorld;
      reason = "heal";
    }

    if (ctx.zone >= 4 || ctx.S >= P.R_CEILING) {
      if (wanted !== "stillHarbor") {
        wanted = "stillHarbor";
        redirected = true;
        reason = "rest";
      }
    } else if (ctx.guardMode === "reposition" && wanted === "bridgeGarden") {
      wanted = "openRoad";
      redirected = true;
      reason = "road";
    } else if (wanted === "directSky" && !(ctx.stage >= 3 || (word && worldOfWord(word) === "directSky" && ctx.zone <= 2 && ctx.S < P.THETA_REFRAME))) {
      wanted = from === "directSky" ? "clearGround" : from;
      redirected = true;
      reason = "sky";
    }

    var cost = edgeCost(from, wanted);
    return {
      from: from,
      to: wanted,
      word: word,
      d_fwd: cost.d_fwd,
      d_back: cost.d_back,
      redirected: redirected,
      reason: reason,
      coords: (P.WORLD_COORDS[wanted] || []).slice()
    };
  }

  var EQ = {
    clamp01: clamp01,
    r2: r2,
    sat: sat,
    cue: cue,
    tokens: tokens,
    parseTriggers: parseTriggers,
    restVec: restVec,
    homeVec: homeVec,
    readMovers: readMovers,
    mixState: mixState,
    distHome: distHome,
    stepSize: stepSize,
    sVec: sVec,
    stepNext: stepNext,
    actName: actName,
    step: step,
    dInner: dInner,
    harmStrength: harmStrength,
    needStrength: needStrength,
    dOuter: dOuter,
    congruenceGap: congruenceGap,
    loopScore: loopScore,
    chaosHits: chaosHits,
    lexicalCost: lexicalCost,
    scoreS: scoreS,
    isCrisis: isCrisis,
    doorway: doorway,
    filterText: filterText,
    wordCost: wordCost,
    allowedVocabulary: allowedVocabulary,
    inChaos: inChaos,
    worldMeta: worldMeta,
    worldOfWord: worldOfWord,
    detectDoorways: detectDoorways,
    edgeCost: edgeCost,
    neighbors: neighbors,
    navigateWorld: navigateWorld,
    resetLoadAfterStep1: resetLoadAfterStep1,
    cutFriction: cutFriction,
    loosenBound: loosenBound,
    flagResetFact: flagResetFact,
    splitSentences: splitSentences,
    markerScores: markerScores,
    classifySentence: classifySentence,
    classifyText: classifyText,
    detectNarrative: detectNarrative
  };

  // ---------- Fake narratives: a false identity write that merges distinct states ----------
  // Phrase patterns live in strings.js. Experience-only and chosen-identity lines are not flagged.
  function detectNarrative(text, sentences) {
    var t = lower(text);
    var list = Str.narratives || [];
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      var hit = (n.phrases || []).some(function (p) { return t.indexOf(p) >= 0; });
      if (!hit) continue;
      var onlyExperience = (sentences || []).length > 0 && (sentences || []).every(function (s) {
        return s.kind === "experience" || s.kind === "identity-chosen";
      });
      if (onlyExperience) return null;
      return n;
    }
    return null;
  }

  // ---------- Identity vs passing language, and the three layers ----------
  function splitSentences(text) {
    return String(text || "").split(/(?<=[.!?])\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
  }

  function hasAny(text, list) {
    var t = lower(text);
    return (list || []).some(function (w) { return t.indexOf(w) >= 0; });
  }

  function healthyIdentity(sentence) {
    var t = lower(sentence).replace(/[.!?]+$/, "").trim();
    if (hasAny(t, Str.identity.healthy) || hasAny(t, Str.identity.faith)) return true;
    return false;
  }

  /** Five markers. Each score is 1 when the sentence writes identity, 0 when it can pass. */
  function markerScores(sentence) {
    var t = lower(sentence);
    var verb = 0.35;
    if (/\b(i am|i'm)\b/.test(t) && hasAny(t, Str.identity.harshTraits.concat(["someone who"]))) verb = 0.9;
    else if (/\b(i am|i'm)\b/.test(t) && !/\b(i am|i'm) (tired|afraid|sad|angry|ashamed|having)\b/.test(t)) verb = 0.75;
    if (/\b(i feel|i felt|i messed|i failed|i did|i didn't)\b/.test(t)) verb = 0.15;

    var time = 0.7;
    if (hasAny(t, Str.identity.timeWords)) time = 0.1;
    if (hasAny(t, Str.identity.timeless)) time = 0.95;

    var scope = 0.4;
    if (hasAny(t, Str.identity.global)) scope = 0.9;
    if (hasAny(t, Str.identity.specific)) scope = 0.15;

    var source = 0.65;
    if (hasAny(t, Str.identity.chosen) || healthyIdentity(sentence)) source = 0.1;
    if (hasAny(t, Str.identity.showed) || hasAny(t, Str.identity.harshTraits)) source = 0.85;

    var direction = 0.4;
    if (hasAny(t, Str.identity.prescribe) || (/\b(i am|i'm)\b/.test(t) && hasAny(t, Str.identity.harshTraits))) direction = 0.9;
    if (/\b(i did|i failed|i messed|happened|felt)\b/.test(t)) direction = 0.15;

    var w = P.MARK_W;
    var identity = verb * w.verb + time * w.time + scope * w.scope + source * w.source + direction * w.direction;
    return {
      verb: r2(verb),
      time: r2(time),
      scope: r2(scope),
      source: r2(source),
      direction: r2(direction),
      identity: r2(identity)
    };
  }

  function rewriteHarsh(sentence) {
    var t = lower(sentence);
    if (/\bfailure\b/.test(t)) return Str.identity.rewriteFailure;
    if (/\bbroken\b/.test(t)) return Str.identity.rewriteBroken;
    if (/\blisten/.test(t) || /\bheard\b/.test(t)) {
      var where = /\bmeeting\b/.test(t) ? "that meeting" : "that moment";
      return Str.identity.rewriteListen.replace("{{where}}", where);
    }
    var claim = String(sentence || "").replace(/[.!?]+$/, "").trim();
    return Str.identity.rewriteGeneric.replace("{{claim}}", claim);
  }

  function classifySentence(sentence) {
    var t = lower(sentence);
    var markers = markerScores(sentence);
    var kind = "passing";
    var layer = "passing";
    var rewrite = null;
    var note = Str.layers.passing;

    if (healthyIdentity(sentence)) {
      kind = "identity-chosen";
      layer = "identity";
      note = Str.identity.protect;
    } else if (hasAny(t, Str.identity.experienceLeads) || /\bi feel\b/.test(t)) {
      kind = "experience";
      layer = "experience";
      note = Str.identity.honor;
    } else if (
      (/\b(i am|i'm)\b/.test(t) && hasAny(t, Str.identity.harshTraits)) ||
      (markers.identity >= P.IDENTITY_CUT && hasAny(t, Str.identity.harshTraits))
    ) {
      kind = "identity-harsh";
      layer = "identity";
      rewrite = rewriteHarsh(sentence);
      note = Str.layers.identity;
    } else if (hasAny(t, Str.identity.perceptionLeads) || hasAny(t, Str.identity.global) || /\b(they|nobody|no one)\b/.test(t)) {
      kind = "perception";
      layer = "perception";
      rewrite = rewriteHarsh(sentence);
      note = Str.identity.testFact;
    } else if (hasAny(t, Str.identity.timeWords) || markers.identity < P.IDENTITY_CUT) {
      kind = "passing";
      layer = "passing";
      note = Str.layers.passing;
    } else {
      kind = "perception";
      layer = "perception";
      note = Str.identity.testFact;
    }

    return {
      text: sentence,
      kind: kind,
      layer: layer,
      markers: markers,
      rewrite: rewrite,
      note: note,
      flagged: kind === "identity-harsh"
    };
  }

  function classifyText(text) {
    return splitSentences(text).map(classifySentence);
  }

  // ---------- Reset sequence math and step-3 word flags ----------
  /** Step 1 restores capacity: load falls by a fixed drop, clipped at 0. */
  function resetLoadAfterStep1(S) {
    return r2(clamp01((Number(S) || 0) - P.RESET_STEP1_S_DROP));
  }
  /** Step 2 cuts striving friction f. */
  function cutFriction(f) {
    return r2(clamp01((Number(f) || 0) - P.RESET_F_CUT));
  }
  /** Step 3 loosens boundary stiffness sigma, without collapsing below the floor. */
  function loosenBound(sigma) {
    return r2(Math.max(P.RESET_SIGMA_FLOOR, clamp01((Number(sigma) || 0) - P.RESET_SIGMA_LOOSEN)));
  }
  /** Flag defending, apologizing, or predicting words in a step-3 fact. */
  function flagResetFact(text) {
    var t = lower(text);
    var kinds = ["predict", "apologize", "defend"];
    for (var i = 0; i < kinds.length; i++) {
      var kind = kinds[i];
      var list = P.RESET_FLAGS[kind] || [];
      for (var j = 0; j < list.length; j++) {
        if (t.indexOf(list[j]) >= 0) {
          return { flagged: true, kind: kind, word: list[j] };
        }
      }
    }
    return { flagged: false, kind: null, word: null };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = EQ;
  root.SL_EQ = EQ;
})(typeof self !== "undefined" ? self : this);
