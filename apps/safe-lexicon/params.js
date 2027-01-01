/* apps/safe-lexicon/params.js
 * Every tunable equation variable, weight, threshold, cost ceiling, and
 * scaffolding decay rate for the Safe-Lexicon Congruence demo.
 * Display words live in strings.js. Pure math lives in equations.js / governor.js.
 * All numbers are open design choices, not validated measurements.
 */
(function (root) {
  "use strict";

  var P = {
    // ----- Nine movers (MindFrame) -----
    NAMES: ["fear", "sadness", "anger", "shame", "calm", "connection", "hope", "rumination", "avoidance"],
    HARD: ["fear", "sadness", "anger", "shame"],
    GROUND: ["calm", "connection", "hope"],
    PROCESS: ["rumination", "avoidance"],
    REST_GROUND: 0.5,
    HOME: { fear: 0, sadness: 0, anger: 0, shame: 0, calm: 0.8, connection: 0.8, hope: 0.8, rumination: 0, avoidance: 0 },

    // ----- Step: e' = clip(e + a(e)(h - e) + b s(e)) -----
    A0: 0.20,
    K_DIST: 0.05,
    A_MAX: 0.25,
    B: 0.10,
    // Grounding pressure weights W_gj (negative = dampen). Same signs as MindFrame.
    EDGES: [
      ["calm", "fear", -0.5], ["calm", "anger", -0.4], ["calm", "rumination", -0.3],
      ["connection", "shame", -0.5], ["connection", "sadness", -0.4],
      ["hope", "sadness", -0.5], ["hope", "avoidance", -0.3]
    ],

    // Word-read saturation: n = 1 - e^(-raw)
    CUE_RATE: 0.7,
    SESSION_MIX: 0.82, // how much of the new reading replaces the prior vector

    // ----- Distances and congruence gap -----
    INNER_HARD_W: 0.62,
    INNER_GROUND_W: 0.38,
    OUTER_UNSAFE_W: 0.72,
    OUTER_HARM_W: 0.55,
    OUTER_NEED_W: 0.18,
    CONG_EPS: 0.18,     // |Δc| ≤ this counts as "gap near 0"
    OUTER_MIN: 0.34,    // d_outer at or above this can count as a hard outer world

    // ----- Loop Distortion Score S_t = w1 R + w2 |Δc| + w3 L -----
    W1: 0.40,
    W2: 0.30,
    W3: 0.30,
    LOOP_RUM_W: 0.55,
    LOOP_PHRASE_W: 0.30,
    LOOP_REPEAT_W: 0.15,

    // ----- Thresholds: θ_notice < θ_reframe < θ_rest = r -----
    THETA_NOTICE: 0.22,
    THETA_REFRAME: 0.42,
    THETA_REST: 0.72,
    R_CEILING: 0.72,    // r, same value as θ_rest

    // ----- Lexical / trauma cost -----
    CHAOS_COST: 0.14,
    TRIGGER_COST: 0.28,
    LABEL_COST: 0.22,
    LOAD_FROM_HARD: 0.55,
    HARD_STACK_W: 0.45,

    // ----- Scaffolding σ_k ∈ [0, 1] -----
    TECHNIQUES: ["doorway", "feelingName", "patternName", "check", "bridge", "fork", "restCue"],
    SIGMA_START: 1,
    DECAY: 0.34,          // drop per clear turn on the current technique
    DECAY_ALL: 0.10,      // gentle drop on every technique each clear turn
    RETIRE_CUT: 0.34,     // σ below this counts as retired
    REENTRY: 0.72,        // restore toward this on a load spike
    REENTRY_GAP: 0.18,    // S jump that counts as a spike
    CLEAR_S_MAX: 0.36,    // S at or below this can count as a clear turn
    STAGE_CUTS: [0.78, 0.55, 0.32], // mean σ → stages 1..4

    // Harm-cue saturation
    HARM_RATE: 0.7,

    // ----- Word-driven worlds (WDual-style asymmetric graph) -----
    START_WORLD: "clearGround",
    WORLD_ORDER: ["clearGround", "mirrorRoom", "bridgeGarden", "openRoad", "stillHarbor", "directSky", "repairWorkshop", "practiceField"],
    // Coordinates: [anchor, loop, agency] in [0, 1], design choices only.
    WORLD_COORDS: {
      clearGround: [0.85, 0.10, 0.45],
      mirrorRoom: [0.40, 0.80, 0.35],
      bridgeGarden: [0.50, 0.30, 0.55],
      openRoad: [0.55, 0.25, 0.85],
      stillHarbor: [0.70, 0.15, 0.20],
      directSky: [0.75, 0.10, 0.70],
      repairWorkshop: [0.60, 0.35, 0.55],
      practiceField: [0.50, 0.30, 0.75]
    },
    // Neighbor edges with asymmetric forward/return costs.
    WORLD_EDGES: [
      { from: "clearGround", to: "mirrorRoom", d_fwd: 1, d_back: 2 },
      { from: "clearGround", to: "openRoad", d_fwd: 1, d_back: 2 },
      { from: "clearGround", to: "stillHarbor", d_fwd: 1, d_back: 2 },
      { from: "clearGround", to: "directSky", d_fwd: 2, d_back: 1 },
      { from: "clearGround", to: "bridgeGarden", d_fwd: 2, d_back: 1 },
      { from: "mirrorRoom", to: "bridgeGarden", d_fwd: 2, d_back: 1 },
      { from: "mirrorRoom", to: "stillHarbor", d_fwd: 1, d_back: 2 },
      { from: "bridgeGarden", to: "openRoad", d_fwd: 1, d_back: 2 },
      { from: "bridgeGarden", to: "clearGround", d_fwd: 1, d_back: 1 },
      { from: "openRoad", to: "stillHarbor", d_fwd: 1, d_back: 2 },
      { from: "openRoad", to: "clearGround", d_fwd: 2, d_back: 1 },
      { from: "stillHarbor", to: "clearGround", d_fwd: 2, d_back: 1 },
      { from: "stillHarbor", to: "directSky", d_fwd: 2, d_back: 1 },
      { from: "directSky", to: "clearGround", d_fwd: 1, d_back: 2 },
      { from: "directSky", to: "stillHarbor", d_fwd: 1, d_back: 2 },
      { from: "clearGround", to: "repairWorkshop", d_fwd: 1, d_back: 2 },
      { from: "repairWorkshop", to: "practiceField", d_fwd: 1, d_back: 2 },
      { from: "practiceField", to: "directSky", d_fwd: 2, d_back: 1 },
      { from: "repairWorkshop", to: "stillHarbor", d_fwd: 1, d_back: 2 },
      { from: "practiceField", to: "clearGround", d_fwd: 1, d_back: 1 },
      { from: "bridgeGarden", to: "directSky", d_fwd: 2, d_back: 1 },
      { from: "openRoad", to: "directSky", d_fwd: 2, d_back: 1 }
    ],

    // ----- Healing-world evolution: stage rises when the distinction is restored -----
    HEAL_STAGES: 3,
    HEAL_DELTA_DROP: 0.02,

    // ----- Reset sequence: pause, word flags, f and boundary-stiffness effects -----
    RESET_PAUSE_SEC: 5,
    RESET_F_START: 0.55,
    RESET_SIGMA_START: 0.62,
    RESET_STEP1_S_DROP: 0.16,     // capacity restored; load may fall below r
    RESET_F_CUT: 0.22,            // step 2 cuts striving friction f
    RESET_SIGMA_LOOSEN: 0.18,     // step 3 loosens boundary stiffness
    RESET_SIGMA_FLOOR: 0.28,      // do not collapse into people-pleasing
    RESET_FLAGS: {
      defend: ["because", "but actually", "that's not true", "that is not true", "you always", "i never said"],
      apologize: ["sorry", "i apologize", "apologies", "my fault", "forgive me"],
      predict: ["they'll think", "they will think", "they'll be", "they will be", "what if they", "you'll think"]
    },

    // ----- Identity vs passing markers: 1 = identity-defining, 0 = passing -----
    MARK_W: { verb: 0.28, time: 0.22, scope: 0.18, source: 0.16, direction: 0.16 },
    IDENTITY_CUT: 0.55
  };

  if (typeof module !== "undefined" && module.exports) module.exports = P;
  root.SL_PARAMS = P;
})(typeof self !== "undefined" ? self : this);
