/* apps/safe-lexicon/app.js
 * Single-screen UI. Output is written only when Update is pressed.
 * Typing, checkbox changes, and trigger edits do not compute a reply.
 */
(function () {
  "use strict";
  var Str = window.SL_STRINGS;
  var Gov = window.SL_GOV;
  var P = window.SL_PARAMS;
  var $ = function (id) { return document.getElementById(id); };
  var session = Gov.createSession();
  var last = null;

  function setText(id, key) { $(id).textContent = Str.ui[key]; }

  function applyChrome() {
    document.title = Str.ui.title;
    setText("banner", "banner");
    setText("title", "title");
    setText("lede", "lede");
    setText("inputLabel", "inputLabel");
    $("input").setAttribute("placeholder", Str.ui.placeholder);
    setText("unsafeLabel", "unsafe");
    setText("triggersLabel", "triggersLabel");
    $("triggers").setAttribute("placeholder", Str.ui.triggersPlaceholder);
    setText("update", "update");
    setText("reset", "reset");
    setText("copy", "copy");
    setText("mathLabel", "mathToggle");
    setText("privacy", "privacy");
    setText("hint", "empty");
    setText("feelingHead", "feelingHead");
    setText("intentHead", "intentHead");
    setText("replyHead", "replyHead");
    setText("stageHead", "stageHead");
    setText("activeHead", "activeHead");
    setText("retiredHead", "retiredHead");
    setText("swapHead", "swapHead");
    setText("worldHead", "worldHead");
    setText("trailHead", "trailHead");
    setText("doorsHead", "doorsHead");
    setText("lensHead", "lensHead");
    setText("worldHint", "worldHint");
    setText("footer", "footer");
    $("researchLink").textContent = Str.ui.researchLink;
  }

  function names(keys) {
    return keys.map(function (k) { return Str.techniques[k] || k; }).join(", ");
  }

  function renderMath(r) {
    var movers = P.NAMES.map(function (n, i) { return n + "=" + r.e[i].toFixed(2); }).join("  ");
    var sig = P.TECHNIQUES.map(function (k) { return k + "=" + r.sigma[k].toFixed(2); }).join("  ");
    var lines = [
      "movers: " + movers,
      "R_t=" + r.R.toFixed(2) + "  |Δc_t|=" + Math.abs(r.delta).toFixed(2) + "  L_t=" + r.L.toFixed(2) + "  S_t=" + r.S.toFixed(2),
      "d_inner=" + r.dInner.toFixed(2) + "  d_outer=" + r.dOuter.toFixed(2) + "  Δc_t=" + r.delta.toFixed(2),
      "thresholds: θ_notice=" + P.THETA_NOTICE + "  θ_reframe=" + P.THETA_REFRAME + "  θ_rest=r=" + P.R_CEILING,
      "zone=" + r.zone + " " + r.zoneName + "  guard=" + r.guard.mode,
      "σ_k: " + sig,
      "cost ceiling r=" + P.R_CEILING + "  word-cost checks use L_t + c(w|e,T_u) < r",
      "anchor F: unsafe=" + r.F.unsafe + "  harm=" + r.F.harm.toFixed(2) + "  need=" + r.F.need.toFixed(2),
      "act: " + r.act.mover + "  a(e)=" + r.a,
      "world=" + r.world + "  coords=" + ((r.move && r.move.coords) || []).join(","),
      "move: " + (r.move ? (r.move.from + " -> " + r.move.to + "  d_fwd=" + r.move.d_fwd + "  d_back=" + r.move.d_back + "  paid=" + r.paid) : "none"),
      "S_t=" + r.S.toFixed(2) + "  σ stage=" + r.stage
    ];
    $("math").textContent = lines.join("\n");
  }

  function showMath() {
    var on = $("mathToggle").checked && last && !last.crisis && !last.empty;
    $("math").classList.toggle("hidden", !on);
    if (on) renderMath(last);
  }

  function render(r) {
    last = r;
    $("out").classList.remove("hidden");
    $("hint").textContent = "";
    if (r.crisis) {
      $("crisisBox").hidden = false;
      $("crisisBox").textContent = r.crisisText;
      $("practice").hidden = true;
      $("math").classList.add("hidden");
      return;
    }
    $("crisisBox").hidden = true;
    $("practice").hidden = false;
    $("worldName").textContent = r.worldName + " · " + r.worldRole;
    $("worldMove").textContent = r.moveLine;
    $("worldAtmosphere").textContent = r.atmosphere;
    $("worldLens").textContent = r.lens;
    $("worldTrail").textContent = r.trailText;
    var chips = $("doorChips");
    chips.innerHTML = "";
    (r.portals || []).forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = p.word;
      b.setAttribute("data-word", p.word);
      b.setAttribute("aria-label", p.word + " opens " + p.name);
      b.addEventListener("click", function () { onDoor(p.word); });
      chips.appendChild(b);
    });
    $("feelingText").textContent = r.feelingText;
    $("intentText").textContent = r.intentText;
    $("replyText").textContent = r.reply;
    $("stageText").textContent = r.stageText;
    $("activeText").textContent = r.active.length ? names(r.active) : Str.ui.noneActive;
    $("retiredText").textContent = r.retired.length ? names(r.retired) : Str.ui.noneRetired;
    var ul = $("swapList");
    ul.innerHTML = "";
    if (!r.swaps.length) {
      var li0 = document.createElement("li");
      li0.textContent = Str.ui.noneSwaps;
      ul.appendChild(li0);
    } else {
      r.swaps.forEach(function (s) {
        var li = document.createElement("li");
        li.textContent = s.blocked
          ? Gov.fill(Str.templates.blockLine, { from: s.from })
          : Gov.fill(Str.templates.swapLine, { from: s.from, to: s.to });
        ul.appendChild(li);
      });
    }
    $("copyStatus").textContent = "";
    showMath();
  }

  function onUpdate() {
    var result = Gov.update(session, {
      text: $("input").value,
      unsafe: $("unsafe").checked,
      triggers: $("triggers").value
    });
    if (result.empty) {
      $("hint").textContent = Str.ui.empty;
      return;
    }
    session = result.session;
    render(result);
  }

  function onDoor(word) {
    if (!last || last.crisis) return;
    var result = Gov.clickDoor(session, last, word);
    session = result.session;
    render(result);
  }

  function onReset() {
    session = Gov.createSession();
    last = null;
    $("input").value = "";
    $("unsafe").checked = false;
    $("triggers").value = "";
    $("out").classList.add("hidden");
    $("mathToggle").checked = false;
    $("math").classList.add("hidden");
    $("hint").textContent = Str.ui.empty;
    $("copyStatus").textContent = "";
  }

  function onCopy() {
    var text = [
      $("worldName").textContent,
      $("worldMove").textContent,
      $("worldAtmosphere").textContent,
      $("worldTrail").textContent,
      $("feelingText").textContent,
      $("intentText").textContent,
      $("replyText").textContent,
      $("stageText").textContent
    ].join("\n");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        $("copyStatus").textContent = Str.ui.copied;
      }).catch(function () {
        $("copyStatus").textContent = text;
      });
    } else {
      $("copyStatus").textContent = text;
    }
  }

  applyChrome();
  $("update").addEventListener("click", onUpdate);
  $("reset").addEventListener("click", onReset);
  $("copy").addEventListener("click", onCopy);
  $("mathToggle").addEventListener("change", showMath);
  $("input").addEventListener("keydown", function (ev) {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
      ev.preventDefault();
      onUpdate();
    }
  });
})();
