/* apps/safe-lexicon/governor.js
 * Pattern & threshold governor, anti-numbing Bad-Environment Guard,
 * scaffolding decay, and dynamic reply composition.
 * Pure functions: no DOM. Reads params, strings, and equations.
 */
(function (root) {
  "use strict";

  var node = typeof module !== "undefined" && module.exports;
  var P = node ? require("./params.js") : root.SL_PARAMS;
  var Str = node ? require("./strings.js") : root.SL_STRINGS;
  var EQ = node ? require("./equations.js") : root.SL_EQ;

  function fill(t, vars) {
    return String(t).replace(/\{\{(\w+)\}\}/g, function (_, k) {
      return vars[k] != null ? vars[k] : "";
    });
  }

  function createSession() {
    var sigma = {};
    P.TECHNIQUES.forEach(function (k) { sigma[k] = P.SIGMA_START; });
    return {
      e: EQ.restVec(),
      sigma: sigma,
      turns: 0,
      lastS: 0,
      stage: 1,
      world: P.START_WORLD,
      trail: [P.START_WORLD],
      paid: 0,
      lastMove: null,
      f: P.RESET_F_START,
      boundSigma: P.RESET_SIGMA_START,
      reset: idleReset(),
      healStage: 1,
      healActive: false,
      lastAbsDelta: null
    };
  }

  function idleReset() {
    return {
      active: false,
      step: 0,
      stopped: false,
      didStep1: false,
      steadier: null,
      pauseDone: false,
      loadAfter1: null,
      fact: "",
      factNote: "",
      flags: null
    };
  }

  function zoneOf(S) {
    if (S >= P.THETA_REST) return 4;
    if (S >= P.THETA_REFRAME) return 3;
    if (S >= P.THETA_NOTICE) return 2;
    return 1;
  }

  /**
   * Anti-numbing guard.
   * Reframe: inner distortion (positive gap) in a world that is not marked unsafe.
   * Reposition: unsafe mark, or congruent/negative gap in a hard outer world.
   */
  function guard(opts) {
    var unsafe = !!opts.unsafe;
    var harm = opts.harm || 0;
    var delta = opts.delta;
    var dOuter = opts.dOuter;
    var badEnv = unsafe || harm >= 0.45;
    var congruentHard = (Math.abs(delta) <= P.CONG_EPS || delta < 0) && dOuter >= P.OUTER_MIN;
    if (badEnv && (unsafe || congruentHard || dOuter >= P.OUTER_MIN)) {
      return { mode: "reposition", badEnv: true, reframe: false };
    }
    if (!badEnv && delta > P.CONG_EPS) {
      return { mode: "reframe", badEnv: false, reframe: true };
    }
    return { mode: "none", badEnv: badEnv, reframe: false };
  }

  function meanSigma(sigma) {
    var s = 0;
    P.TECHNIQUES.forEach(function (k) { s += sigma[k]; });
    return s / P.TECHNIQUES.length;
  }

  function stageOf(sigma) {
    var m = meanSigma(sigma);
    if (m >= P.STAGE_CUTS[0]) return 1;
    if (m >= P.STAGE_CUTS[1]) return 2;
    if (m >= P.STAGE_CUTS[2]) return 3;
    return 4;
  }

  function techniqueLists(sigma) {
    var active = [], retired = [];
    P.TECHNIQUES.forEach(function (k) {
      if (sigma[k] >= P.RETIRE_CUT) active.push(k);
      else retired.push(k);
    });
    return { active: active, retired: retired };
  }

  function updateScaffold(session, S, zone, clear) {
    var sigma = {};
    P.TECHNIQUES.forEach(function (k) { sigma[k] = session.sigma[k]; });
    var spike = (S - session.lastS) >= P.REENTRY_GAP || zone >= 3;
    var reentered = false;
    if (spike && session.turns > 0) {
      P.TECHNIQUES.forEach(function (k) {
        if (sigma[k] < P.REENTRY) sigma[k] = P.REENTRY;
      });
      reentered = session.turns > 0 && stageOf(session.sigma) > 1;
    } else if (clear) {
      // Ease every scaffold a little, and retire the earliest remaining one faster.
      P.TECHNIQUES.forEach(function (k) {
        sigma[k] = EQ.clamp01(sigma[k] - P.DECAY_ALL);
      });
      var order = P.TECHNIQUES;
      for (var i = 0; i < order.length; i++) {
        var k = order[i];
        if (sigma[k] >= P.RETIRE_CUT) {
          sigma[k] = EQ.clamp01(sigma[k] - P.DECAY);
          break;
        }
      }
    }
    return { sigma: sigma, reentered: reentered, stage: stageOf(sigma) };
  }

  function topFeeling(e) {
    var best = "calm", v = -1;
    P.HARD.concat(P.PROCESS).forEach(function (n) {
      var x = e[P.NAMES.indexOf(n)];
      if (x > v) { v = x; best = n; }
    });
    if (v < 0.18) {
      P.GROUND.forEach(function (n) {
        var x = e[P.NAMES.indexOf(n)];
        if (x > v) { v = x; best = n; }
      });
    }
    return { mover: best, word: Str.movers[best], value: v };
  }

  function intentBit(intent) {
    if (!intent) return "";
    return "The clean intent is: " + intent;
  }

  function compose(result) {
    var T = Str.templates;
    var feel = result.feeling;
    var intent = result.door.I.text;
    var lines = [];

    if (result.guard.mode === "reposition") {
      lines.push(T.reposition);
    } else if (result.zone === 4) {
      lines.push(T.rest);
    } else if (result.stage === 4 && result.zone <= 2 && result.guard.mode !== "reframe") {
      lines.push(T.freed);
      lines.push(intentBit(intent));
    } else if (result.zone === 1) {
      lines.push(fill(T.witness, { intentBit: intentBit(intent) }));
    } else if (result.zone === 2) {
      lines.push(fill(T.mirror, { feeling: feel.word, intentBit: intentBit(intent) }));
    } else {
      var pattern = result.R >= 0.35 ? "replaying a hard story" : "carrying a mixed load";
      lines.push(fill(T.bridge, { pattern: pattern, intentBit: intentBit(intent) }));
      if (result.guard.mode === "reframe") lines.push(T.reframe);
    }

    if (result.sigma.doorway >= P.RETIRE_CUT && result.stage <= 2) {
      lines.push("Doorway: feeling is held in one channel; the factual need is held in another.");
    }
    if (result.sigma.check >= P.RETIRE_CUT && result.zone >= 2 && result.guard.mode !== "reposition") {
      lines.push("Check: what can be verified right now, and what is still a guess?");
    }
    if (result.sigma.fork >= P.RETIRE_CUT && result.zone === 3) {
      lines.push("Fork: you can pause, ask one clear question, or take one small next step.");
    }
    if (result.sigma.restCue >= P.RETIRE_CUT && result.zone >= 3) {
      lines.push("If the load stays high, rest is a valid choice.");
    }
    if (result.reentered) lines.push(T.reentry);
    lines.push(fill(T.actLine, { act: Str.movers[result.act.mover] || result.act.mover }));

    var reply = lines.filter(Boolean).join(" ");
    var filtered = EQ.filterText(reply, result.e, result.triggers, result.L);
    return filtered;
  }

  function update(session, input) {
    var text = String((input && input.text) || "").trim();
    var unsafe = !!(input && input.unsafe);
    var triggers = EQ.parseTriggers(input && input.triggers);
    session = session || createSession();

    if (!text) {
      return { empty: true, session: session, crisis: false };
    }
    if (EQ.isCrisis(text)) {
      return {
        empty: false,
        crisis: true,
        session: session,
        crisisText: Str.ui.crisis
      };
    }

    var door = EQ.doorway(text);
    var reading = EQ.readMovers(door.E.raw + " " + door.E.feelingHits.join(" "));
    var mixed = session.turns === 0 ? reading : EQ.mixState(session.e, reading);
    var stepped = EQ.step(mixed);
    var e = stepped.e;

    var F = {
      x0: door.I.text,
      unsafe: unsafe,
      harm: EQ.harmStrength(text),
      need: EQ.needStrength(door.I.text),
      facts: door.I.text
    };
    var gap = EQ.congruenceGap(e, F);
    var R = EQ.loopScore(text, e);
    var lex = EQ.lexicalCost(text, e, triggers);
    var L = lex.L;
    var S = EQ.scoreS(R, gap.delta, L);
    var zone = zoneOf(S);
    var g = guard({ unsafe: unsafe, harm: F.harm, delta: gap.delta, dOuter: gap.dOuter });

    // Rest only when load and the distortion score are both high.
    // Looping wording alone stays in Zone 3 (Congruence Bridge).
    var hardPeak = Math.max.apply(null, P.HARD.map(function (n) { return e[P.NAMES.indexOf(n)]; }));
    var hardCount = P.HARD.filter(function (n) { return e[P.NAMES.indexOf(n)] >= 0.40; }).length;
    if ((hardCount >= 3 && L >= 0.70) || (door.E.load >= 0.85 && S >= 0.62 && hardPeak >= 0.50)) {
      S = EQ.r2(Math.max(S, P.THETA_REST));
      zone = 4;
    }

    var clear = (zone <= 2) && S <= P.CLEAR_S_MAX && !g.badEnv && door.I.text.length > 0 && lex.chaos.n === 0;
    var sc = updateScaffold(session, S, zone, clear);
    var lists = techniqueLists(sc.sigma);
    var feeling = topFeeling(e);

    var next = {
      e: e,
      sigma: sc.sigma,
      turns: session.turns + 1,
      lastS: S,
      stage: sc.stage
    };

    var rawFilter = EQ.filterText(text, e, triggers, L);
    var result = {
      empty: false,
      crisis: false,
      session: next,
      door: door,
      e: e,
      ePrev: mixed,
      act: stepped.act,
      a: stepped.a,
      F: F,
      dInner: gap.dInner,
      dOuter: gap.dOuter,
      delta: gap.delta,
      R: R,
      L: L,
      S: S,
      zone: zone,
      zoneName: Str.zones[zone],
      guard: g,
      lex: lex,
      triggers: triggers,
      feeling: feeling,
      sigma: sc.sigma,
      stage: sc.stage,
      stageName: Str.stages[sc.stage],
      active: lists.active,
      retired: lists.retired,
      reentered: sc.reentered,
      swaps: rawFilter.swaps,
      filteredRaw: rawFilter.text
    };

    var composed = compose(result);
    result.reply = composed.text;
    // Merge reply-side swaps with input-side swaps, unique by from.
    var seen = {};
    result.swaps = rawFilter.swaps.concat(composed.swaps).filter(function (s) {
      var k = s.from + "|" + (s.to || "");
      if (seen[k]) return false;
      seen[k] = 1;
      return true;
    });

    result.feelingText = (feeling.value < 0.22)
      ? fill(Str.templates.feelingQuiet, { feeling: feeling.word })
      : fill(Str.templates.feelingLine, { feeling: feeling.word });
    result.intentText = door.I.text
      ? fill(Str.templates.intentLine, { intent: door.I.text })
      : Str.templates.intentNone;
    result.stageText = fill(Str.templates.stageLine, { n: String(sc.stage), name: Str.stages[sc.stage] });

    applyWorld(result, session, { text: text, clickWord: null });
    next.world = result.world;
    next.trail = result.trail;
    next.paid = result.paid;
    next.lastMove = result.move;
    next.f = session.f != null ? session.f : P.RESET_F_START;
    next.boundSigma = session.boundSigma != null ? session.boundSigma : P.RESET_SIGMA_START;
    next.reset = session.reset || idleReset();
    result.session = next;
    result.f = next.f;
    result.boundSigma = next.boundSigma;
    result.resetSuggest = zone >= 4 || S >= P.R_CEILING;
    result.sentences = EQ.classifyText(text);
    result.layerRule = Str.layers.rule;
    result.checks = Str.checks.slice();
    applyNarrative(result, session, text);
    next.world = result.world;
    next.trail = result.trail;
    next.healStage = result.healStage;
    next.healActive = !!result.healing;
    next.lastAbsDelta = Math.abs(result.delta);
    result.session = next;

    return result;
  }

  // Fake-narrative routing and healing-world stages. Rest and the unsafe guard win first.
  function applyNarrative(result, session, text) {
    var narrative = EQ.detectNarrative(text, result.sentences);
    var unsafe = result.guard.mode === "reposition" || result.guard.badEnv;
    result.narrative = null;
    result.narrativeLine = "";
    result.healStage = session.healStage || 1;
    result.healing = !!session.healActive;

    if (narrative && narrative.id === "mistrust" && unsafe) {
      result.narrativeLine = Str.narrativeLines.accurate;
    } else if (narrative && (result.sentences || []).some(function (s) { return s.kind === "experience"; }) && !(result.sentences || []).some(function (s) { return s.kind !== "experience"; })) {
      result.narrativeLine = Str.narrativeLines.honor;
    } else if (narrative && result.zone < 4 && result.S < P.R_CEILING && result.guard.mode !== "reposition") {
      result.narrative = narrative;
      result.healing = true;
      result.narrativeLine = fill(Str.narrativeLines.noticed, {
        name: narrative.name,
        merged: narrative.merged,
        restore: narrative.restore
      });
      // Re-route into the healing world unless rest already claimed the turn.
      var move = EQ.navigateWorld({
        from: session.world || P.START_WORLD,
        hits: [],
        clickWord: null,
        zone: result.zone,
        S: result.S,
        guardMode: result.guard.mode,
        stage: result.stage,
        clear: false,
        healWorld: narrative.world
      });
      var trail = (session.trail || [P.START_WORLD]).slice();
      if (move.to !== trail[trail.length - 1]) trail.push(move.to);
      result.move = move;
      result.world = move.to;
      result.trail = trail;
      result.paid = EQ.r2((session.paid || 0) + move.d_fwd);
    }

    var restored = (result.sentences || []).some(function (s) {
      return s.kind === "passing" || s.kind === "identity-chosen";
    });
    var deltaFell = session.lastAbsDelta != null && Math.abs(result.delta) + P.HEAL_DELTA_DROP <= session.lastAbsDelta;
    var healingHere = !!(Str.worlds[result.world] && Str.worlds[result.world].stages);
    if (result.healing && healingHere && (restored || deltaFell) && session.world === result.world) {
      result.healStage = Math.min(P.HEAL_STAGES, (session.healStage || 1) + 1);
    } else if (result.narrative) {
      result.healStage = session.world === result.world ? (session.healStage || 1) : 1;
    } else if (result.healing && session.world === result.world) {
      result.healStage = session.healStage || 1;
    } else if (!result.narrative) {
      result.healing = false;
    }

    var view = worldView(result);
    result.worldName = view.worldName;
    result.worldRole = view.role;
    result.atmosphere = view.atmosphere;
    result.lens = view.lens;
    result.trailText = view.trailText;
    result.moveLine = view.moveLine;
    result.portals = view.portals;
    if (result.healing) {
      var stageBit = fill(Str.narrativeLines.stage, { n: String(result.healStage), max: String(P.HEAL_STAGES) });
      result.narrativeLine = result.narrativeLine ? result.narrativeLine + " " + stageBit : stageBit;
    }
  }

  function trailText(trail) {
    return trail.map(function (id) { return Str.worlds[id].name; }).join(Str.templates.trailJoin);
  }

  function worldView(result) {
    var meta = EQ.worldMeta(result.world);
    var feelingBit = fill(Str.templates.feelingBit, { feeling: result.feeling.word });
    var intentBit = result.door && result.door.I.text
      ? fill(Str.templates.intentBit, { intent: result.door.I.text })
      : "";
    var stage = result.healStage || 1;
    var stageLine = result.healing && meta.stages && meta.stages[stage - 1] ? meta.stages[stage - 1] + " " : "";
    var atmosphere = (stageLine + fill(meta.atmosphere, { feelingBit: feelingBit, intentBit: intentBit })).replace(/\s+/g, " ").trim();
    var move = result.move || {};
    var moveLine;
    if (move.redirected && move.reason === "rest") moveLine = Str.templates.redirectedRest;
    else if (move.redirected && move.reason === "road") moveLine = Str.templates.redirectedRoad;
    else if (move.redirected && move.reason === "sky") moveLine = Str.templates.redirectedSky;
    else if (move.reason === "heal" && move.from !== move.to) {
      moveLine = fill(Str.templates.movedHeal, { to: meta.name });
    } else if (move.word && move.from !== move.to) {
      moveLine = fill(Str.templates.movedBy, {
        word: move.word,
        from: Str.worlds[move.from].name,
        to: Str.worlds[move.to].name
      });
    } else {
      moveLine = fill(Str.templates.stayed, { world: meta.name });
    }
    var portals = [];
    EQ.neighbors(result.world).forEach(function (n) {
      n.doors.forEach(function (door) {
        portals.push({ word: door, world: n.world, name: n.name, d_fwd: n.d_fwd, d_back: n.d_back });
      });
    });
    if (result.healing && (result.healStage || 1) >= P.HEAL_STAGES && meta.next && Str.worlds[meta.next]) {
      var nxt = Str.worlds[meta.next];
      (nxt.doors || []).slice(0, 2).forEach(function (door) {
        portals.push({ word: door, world: meta.next, name: nxt.name, d_fwd: 1, d_back: 2 });
      });
    }
    return {
      world: result.world,
      worldName: meta.name,
      role: meta.role,
      atmosphere: atmosphere,
      lens: meta.lens,
      trail: result.trail.slice(),
      trailText: trailText(result.trail),
      moveLine: moveLine,
      portals: portals
    };
  }

  function applyWorld(result, session, opts) {
    var hits = EQ.detectDoorways(opts.text || "");
    // While a healing world is open, a time word such as "today" is a when,
    // not a doorway out of the restored distinction.
    if (!opts.clickWord && session.healActive) {
      hits = hits.filter(function (h) { return Str.identity.timeWords.indexOf(h.word) < 0; });
    }
    var move = EQ.navigateWorld({
      from: session.world || P.START_WORLD,
      hits: hits,
      clickWord: opts.clickWord || null,
      zone: result.zone,
      S: result.S,
      guardMode: result.guard.mode,
      stage: result.stage,
      clear: result.zone <= 2 && result.S <= P.CLEAR_S_MAX && !result.guard.badEnv
    });
    var trail = (session.trail || [P.START_WORLD]).slice();
    if (move.to !== trail[trail.length - 1]) trail.push(move.to);
    result.move = move;
    result.world = move.to;
    result.trail = trail;
    result.paid = EQ.r2((session.paid || 0) + move.d_fwd);
    result.hits = hits;
    var view = worldView(result);
    result.worldName = view.worldName;
    result.worldRole = view.role;
    result.atmosphere = view.atmosphere;
    result.lens = view.lens;
    result.trailText = view.trailText;
    result.moveLine = view.moveLine;
    result.portals = view.portals;
  }

  /** Click a doorway word after an Update. Does not re-read the text box. */
  function clickDoor(session, last, word) {
    if (!last || last.crisis || last.empty) return last;
    session = session || createSession();
    var result = {};
    Object.keys(last).forEach(function (k) { result[k] = last[k]; });
    applyWorld(result, session, { text: "", clickWord: word });
    var next = {};
    Object.keys(session).forEach(function (k) { next[k] = session[k]; });
    next.world = result.world;
    next.trail = result.trail;
    next.paid = result.paid;
    next.lastMove = result.move;
    next.f = session.f;
    next.boundSigma = session.boundSigma;
    next.reset = session.reset || idleReset();
    next.healStage = result.healStage || session.healStage || 1;
    next.healActive = !!result.healing && result.world === last.world;
    result.healing = next.healActive;
    var view = worldView(result);
    result.worldName = view.worldName;
    result.worldRole = view.role;
    result.atmosphere = view.atmosphere;
    result.lens = view.lens;
    result.trailText = view.trailText;
    result.moveLine = view.moveLine;
    result.portals = view.portals;
    result.session = next;
    result.f = next.f;
    result.boundSigma = next.boundSigma;
    return result;
  }

  function copySession(session) {
    var next = {};
    Object.keys(session).forEach(function (k) { next[k] = session[k]; });
    next.reset = {};
    Object.keys(session.reset || idleReset()).forEach(function (k) { next.reset[k] = session.reset[k]; });
    return next;
  }

  function resetView(session, last) {
    var R = Str.reset;
    var st = session.reset || idleReset();
    var view = {
      session: session,
      active: st.active,
      step: st.step,
      stopped: st.stopped,
      title: "",
      body: "",
      note: "",
      didStep1: !!st.didStep1,
      askSteadier: st.step === 1 && st.didStep1 && st.steadier == null && !st.stopped,
      showCount: st.step === 2,
      pauseSec: P.RESET_PAUSE_SEC,
      pauseDone: st.pauseDone,
      showFact: st.step === 3 && !st.stopped,
      factNote: st.factNote,
      suggest: !!(last && last.resetSuggest)
    };
    if (!st.active) {
      view.body = Str.ui.resetIdle;
      return view;
    }
    if (st.stopped) {
      view.title = R.step1Title;
      view.body = R.stopRest;
      return view;
    }
    if (st.step === 1) {
      view.title = R.step1Title;
      view.body = R.step1Body;
      view.note = R.step1Note;
    } else if (st.step === 2) {
      view.title = R.step2Title;
      view.body = R.step2Body;
      view.note = R.step2Note;
    } else if (st.step === 3) {
      view.title = R.step3Title;
      view.body = R.step3Body;
      view.note = R.step3Note;
    }
    return view;
  }

  /** Start the guided Reset sequence at step 1. */
  function resetStart(session, last) {
    session = copySession(session || createSession());
    session.reset = idleReset();
    session.reset.active = true;
    session.reset.step = 1;
    return resetView(session, last);
  }

  /** After step 1, record whether load is still at or above r. */
  function resetAfterStep1(session, last) {
    session = copySession(session);
    var S = last && typeof last.S === "number" ? last.S : 0;
    session.reset.loadAfter1 = EQ.resetLoadAfterStep1(S);
    session.reset.step = 1;
    session.reset.didStep1 = true;
    session.reset.steadier = null;
    return resetView(session, last);
  }

  /**
   * Stop-at-step-1 rule: if the person is not steadier, or load is still >= r,
   * rest in Still Harbor and do not open steps 2 or 3.
   */
  function resetSteadier(session, last, yes) {
    session = copySession(session);
    var load = session.reset.loadAfter1;
    if (load == null) load = EQ.resetLoadAfterStep1(last && last.S);
    session.reset.loadAfter1 = load;
    session.reset.steadier = !!yes;
    var stillHigh = load >= P.R_CEILING;
    if (!yes || stillHigh) {
      session.reset.stopped = true;
      session.reset.step = 1;
      session.world = "stillHarbor";
      var trail = (session.trail || [P.START_WORLD]).slice();
      if (trail[trail.length - 1] !== "stillHarbor") trail.push("stillHarbor");
      session.trail = trail;
    } else {
      session.reset.step = 2;
      session.reset.pauseDone = false;
    }
    return resetView(session, last);
  }

  /** Mark the optional 5-second pause as finished. The UI starts the count. */
  function resetPauseDone(session, last) {
    session = copySession(session);
    if (session.reset.step === 2) session.reset.pauseDone = true;
    return resetView(session, last);
  }

  /** Leave step 2 only after the pause, then cut striving friction f. */
  function resetFinishStep2(session, last) {
    session = copySession(session);
    if (session.reset.step !== 2 || !session.reset.pauseDone) return resetView(session, last);
    session.f = EQ.cutFriction(session.f);
    session.reset.step = 3;
    return resetView(session, last);
  }

  /** Check a step-3 fact against the safe-word filter and the flag lists. */
  function resetCheckFact(session, last, text, triggers) {
    session = copySession(session);
    var raw = String(text || "").trim();
    if (!raw) {
      session.reset.factNote = Str.reset.factEmpty;
      return resetView(session, last);
    }
    var e = (last && last.e) || session.e;
    var L = (last && last.L) || 0;
    var filtered = EQ.filterText(raw, e, EQ.parseTriggers(triggers), L);
    var flag = EQ.flagResetFact(raw);
    session.reset.fact = filtered.text;
    session.reset.flags = flag;
    if (flag.flagged) {
      session.reset.factNote = fill(Str.reset.factFlag, {
        kind: Str.reset.kinds[flag.kind],
        word: flag.word,
        suggest: Str.reset.suggests[flag.kind]
      });
    } else {
      session.reset.factNote = Str.reset.factOk;
      session.boundSigma = EQ.loosenBound(session.boundSigma);
    }
    return resetView(session, last);
  }

  var GOV = {
    createSession: createSession,
    zoneOf: zoneOf,
    guard: guard,
    stageOf: stageOf,
    update: update,
    clickDoor: clickDoor,
    resetStart: resetStart,
    resetAfterStep1: resetAfterStep1,
    resetSteadier: resetSteadier,
    resetPauseDone: resetPauseDone,
    resetFinishStep2: resetFinishStep2,
    resetCheckFact: resetCheckFact,
    resetView: resetView,
    fill: fill
  };

  if (typeof module !== "undefined" && module.exports) module.exports = GOV;
  root.SL_GOV = GOV;
})(typeof self !== "undefined" ? self : this);
