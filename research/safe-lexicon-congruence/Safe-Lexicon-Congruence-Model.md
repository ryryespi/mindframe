# The MindFrame Safe-Lexicon Congruence Model

### A dual-state, safe-word, and scaffolding model for self-reflection and communication practice

**Author:** Ryan Rey Espinosa  
**Date:** 28 December 2026  
**AI assistant:** Grok Bot (drafting, code, and research help; not a source of primary evidence)  
**Companion demo:** [`apps/safe-lexicon/`](../../apps/safe-lexicon/)

> **CONCEPTUAL MODEL AND PRACTICE TOOL.** This is not clinical trauma therapy, not psychotherapy, not a diagnosis, and not a validated treatment. It is a self-reflection and communication-practice model. It does not treat trauma, does not replace a clinician, and does not tell anyone to stay in harm. If you are in crisis in the United States, call or text **988**. If you are in immediate danger, call **911**.

<p class="dedication"><em>All credit and glory to God. I owe my knowledge to my Lord Jesus Christ.</em></p>

---

## Abstract

People often speak from a mixed stream: feeling, story, need, and habit of wording arrive together. When that stream is looping, harsh, or mismatched with the outer situation, a listener (or a later self) can miss the actual need, or can treat a real outer harm as if it were only an inner distortion.

This note specifies the **MindFrame Safe-Lexicon Congruence Model**. It keeps MindFrame’s nine movers as the inner state, pairs them with an observable shared-world anchor, and measures a congruence gap between inner load and outer cost. A pattern-and-threshold governor routes each reading into one of four zones. An anti-numbing guard refuses to “reframe away” a bad outer environment. A safe-word filter, drawn from WDual bounded branching, admits only a reversible seven-bucket vocabulary under a trauma-cost ceiling. A bidirectional input doorway separates an Emotional Channel from a Clean Intent Channel. Progressive scaffolding then retires techniques one by one as speech becomes clearer, so the person can mean what they say and say what they mean.

The model is a design specification with a working single-screen demo. Weights, thresholds, and lexicons are open and tunable. Nothing here is a measurement of a person.

---

## 0. Scope, stance, and what this is not

The model is for **self-reflection and communication practice**:

- looking at one’s own words,
- separating feeling from the factual need,
- choosing safer wording,
- noticing a loop,
- and, when the outer situation is unsafe or unfair, naming the need to reposition rather than to comply.

It is **not** clinical trauma therapy. Trauma-informed language in this note means only: do not flood; keep a cost ceiling; keep an exit; keep forgiveness separate from staying with harm; do not shame a person for needing a scaffold again when load spikes.

Carl Rogers’ congruence is used as a **communication ideal**: inner experience, awareness, and outward expression can be brought closer together. It is not used as a clinical protocol.

Active Inference is used as a **structural analogy**: an inner model and an outer observation can disagree, and the gap is a signal. This note does not claim a neural implementation.

CBT cognitive reappraisal and distortion detection are used as **practice moves** for inner loops (all-or-nothing wording, mind-reading, rumination). They are not used to deny outer facts.

Worthington’s REACH model is cited only to keep **forgiveness** as an optional later gift, never as a requirement to excuse harm or remain in it.

---

## 1. Dual state space

### 1.1 Inner movers

MindFrame’s nine core movers are the inner state:

\[
e_t = (e_{\text{fear}}, e_{\text{sadness}}, e_{\text{anger}}, e_{\text{shame}}, e_{\text{calm}}, e_{\text{connection}}, e_{\text{hope}}, e_{\text{rumination}}, e_{\text{avoidance}}) \in [0,1]^9.
\]

Hard movers (`fear`, `sadness`, `anger`, `shame`) and process movers (`rumination`, `avoidance`) rest at \(0\). Grounding movers (`calm`, `connection`, `hope`) rest at \(0.5\) and have home

\[
h_{\text{calm}} = h_{\text{connection}} = h_{\text{hope}} = 0.8,
\]

with every other home coordinate \(0\).

Words update the previous vector by a saturating read, then one MindFrame step:

\[
e_{t+1} = \operatorname{act}\bigl(\operatorname{clip}\bigl(e_t + a(e_t)\,(h - e_t) + b\, s(e_t)\bigr)\bigr).
\]

In this model, as in MindFrame’s master function:

- \(\operatorname{clip}\) keeps each coordinate in \([0,1]\);
- \(a(e) = \min(a_{\max}, a_0 + k\,\|e-h\|)\);
- \(s_j(e)\) is grounding pressure on hard and process movers above home;
- \(\operatorname{act}(\cdot)\) names the one small next action from the mover that moved most toward home. The stepped vector is the state; \(\operatorname{act}\) is the named practice, not a second hidden state.

### 1.2 Observable shared-world anchor \((x_0, F)\)

WDual’s human–AI packet begins with an anchor and shared rules \((x_0, G)\). Here the shared-world anchor is written \((x_0, F)\):

- \(x_0\) is the starting outer situation as the person can currently name it (place, people, the next needed act);
- \(F\) is the observable outer fact-set: what was said or done, whether the person marked “outer situation feels unsafe or unfair,” and any concrete need or question.

The inner vector is not allowed to overwrite \(F\). If the person marks the outer situation unsafe, that mark stays in \(F\) even if later wording becomes calmer.

### 1.3 Inner and outer distances, and the congruence gap

Define two scalar loads in \([0,1]\):

\[
d_{\text{inner}}(e_t) = \operatorname{clip}\bigl(\alpha_H \overline{e}_{\text{hard+process}} + \alpha_G (1 - \overline{e}_{\text{ground}})\bigr),
\]

\[
d_{\text{outer}}(F) = \operatorname{clip}\bigl(\beta_U U + \beta_H H(F) + \beta_N N(F)\bigr),
\]

where \(U \in \{0,1\}\) is the unsafe/unfair mark, \(H(F)\) is the strength of outer-harm cues, and \(N(F)\) is unmet concrete need.

The **congruence gap** is

\[
\Delta c_t = d_{\text{inner}}(e_t) - d_{\text{outer}}(F).
\]

- \(\Delta c_t > 0\): inner load exceeds the outer evidence currently on the table (possible inner distortion or unspoken load).
- \(\Delta c_t \approx 0\): inner report and outer cost agree.
- \(\Delta c_t < 0\): outer cost exceeds the inner report (possible numbing, minimization, or incomplete naming).

This \(\Delta c_t\) is the MindFrame–WDual cousin of WDual’s grounding error \(\Delta c = c_{\text{paid}} - c_{\lambda}\): a signed mismatch between an inner account and an outer cost. It is a practice signal, not a diagnosis of insight.

Rogers’ congruence, in this notation, is the practical aim of shrinking \(|\Delta c_t|\) **without** forcing \(d_{\text{inner}}\) down when \(d_{\text{outer}}\) is truly high.

---

## 2. Pattern and threshold governor

### 2.1 Loop Distortion Score

\[
S_t = w_1 R_t + w_2 |\Delta c_t| + w_3 L_t,
\]

with open weights \(w_1, w_2, w_3 \ge 0\) (defaults in the demo: \(0.40, 0.30, 0.30\)).

- \(R_t \in [0,1]\): loop / rumination score (the rumination mover, loop phrases such as “over and over,” and low uniqueness of wording).
- \(|\Delta c_t|\): absolute congruence gap.
- \(L_t \in [0,1]\): lexical and trauma-cost load of the raw wording (chaos-class hits, personal triggers, high-cost labels).

### 2.2 Open thresholds and four-zone routing

Thresholds are open and tunable, with the order

\[
\theta_{\text{notice}} < \theta_{\text{reframe}} < \theta_{\text{rest}} = r.
\]

\(r\) is the same rest / cost ceiling used by the safe-word filter (WDual’s human-authored stop ceiling). Defaults in the demo: \(0.22 < 0.42 < 0.72 = r\).

| Zone | Condition | Name | Practice move |
|---|---|---|---|
| 1 | \(S_t < \theta_{\text{notice}}\) | Quiet Witness | Stay with the words. Little or no technique. |
| 2 | \(\theta_{\text{notice}} \le S_t < \theta_{\text{reframe}}\) | Gentle Mirror | Name the feeling and the clean intent in plain language. |
| 3 | \(\theta_{\text{reframe}} \le S_t < \theta_{\text{rest}}\) | Congruence Bridge | Offer a reversible reframe of inner distortion, a check, and a fork. |
| 4 | \(S_t \ge \theta_{\text{rest}} = r\) | Rest / Circuit Breaker | Stop the technique stack. Rest, ground, and return later. |

Zone 4 is a circuit breaker, not a punishment. It follows WDual’s rest-state halt when paid cost approaches \(r\), and MindFrame’s Rest State: a pause between environments, not an empty void.

Routing diagram:

```
raw words
   │
   ▼
Input Doorway ──► E (feeling / load)     I (clean intent)
   │
   ▼
read e_t, step to e_{t+1}, form (x_0, F)
   │
   ▼
Δc_t , R_t , L_t  ──►  S_t
   │
   ├── S < θ_notice          → Zone 1 Quiet Witness
   ├── S < θ_reframe         → Zone 2 Gentle Mirror
   ├── S < θ_rest            → Zone 3 Congruence Bridge
   └── S ≥ r                 → Zone 4 Rest / Circuit Breaker
   │
   ▼
Bad-Environment Guard may override Reframe → Reposition
   │
   ▼
Safe-word filter under L_t + c(w | e_t, T_u) < r
   │
   ▼
Scaffolding stage chooses how much technique is still spoken
```

---

## 3. Anti-numbing Bad-Environment Guard

A low inner reading is not proof of safety. A calm sentence about an unsafe room can be freeze, loyalty, or habit. The guard therefore distinguishes two cases.

### 3.1 Inner distortion → Reframe

If the outer mark is **not** unsafe, harm cues are weak, and \(\Delta c_t\) is clearly positive (inner load above outer evidence), Zone 3 may offer a **Reframe**: treat the looping thought as a hypothesis, as in CBT cognitive reappraisal. Example practice: “The mind is replaying a hard story. The fact we can check is …”

### 3.2 Real outer harm → Reposition

If the person marks the outer situation unsafe or unfair, **or** harm cues are strong, and the gap is small or negative,

\[
|\Delta c_t| \le \varepsilon_{\text{cong}} \quad\text{or}\quad \Delta c_t < 0
\quad\text{with}\quad d_{\text{outer}}(F) \ge d_{\min},
\]

the model does **not** reframe the outer world away. It routes to **Reposition**:

- lucid steadiness (name what is happening without flooding);
- a boundary in plain words;
- exit steps that the person can actually take;
- outside allies (a person, a hotline, a safer room).

The unsafe mark itself is enough to prefer Reposition over Reframe. The model does not argue the person out of their own safety report.

### 3.3 Forgiveness is not compliance

Worthington’s REACH path (Recall, Empathize, Altruistic gift, Commit, Hold) may be a later, freely chosen practice for one’s own peace. In this model it is **strictly separate** from:

- excusing what happened,
- reconciling,
- or staying in a harmful environment.

If Reposition is active, the response may say that forgiveness can wait, and that leaving or getting help is not a failure of forgiveness.

---

## 4. Safe-word vocabulary filter and swap map

### 4.1 Admitted vocabulary

From WDual bounded branching: emit bits only at genuine forks; do not spend cost on forced or chaotic continuations. Here the “alphabet” of a reply is bounded:

\[
V_{\text{allowed}}(e_t, T_u) = \bigl(V_{\text{7-bucket}} \cup V_{\text{user-anchor}}\bigr) \setminus \bigl(V_{\text{chaos}} \cup T_u\bigr),
\]

subject to the trauma-cost ceiling

\[
L_t + c(w \mid e_t, T_u) < r.
\]

- \(V_{\text{7-bucket}}\): the seven reversible buckets below.
- \(V_{\text{user-anchor}}\): ordinary factual words from the person’s clean intent (names of tasks, times, questions) that are not in the exclusion sets.
- \(V_{\text{chaos}}\): chaos exclusion classes.
- \(T_u\): the person’s own trigger / avoid list, which always overrides admission.
- \(c(w \mid e_t, T_u)\): extra cost of emitting word \(w\) given current load and triggers.

If a candidate reply word fails admission or the ceiling, the swap map replaces it, or the word is blocked and named as blocked.

### 4.2 Seven reversible buckets

Each bucket is reversible: a later turn can leave it without penalty.

| Bucket | Role | Example safe words |
|---|---|---|
| Anchor | Shared world \((x_0, F)\) | here, now, room, today, fact |
| Feeling | Emotional Channel, named without flood | afraid, sad, angry, ashamed, tired, heavy |
| Pattern | Loop / distortion, as a hypothesis | replaying, looping, story, maybe, yet |
| Check | Reality check against \(F\) | check, notice, what happened, is it safe |
| Bridge | Congruence move | together, both, and also, next |
| Fork | Genuine choice (WDual \(\delta\)) | or, choose, pause, continue, leave |
| Rest | Circuit breaker and return | rest, breathe, later, enough, 988 |

### 4.3 Chaos exclusion classes

\(V_{\text{chaos}}\) includes, as classes rather than as a moral list:

- absolutist flood: always, never, everyone, no one, nothing, everything (when used as total claims);
- global self-labels: worthless, failure, idiot (as identity sentences);
- contempt and dehumanizing insult;
- coercive stay-and-comply wording aimed at a person in harm;
- crisis-command wording (handled by the 988/911 path, not by a practice reply).

### 4.4 Personal trigger override \(T_u\)

The field “Personal words to avoid” is \(T_u\). Any token in \(T_u\) is excluded even if it would otherwise be ordinary. The swap map may offer a softer stand-in; if none exists, the word is blocked and the reply does not repeat it.

### 4.5 Concrete swap map

| High-cost / excluded | Safer swap | Bucket after swap |
|---|---|---|
| always | often, this time | Pattern |
| never | not this time, not yet | Pattern |
| everyone | some people, this person | Check |
| no one / nobody | not many people right now | Check |
| nothing | not much yet | Pattern |
| everything | a lot of this | Pattern |
| worthless | hurting, worn down | Feeling |
| failure | a hard result | Check |
| idiot / stupid | overwhelmed, mixed up | Feeling |
| hate myself | I am ashamed and tired | Feeling |
| ruined | badly hurt, not finished | Check |
| should (as a whip) | I want, I need | Bridge |
| they always meant | I am guessing they meant | Pattern |

### 4.6 Filter routing

```
token w
  ├─ in T_u?                  → block or swap; never echo
  ├─ in V_chaos?              → swap map
  ├─ L_t + c(w|e,T_u) ≥ r ?   → swap or drop; prefer Rest words
  └─ else                     → admit if in V_7-bucket ∪ V_user-anchor
                                 or if it is clean-intent fact
```

---

## 5. Bidirectional input word-doorway

Raw human language is split before reasoning:

\[
\text{Door}(\text{text}) = (E, I).
\]

**Emotional Channel \(E\)** keeps tone, feeling words, intensifiers, and load. \(E\) sets:

- the mover read that feeds \(e_t\);
- the Rest ceiling (high load can force Zone 4 even if the factual question is simple);
- which Feeling-bucket words the reply may use.

**Clean Intent Channel \(I\)** is the factual need or question after feeling-flood, chaos wording, and self-attack are lifted off. \(I\) is what reasoning is allowed to answer.

Example:

- Raw: “I am so stupid, I always ruin everything. Can we move the meeting to Friday?”
- \(E\): shame and self-attack, high load, “always / everything.”
- \(I\): “Can we move the meeting to Friday?”

The doorway is bidirectional in the WDual sense: Human → model supplies \((x_0, F)\), the mark \(U\), the ceiling \(r\), and \(T_u\); model → Human returns feeling named, clean intent restated, genuine forks, and any swaps. Tone is honored in \(E\) and is not treated as noise to be deleted from the person. It is only kept from hijacking \(I\).

---

## 6. Progressive scaffolding decay

Techniques are scaffolds, not a permanent dialect. Each technique \(k\) has a weight \(\sigma_k \in [0,1]\). High \(\sigma_k\) means the technique is spoken in the reply. Low \(\sigma_k\) means it has retired.

Four stages:

| Stage | Name | What is still spoken |
|---|---|---|
| 1 | Guided Doorway | Full split of \(E\) and \(I\), named buckets, explicit swaps |
| 2 | Light Nudge | Feeling + intent, light pattern hint, swaps if needed |
| 3 | Plain Mirror | Short feeling line and the clean intent |
| 4 | Freed Speech | Restate the person’s clear meaning; techniques silent |

Decay rule (demo defaults): after a clear turn (Zone 1 or a calm Zone 2, clean intent present, no ceiling breach), each active \(\sigma_k\) falls by \(\delta_{\downarrow}\). When \(\sigma_k\) drops below the retire cut, that technique is listed as retired. Mastery is one-by-one: doorway framing retires first, then pattern lecture, then explicit check, then the last nudge.

**Re-entry** is temporary and non-shaming. If load spikes (Zone 3 or 4, or \(S_t\) jumps by more than the re-entry gap), retired techniques return for that turn. The reply does not scold the person for needing them.

The aim of Stage 4 is ordinary speech: mean what you say, and say what you mean.

---

## 7. Word-driven world navigation

WDual treats a shared world as a graph: an anchor \(x_0\), genuine forks, and asymmetric costs \(d_{\mathrm{fwd}}\) and \(d_{\mathrm{back}}\). This model uses that shape for **psychological worlds** the practice page constructs. The worlds are named rooms for attention, not diagnoses and not simulated physics.

| World | Role | Example doorway words |
|---|---|---|
| Clear Ground | Anchor: facts and the present moment | here, now, fact, clear, today |
| Mirror Room | Pattern: notice a loop without self-blame | loop, replay, habit, echo, notice |
| Bridge Garden | Grace, repair, shared humanity | forgive, release, repair, honest, fair, human |
| Open Road | Reposition and boundary | boundary, protect, move, choose, one step, ask |
| Still Harbor | Rest ceiling \(r\) and grounding | breathe, pause, rest, stop, wait, enough |
| Direct Sky | Freed Speech: raw words match intent | direct, plain, steady, mean, true |

A doorway word \(w\) is a bounded graph transition:

\[
x_{t+1} = \delta(x_t, w),\qquad d_{\mathrm{fwd}}(x_t, x_{t+1}) \;\text{may differ from}\; d_{\mathrm{back}}(x_{t+1}, x_t).
\]

Two honest ways to take the step, both on one screen:

1. **Typed + Update.** Doorway words in the raw text, together with the governor zone and the Bad-Environment / Rest-State guards, choose the next world. Nothing moves while the person is still typing.
2. **Tapped doorway.** After an Update, neighboring doorway words appear as chips. A tap is an explicit fork, like WDual’s \(\delta\).

Guardrails stay in force. If \(S_t \ge r\), the path turns to Still Harbor. If the outer situation is unsafe or unfair, a jump toward forgiveness is redirected to Open Road: forgiveness stays separate from compliance with harm. Direct Sky opens through clarity or its doorway words, and still yields to the rest ceiling.

The page shows a plain World Trail, the current world’s atmosphere, its safe-word lens, and the doorway that caused the move. Coordinates, \(d_{\mathrm{fwd}}\), \(d_{\mathrm{back}}\), \(S_t\), and \(\sigma_k\) stay behind **Show the math**.

### Reset sequence

Ryan’s Reset sequence runs in order \(1 \to 2 \to 3\):

1. **Physical Reset.** Exhale longer than you inhale once, drop your shoulders, and feel your feet on the floor. (Restores capacity before you think.)
2. **Drop the Grip.** Name the urge to fix, force, or win the moment, and do nothing about it for 5 seconds. (Cuts striving friction \(f\).)
3. **Open Without Collapsing.** State one short, plain fact about what you can or will do. No defending, no apologizing, no predicting their reaction. (Loosens boundary stiffness \(\sigma\) without people-pleasing.)

Mapping to the model:

- Step 1 restores capacity. In the demo, load falls by a fixed drop. If the person does not feel steadier, **or** load is still at or above the Rest ceiling \(r\), the sequence stops and routes to Still Harbor. Steps 2 and 3 wait.
- Step 2 cuts striving friction \(f\).
- Step 3 loosens boundary stiffness \(\sigma\), with a floor so the loosening does not collapse into people-pleasing. The typed fact is checked by the safe-word filter. Defending, apologizing, or predicting words are flagged in plain language.

The page walks the steps one at a time. Nothing auto-advances except an optional visible 5-second count in step 2 that the person starts. When the governor is already in the Rest zone, the page suggests Reset and still honors the stop-at-step-1 rule. How \(f\) and \(\sigma\) change stays behind **Show the math**. Boundary stiffness \(\sigma\) is not the scaffolding weight \(\sigma_k\).

Grounding, used as practice context rather than as a claim that this sequence has been tested as a package:

- Slow breathing with a longer exhale can lower arousal. Balban, Neri, Kogon, et al. (2023) found that brief structured respiration, especially exhale-focused cyclic sighing, improved mood and reduced physiological arousal relative to mindfulness meditation in a month-long randomized study (*Cell Reports Medicine*).
- Step 2 is close to ACT urge surfing and defusion: notice the urge and do not have to act on it (Bowen & Marlatt, 2009; Masuda, Hayes, Sackett & Twohig, 2004).
- Step 3 is close to assertive communication: a short, plain statement of what one can or will do, without defending, apologizing as collapse, or predicting the other person’s reaction (Speed, Goldstein & Goldfried, 2018).

### Identity-defining language, passing language, and three layers

Identity-defining language gets written into who you are. In this note that write is the quotient \(\sim\): a line that collapses a moment into a self. Passing language is the inner stream \(Y\): words that can move through without becoming a verdict.

Five markers separate the two:

| Marker | Identity-defining | Passing |
|---|---|---|
| Verb | “I am” plus a noun or trait (“I am stupid”) | a doing or feeling verb (“I messed up”, “I feel stupid”) |
| Time | no time, or always / never / forever | a when: today, this morning, right now |
| Scope | global: everything, everyone, nothing | specific: this task, that conversation |
| Source | showed up on its own under stress | chosen on purpose from values |
| Direction | prescribes who you must be | describes what happened |

**Write rule.** A sentence may enter identity only if it is chosen, value-based, and something you would say about someone you love. Healthy chosen identity statements — “I’m someone who repairs”, “I am loved by God”, “I keep my word” — are protected, not flagged.

**Self-check.** Did I choose this, or did it just show up? Is there a when in it? If not, add one. Is this about what I did, or what I am?

**Rewrites.** “I’m a failure.” becomes “I failed at this today.” “Nobody ever listens to me.” becomes “I didn’t feel heard in that meeting.” “I’m broken.” becomes “I’m having the thought that I’m broken, and I’m tired right now.”

Three layers sit beside the markers:

- **World \(F\)**: facts that can be checked.
- **Perception**: the mind’s model or guess of the world. It can be wrong. The congruence gap \(\Delta c_t\) is the local measure of that mismatch.
- **Conscious experience**: what it is like. As a report, it is always true.

“I feel worthless” is experience: honor it, never argue. “I am worthless” is a perception claim about the world: test it against facts. Identity statements are chosen. The rules are: honor experience statements, test perception statements, choose identity statements. False inner dialogue is often perception disguised as experience, then written into identity.

The demo classifies each typed sentence on Update and shows the three questions on the same screen. Marker scores stay behind **Show the math**.

Grounding, with an honest limit: ACT distinguishes fusion with a conceptualized self from defusion and self-as-context (Hayes, Strosahl & Wilson, 2012; Hayes et al., 2006). Vygotsky treats inner speech as internalized verbal thought, not as a finished identity (Vygotsky, 1986). McAdams and McLean describe narrative identity as an evolving life story, not a single harsh label (McAdams & McLean, 2013). Seth’s predictive-processing account treats perception as a best guess tied to the world, which can miss (Seth, 2021). None of this explains why conscious experience exists.

### Fake Narratives and Evolving Healing Worlds

A **fake narrative** is a false identity write into \(\sim\): a non-injective merge of states that should stay distinct. One mistake is written as a whole self. One loss is written as every future bond. The demo notices seven such merges and routes each to a healing world. This is a practice map, not a diagnosis.

| Narrative | Merge | Healing world |
|---|---|---|
| Defectiveness: “Something is wrong with me” | a mistake with who you are | Repair Workshop |
| Abandonment: “Everyone leaves” | one past loss with all future relationships | Bridge Garden |
| Mistrust: “People will hurt me” | harmful people with all people | Open Road |
| Failure: “I always fail” | attempts with a final verdict | Practice Field |
| Unrelenting standards: “I’m only worth what I achieve” | worth with output | Still Harbor |
| Subjugation: “My needs don’t matter” | others’ needs with erasing your own | Open Road |
| Learned helplessness: “Nothing I do changes anything” | past powerlessness with present choice | Clear Ground |

The anti-numbing guard runs first. If the outer situation is marked unsafe, a mistrust line is treated as accurate, not fake. Rest ceiling \(r\) still sends overload to Still Harbor. Experience statements are honored.

**World-evolution rule.** Each healing world has three stages. The atmosphere changes as the restored distinction is shown across turns: \(\lvert \Delta c_t \rvert\) falls, or the person’s rewrite passes the passing-language or chosen-identity check. A fully evolved world connects onward. All routes may lead to Direct Sky.

Grounding: Young, Klosko, and Weishaar (2003) describe early maladaptive schemas, including defectiveness, abandonment, mistrust, failure, unrelenting standards, and subjugation. Maier and Seligman (2016) revisit learned helplessness and argue that passivity under prolonged aversive events is a default response, while control is what gets learned. The demo uses those names as language patterns only.

---

## 8. End-to-end update (demo contract)

One press of **Update** runs:

1. Crisis wording → only the 988/911 box; nothing else is computed.
2. Doorway → \((E, I)\).
3. Read movers from \(E\) and prior \(e\); take one MindFrame step.
4. Build \(F\) from clean intent, harm cues, and the unsafe checkbox.
5. Compute \(d_{\text{inner}}\), \(d_{\text{outer}}\), \(\Delta c_t\), \(R_t\), \(L_t\), \(S_t\).
6. Route the zone; apply the Bad-Environment Guard.
7. Notice a fake narrative, unless rest or an unsafe outer mark already claimed the turn; route to the healing world and update its stage.
8. Filter reply wording through \(V_{\text{allowed}}\) and the cost ceiling.
9. Update scaffolding \(\sigma_k\); compose plain warm sentences from the actual results.
10. Show math only if **Show the math** is on.

Output never updates while typing. Session state (movers, scaffolding, turn count) stays in the page until **Reset**.

---

## 9. Demo mapping

The single-screen demo in `apps/safe-lexicon/` implements this note directly:

- `strings.js` — display text, seven-bucket lexicon, chaos list, swap map, doorway rules, framing templates;
- `params.js` — weights, thresholds, ceilings, decay rates;
- `equations.js` — pure dual-state, doorway, filter, and score functions;
- `governor.js` — zones, anti-numbing guard, scaffolding, composition.

The page is a practice sandbox. It is not a clinic, not a crisis service, and not a substitute for a trusted person.

---

## 10. Evidence posture

| Claim | Posture |
|---|---|
| Nine movers as a compact distress/recovery set | Design choice grounded in the MindFrame mover table (Barlow; Beck; Kim; Zaccaro; Holt-Lunstad; Snyder; Aldao; Nolen-Hoeksema; Bond; Gillanders) |
| Congruence as alignment of inner experience and expression | Rogers (1957, 1961), used as a communication ideal |
| Inner model vs outer observation gap | Active Inference / predictive processing as structural analogy (Friston); WDual \(\Delta c\) as the local formal cousin |
| Reappraisal and distortion checks | Beck; Burns; Gross — practice moves, not outcome claims |
| Grounding, cost ceiling, exit | Trauma-informed practice principles (safety, choice, collaboration); Rest State |
| Forgiveness separate from reconciliation and safety | Worthington REACH; MindFrame forgiveness notes |
| Bounded reversible vocabulary and stop ceiling | WDual formal foundations (Cost, Search, Trace; packet \(\Pi\); ceiling \(r\)) |
| Scaffolding that fades | Instructional fading as a design analogy; not a tested curriculum |
| Reset sequence: longer exhale, urge pause, plain fact | Balban et al. 2023; Bowen & Marlatt 2009; Masuda et al. 2004; Speed et al. 2018 — practice context, not a tested package |
| Identity vs passing language; experience / perception / identity | Hayes et al. 2006; Hayes, Strosahl & Wilson 2012; Vygotsky 1986; McAdams & McLean 2013; Seth 2021 — practice map, not a theory of why experience exists |
| Fake narratives as non-injective identity merges | Young, Klosko & Weishaar 2003; Maier & Seligman 2016 — language map, not a clinical assessment |

All numbers in the demo are **open design choices**.

---

## 11. Acknowledgements

All credit and glory to God. I owe my knowledge to my Lord Jesus Christ.

The author thanks **Grok Bot**, an AI assistant that helped with drafting, code, and research for this note. Grok Bot is not a source of primary evidence and is not a co-author of the model.

Grounded sources drawn on:

- Carl Rogers, congruence of inner experience, awareness, and expression.
- Active Inference / predictive processing, as a structural analogy for inner–outer gap.
- CBT cognitive reappraisal and distortion detection (Beck; Burns; Gross).
- Trauma-informed grounding: safety, cost ceiling, exit, and non-flooding.
- Everett L. Worthington Jr., the REACH forgiveness model, kept separate from compliance with harm.
- Ryan Rey Espinosa, MindFrame formal foundations (nine movers, master step, Rest State) and WDual formal foundations (asymmetric cost, rest-state search, bounded branching trace, grounding gap \(\Delta c\), human-authored ceiling \(r\), bidirectional packet).
- Reset-sequence practice context: Balban et al. (2023) cyclic sighing; Bowen & Marlatt (2009) urge surfing; Masuda, Hayes, Sackett & Twohig (2004) cognitive defusion; Speed, Goldstein & Goldfried (2018) assertive communication.
- Identity and layers: Hayes et al. (2006) and Hayes, Strosahl & Wilson (2012) on fusion, defusion, and self-as-context; Vygotsky (1986) on inner speech; McAdams & McLean (2013) on narrative identity; Seth (2021) on perception as predictive best guess.
- Fake narratives: Young, Klosko & Weishaar (2003) schema themes; Maier & Seligman (2016) learned helplessness at fifty.

---

## References

- Beck, A. T. (1976). *Cognitive therapy and the emotional disorders.* International Universities Press.
- Burns, D. D. (1980). *Feeling good: The new mood therapy.* William Morrow.
- Espinosa, R. R. (2026). *MindFrame: A Master-Function Model for Grounded Reflection, Inner Peace, and Forgiveness.* MindFrame repository papers.
- Espinosa, R. R. (2026). *Minimal Asymmetric State Worlds, Fictional Symmetry, and Optimal Branching-Trace Communication for Multi-Agent AI* (WDual formal foundations). MindFrame research note / Drive manuscript.
- Espinosa, R. R. (2026). *The Rest State: A Portal Between Environments.* MindFrame.
- Friston, K. (2010). The free-energy principle: a unified brain theory? *Nature Reviews Neuroscience, 11*(2), 127–138.
- Gross, J. J. (1998). The emerging field of emotion regulation. *Review of General Psychology, 2*(3), 271–299.
- Rogers, C. R. (1957). The necessary and sufficient conditions of therapeutic personality change. *Journal of Consulting Psychology, 21*(2), 95–103.
- Rogers, C. R. (1961). *On becoming a person.* Houghton Mifflin.
- Balban, M. Y., Neri, E., Kogon, M. M., Weed, L., Nouriani, B., Jo, B., Holl, G., Zeitzer, J. M., Spiegel, D., & Huberman, A. D. (2023). Brief structured respiration practices enhance mood and reduce physiological arousal. *Cell Reports Medicine, 4*(1), 100895. https://doi.org/10.1016/j.xcrm.2022.100895
- Bowen, S., & Marlatt, A. (2009). Surfing the urge: Brief mindfulness-based intervention for college student smokers. *Psychology of Addictive Behaviors, 23*(4), 666–671. https://doi.org/10.1037/a0017127
- Masuda, A., Hayes, S. C., Sackett, C. F., & Twohig, M. P. (2004). Cognitive defusion and self-relevant negative thoughts: Examining the impact of a ninety year old technique. *Behaviour Research and Therapy, 42*(4), 477–485. https://doi.org/10.1016/j.brat.2003.10.008
- Speed, B. C., Goldstein, B. L., & Goldfried, M. R. (2018). Assertiveness training: A forgotten evidence-based treatment. *Clinical Psychology: Science and Practice, 25*(1), e12216. https://doi.org/10.1111/cpsp.12216
- Hayes, S. C., Luoma, J. B., Bond, F. W., Masuda, A., & Lillis, J. (2006). Acceptance and commitment therapy: Model, processes and outcomes. *Behaviour Research and Therapy, 44*(1), 1–25. https://doi.org/10.1016/j.brat.2005.06.006
- Hayes, S. C., Strosahl, K. D., & Wilson, K. G. (2012). *Acceptance and commitment therapy: The process and practice of mindful change* (2nd ed.). Guilford Press.
- McAdams, D. P., & McLean, K. C. (2013). Narrative identity. *Current Directions in Psychological Science, 22*(3), 233–238. https://doi.org/10.1177/0963721413475622
- Seth, A. (2021). *Being you: A new science of consciousness.* Dutton.
- Vygotsky, L. S. (1986). *Thought and language* (A. Kozulin, Ed.). MIT Press.
- Maier, S. F., & Seligman, M. E. P. (2016). Learned helplessness at fifty: Insights from neuroscience. *Psychological Review, 123*(4), 349–367. https://doi.org/10.1037/rev0000033
- Worthington, E. L., Jr. (2006). *Forgiveness and reconciliation: Theory and application.* Routledge.
- Young, J. E., Klosko, J. S., & Weishaar, M. E. (2003). *Schema therapy: A practitioner’s guide.* Guilford Press.
- Grok Bot (2026). AI assistant credited for drafting, code, and research help on this note.

MindFrame mover sources used as background for the nine-state inner space are the same verified table given in the repository README (Barlow, Allen & Choate, 2004; Beck et al., 1985; Kim, Thibodeau & Jorgensen, 2011; Zaccaro et al., 2018; Holt-Lunstad, Smith & Layton, 2010; Snyder, 2002; Aldao, Nolen-Hoeksema & Schweizer, 2010; Nolen-Hoeksema, Wisco & Lyubomirsky, 2008; Bond et al., 2011; Gillanders et al., 2014).
