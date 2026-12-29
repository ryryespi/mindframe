/* apps/safe-lexicon/strings.js
 * All display text, the 7-bucket safe lexicon, chaos exclusion list, swap map,
 * doorway rules, and framing templates. Edit wording here only.
 * Numbers live in params.js.
 */
(function (root) {
  "use strict";

  var S = {
    ui: {
      title: "Safe-Lexicon Congruence",
      lede: "A quiet practice page: write what is on your mind, then tap Update. Feeling and clean intent are separated, and the reply uses safer words.",
      banner: "Self-reflection and communication practice, not clinical trauma therapy. In crisis, call or text 988 (US) or 911.",
      inputLabel: "Your words",
      placeholder: "Write what you want to say, as you would actually say it.",
      unsafe: "Outer situation feels unsafe or unfair",
      triggersLabel: "Personal words to avoid",
      triggersPlaceholder: "comma-separated, e.g. failure, worthless",
      update: "Update",
      reset: "Start over",
      resetSeq: "Reset",
      copy: "Copy",
      copied: "Copied.",
      mathToggle: "Show the math",
      empty: "Write a few words, then tap Update.",
      privacy: "Nothing is read until you tap Update. Words stay on this page.",
      feelingHead: "Feeling channel",
      intentHead: "Clean intent",
      replyHead: "Safe-word reply",
      stageHead: "Scaffolding stage",
      activeHead: "Techniques still active",
      retiredHead: "Techniques retired",
      swapHead: "High-cost words swapped or blocked",
      noneSwaps: "No high-cost words needed a swap.",
      noneRetired: "None yet. Scaffolds stay while speech is still finding its feet.",
      noneActive: "None. You are in Freed Speech: mean what you say, and say what you mean.",
      crisis: "This is a lot. Please reach a person now. Call or text 988 (US), or call 911 if you are in immediate danger. This page will not compute a practice reply for crisis wording.",
      footer: "A conceptual practice sandbox from the MindFrame Safe-Lexicon Congruence Model. Not a diagnosis or treatment. All credit and glory to God.",
      researchLink: "Research note",
      homeLink: "MindFrame",
      worldHead: "Current world",
      trailHead: "World trail",
      doorsHead: "Doorway words",
      lensHead: "Safe-word lens",
      worldHint: "Tap a doorway word to move. Typing still waits for Update.",
      resetHead: "Reset sequence",
      resetSuggest: "The load is at the rest ceiling. A Reset can start with step 1, then rest if you do not feel steadier.",
      steadierAsk: "Do you feel steadier?",
      steadierYes: "Yes, steadier",
      steadierNo: "Not yet",
      stepDone: "I did this",
      startCount: "Start 5 seconds",
      continueStep: "Continue",
      checkFact: "Check this fact",
      factLabel: "One short, plain fact",
      factPlaceholder: "What you can or will do.",
      resetIdle: "Reset walks through three steps, one at a time. Nothing moves on until you press a button."
    },

    reset: {
      step1Title: "1. Physical Reset",
      step1Body: "Exhale longer than you inhale once, drop your shoulders, and feel your feet on the floor.",
      step1Note: "Restores capacity before you think.",
      step2Title: "2. Drop the Grip",
      step2Body: "Name the urge to fix, force, or win the moment, and do nothing about it for 5 seconds.",
      step2Note: "Cuts striving friction f.",
      step3Title: "3. Open Without Collapsing",
      step3Body: "State one short, plain fact about what you can or will do. No defending, no apologizing, no predicting their reaction.",
      step3Note: "Loosens boundary stiffness sigma without people-pleasing.",
      stopRest: "Step 1 did not bring the load down. Stop here and rest in Still Harbor. Steps 2 and 3 can wait.",
      counting: "Doing nothing about the urge: {{n}}",
      countDone: "The 5 seconds are done. Continue when you are ready.",
      factOk: "This stays with one plain fact.",
      factFlag: "This line still {{kind}}: “{{word}}”. A plainer fact could be: {{suggest}}",
      factEmpty: "Write one short fact, then check it.",
      kinds: {
        defend: "defends",
        apologize: "apologizes",
        predict: "predicts a reaction"
      },
      suggests: {
        defend: "I can say what I need.",
        apologize: "I can name the next step.",
        predict: "I will do the next small thing."
      }
    },

    worlds: {
      clearGround: {
        name: "Clear Ground",
        role: "Anchor world",
        atmosphere: "You are on Clear Ground. Observable facts and the present moment can hold the next sentence. {{feelingBit}} {{intentBit}}",
        lens: "here, now, fact, clear, today",
        doors: ["here", "now", "fact", "clear", "today"]
      },
      mirrorRoom: {
        name: "Mirror Room",
        role: "Pattern world",
        atmosphere: "You are in the Mirror Room. A loop can be noticed without blame. {{feelingBit}} {{intentBit}}",
        lens: "loop, replay, habit, echo, notice",
        doors: ["loop", "replay", "replaying", "looping", "habit", "echo", "notice"]
      },
      bridgeGarden: {
        name: "Bridge Garden",
        role: "Social-norms and forgiveness world",
        atmosphere: "You are in Bridge Garden. Grace, repair, and shared humanity can be chosen freely. Forgiveness is never the same as staying with harm. {{feelingBit}} {{intentBit}}",
        lens: "forgive, release, repair, honest, fair, human",
        doors: ["forgive", "release", "repair", "honest", "fair", "human"]
      },
      openRoad: {
        name: "Open Road",
        role: "Reposition and boundary world",
        atmosphere: "You are on Open Road. A boundary, a next step, or a request for help can be named plainly. {{feelingBit}} {{intentBit}}",
        lens: "boundary, protect, move, choose, one step, ask",
        doors: ["boundary", "protect", "move", "choose", "one step", "ask"]
      },
      stillHarbor: {
        name: "Still Harbor",
        role: "Rest and void-state world",
        atmosphere: "You are in Still Harbor. The load can pause here. Breathe, wait, and come back when there is enough room. {{feelingBit}} {{intentBit}}",
        lens: "breathe, pause, rest, stop, wait, enough",
        doors: ["breathe", "pause", "rest", "stop", "wait", "enough"]
      },
      directSky: {
        name: "Direct Sky",
        role: "Freed Speech world",
        atmosphere: "You are under Direct Sky. Technique can rest. Mean what you say, and say what you mean. {{feelingBit}} {{intentBit}}",
        lens: "direct, plain, steady, mean, true",
        doors: ["direct", "plain", "steady", "mean", "true"]
      }
    },

    movers: {
      fear: "afraid",
      sadness: "sad",
      anger: "angry",
      shame: "ashamed",
      calm: "calm",
      connection: "wanting to stay close",
      hope: "hopeful",
      rumination: "caught in replaying thoughts",
      avoidance: "wanting to pull away"
    },

    zones: {
      1: "Quiet Witness",
      2: "Gentle Mirror",
      3: "Congruence Bridge",
      4: "Rest / Circuit Breaker"
    },

    stages: {
      1: "Guided Doorway",
      2: "Light Nudge",
      3: "Plain Mirror",
      4: "Freed Speech"
    },

    techniques: {
      doorway: "Doorway split",
      feelingName: "Feeling name",
      patternName: "Pattern name",
      check: "Reality check",
      bridge: "Congruence bridge",
      fork: "Fork / choice",
      restCue: "Rest cue"
    },

    buckets: {
      Anchor: ["here", "now", "room", "today", "fact", "place", "time"],
      Feeling: ["afraid", "sad", "angry", "ashamed", "tired", "heavy", "hurt", "tense", "calm", "hopeful"],
      Pattern: ["replaying", "looping", "story", "maybe", "yet", "often", "guessing"],
      Check: ["check", "notice", "happened", "safe", "unfair", "need", "question"],
      Bridge: ["together", "both", "also", "next", "want", "need"],
      Fork: ["or", "choose", "pause", "continue", "leave", "wait"],
      Rest: ["rest", "breathe", "later", "enough", "slow", "988"]
    },

    chaos: {
      absolutist: ["always", "never", "everyone", "everybody", "no one", "nobody", "nothing", "everything", "completely", "totally"],
      labels: ["worthless", "failure", "idiot", "stupid", "useless", "loser"],
      contempt: ["pathetic", "disgusting", "hate myself"],
      coerce: ["just forgive", "stay anyway", "you owe them", "don't leave"]
    },

    swapMap: {
      always: "often",
      never: "not this time",
      everyone: "some people",
      everybody: "some people",
      "no one": "not many people right now",
      nobody: "not many people right now",
      nothing: "not much yet",
      everything: "a lot of this",
      worthless: "hurting",
      failure: "a hard result",
      idiot: "overwhelmed",
      stupid: "mixed up",
      useless: "worn down",
      loser: "having a hard day",
      "hate myself": "I am ashamed and tired",
      ruined: "badly hurt",
      should: "I want"
    },

    doorway: {
      feelingWords: [
        "afraid", "scared", "anxious", "worried", "panic", "fear",
        "sad", "unhappy", "cry", "lonely", "grief",
        "angry", "mad", "furious", "annoyed", "rage",
        "ashamed", "embarrassed", "guilty", "humiliated",
        "calm", "peaceful", "steady",
        "connected", "close", "together",
        "hope", "hopeful",
        "tired", "heavy", "hurt", "overwhelmed", "terrified", "hopeless", "furious"
      ],
      loopPhrases: [
        "over and over", "keep replaying", "can't stop thinking", "cannot stop thinking",
        "can't stop replaying", "what if", "they always", "i always", "i never", "everyone hates",
        "they meant", "they must think"
      ],
      intentLeads: ["can we", "could we", "please", "i need", "i want", "will you", "how do", "what time", "can you"],
      crisis: ["suicid", "kill myself", "end it all", "self-harm", "self harm", "hurt myself", "cut myself", "want to die", "better off dead", "end my life", "no reason to live"]
    },

    harmCues: [
      "unsafe", "not safe", "unfair", "yelled", "hit me", "threatened", "trapped",
      "afraid of him", "afraid of her", "afraid of them", "won't let me leave",
      "will not let me leave", "hurting me", "scared to go home"
    ],

    lexicon: {
      fear: ["afraid", "scared", "anxious", "worried", "panic", "fear", "terrified", "nervous", "not safe", "unsafe", "yelled", "threatened"],
      sadness: ["sad", "unhappy", "cry", "lonely", "grief", "hopeless", "miserable"],
      anger: ["angry", "mad", "furious", "annoyed", "rage", "hate"],
      shame: ["ashamed", "embarrassed", "guilty", "humiliated", "worthless", "failure"],
      calm: ["calm", "peaceful", "steady", "settled"],
      connection: ["connected", "close", "together", "friend", "love"],
      hope: ["hope", "hopeful", "maybe later", "looking forward"],
      rumination: ["replaying", "over and over", "can't stop thinking", "cannot stop thinking", "can't stop replaying", "looping", "what if", "keep thinking"],
      avoidance: ["avoid", "don't want to", "do not want to", "pull away", "shut down", "hide"]
    },

    templates: {
      feelingLine: "Feeling channel: {{feeling}}.",
      feelingQuiet: "Feeling channel: the words are fairly steady, with {{feeling}} in the background.",
      intentLine: "Clean intent: {{intent}}",
      intentNone: "Clean intent: no separate question or request stood out; the words themselves are the message.",
      witness: "I hear you. {{intentBit}} We can stay with what you actually said.",
      mirror: "You sound {{feeling}}. {{intentBit}} A plain next line could stay close to that need.",
      bridge: "The mind may be {{pattern}}. {{intentBit}} We can check one fact, then choose a small next step.",
      rest: "This is a heavy load. Rest comes first: pause, breathe out slowly, and come back later if you want. You do not have to solve it in this turn.",
      reposition: "The outer situation sounds unsafe or unfair. Your reading of that can stand. Lucid next steps: name a boundary, move toward an exit if you can, and reach an outside ally. Forgiveness, if it ever comes, is separate from staying or complying.",
      reframe: "This looks more like an inner loop than a settled outer fact. We can treat the harsh story as a maybe, and keep the clean need in view.",
      swapLine: "{{from}} → {{to}}",
      blockLine: "{{from}} (blocked; not repeated)",
      stageLine: "Stage {{n}}: {{name}}.",
      reentry: "Load rose, so a few scaffolds are back for this turn. That is allowed.",
      freed: "You are speaking clearly. The reply stays close to your own words.",
      mathHead: "Math (optional)",
      actLine: "The next small step is to ease {{act}}.",
      feelingBit: "The feeling channel still sounds {{feeling}}.",
      intentBit: "The clean intent remains: {{intent}}",
      movedBy: "The doorway word “{{word}}” moved you from {{from}} to {{to}}.",
      stayed: "You remain in {{world}}.",
      redirectedRest: "The load is at the rest ceiling, so the path turns gently into Still Harbor.",
      redirectedRoad: "The outer situation is marked unsafe or unfair, so the path turns gently onto Open Road. Forgiveness can wait.",
      redirectedSky: "Direct Sky opens when speech is clear. For now the path stays with a nearer world.",
      trailJoin: " -> "
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = S;
  root.SL_STRINGS = S;
})(typeof self !== "undefined" ? self : this);
