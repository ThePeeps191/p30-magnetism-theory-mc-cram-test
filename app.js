(() => {
  const $ = (id) => document.getElementById(id);
  const INDUCTION = ["emi", "faraday", "lenz", "gen"];
  const LETTERS = ["A", "B", "C", "D", "E", "F"];
  // Balanced 50: questions per topic (weighted toward induction), adds up to 50.
  const QUOTA = { fields: 5, em: 5, motor: 5, particles: 7, emi: 10, faraday: 6, lenz: 8, gen: 4 };
  QUESTIONS.forEach((q, i) => (q.id = i));

  // ---- storage (optional; works without it) ----
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  // Questions are identified by their text, so edits to the bank don't break saved progress.
  const missedSet = () => new Set(store.get("p30mag_missed", []));

  // ---- state ----
  let deck = [], idx = 0, answers = [], mode = "practice", lastPool = [];

  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function show(id) {
    document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
    window.scrollTo(0, 0);
  }

  // ---- start screen ----
  function renderStart() {
    $("totalCount").textContent = QUESTIONS.length;
    const counts = {};
    QUESTIONS.forEach((q) => (counts[q.t] = (counts[q.t] || 0) + 1));
    $("topicList").innerHTML = Object.entries(TOPICS)
      .map(([k, name]) => `<label><input type="checkbox" value="${k}" ${INDUCTION.includes(k) ? "checked" : ""}> ${name} <span class="n">(${counts[k] || 0})</span></label>`)
      .join("");
    const m = missedSet().size;
    $("missedInfo").textContent = m ? `${m} question${m === 1 ? "" : "s"} you got wrong before` : "None yet: take a test first";
    $("missedBtn").disabled = !m;
    show("start");
  }

  // Pick a balanced set: a fixed quota per topic, and inside each topic at most one
  // question per concept group (g) until every group has been used once.
  function balancedSet() {
    const out = [];
    for (const [t, n] of Object.entries(QUOTA)) {
      const buckets = {};
      shuffle(QUESTIONS.filter((q) => q.t === t)).forEach((q) => {
        const k = q.g || "solo-" + q.id;
        (buckets[k] = buckets[k] || []).push(q);
      });
      const order = shuffle(Object.values(buckets));
      const picked = [];
      while (picked.length < n && order.some((b) => b.length)) {
        for (const b of order) {
          if (picked.length >= n) break;
          if (b.length) picked.push(b.shift());
        }
      }
      out.push(...picked);
    }
    return out;
  }

  function getMode() { return document.querySelector('input[name="mode"]:checked').value; }

  function startTest(pool, n) {
    mode = getMode();
    lastPool = pool;
    let qs = shuffle(pool);
    if (n && n < qs.length) qs = qs.slice(0, n);
    if (!qs.length) { alert("No questions match that selection."); return; }
    deck = qs.map((q) => {
      const opts = shuffle(q.o.map((text, i) => ({ text, correct: i === q.a })));
      return { q, opts };
    });
    idx = 0;
    answers = new Array(deck.length).fill(null);
    show("quiz");
    renderQ();
  }

  document.querySelectorAll(".preset").forEach((b) =>
    b.addEventListener("click", () => {
      const p = b.dataset.preset;
      if (p === "full") startTest(QUESTIONS);
      else if (p === "balanced") startTest(balancedSet());
      else if (p === "quick") startTest(QUESTIONS, 30);
      else if (p === "induction") startTest(QUESTIONS.filter((q) => INDUCTION.includes(q.t)));
      else if (p === "missed") { const s = missedSet(); startTest(QUESTIONS.filter((q) => s.has(q.q))); }
    })
  );
  $("customStart").addEventListener("click", () => {
    const sel = [...document.querySelectorAll("#topicList input:checked")].map((c) => c.value);
    const n = parseInt($("numQ").value, 10) || 0;
    startTest(QUESTIONS.filter((q) => sel.includes(q.t)), n);
  });

  // ---- quiz ----
  function score() { return answers.filter((a, i) => a !== null && deck[i].opts[a].correct).length; }

  function renderQ() {
    const { q, opts } = deck[idx];
    $("bar").style.width = `${(idx / deck.length) * 100}%`;
    $("qnum").textContent = `Question ${idx + 1} of ${deck.length}`;
    $("qtopic").textContent = TOPICS[q.t];
    const answered = answers.filter((a) => a !== null).length;
    $("qscore").textContent = mode === "practice" && answered ? `Score: ${score()}/${answered}` : "";
    $("qtext").textContent = q.q;
    $("opts").innerHTML = "";
    opts.forEach((o, i) => {
      const b = document.createElement("button");
      b.className = "opt";
      b.innerHTML = `<span class="letter">${LETTERS[i]}</span><span></span>`;
      b.lastChild.textContent = o.text;
      b.addEventListener("click", () => choose(i));
      $("opts").appendChild(b);
    });
    $("feedback").className = "feedback hidden";
    $("nextBtn").disabled = true;
    $("nextBtn").textContent = idx === deck.length - 1 ? "Finish ✓" : "Next →";
    if (answers[idx] !== null) paint();
  }

  function choose(i) {
    if (mode === "practice" && answers[idx] !== null) return;
    answers[idx] = i;
    paint();
  }

  function paint() {
    const { q, opts } = deck[idx];
    const sel = answers[idx];
    const btns = [...$("opts").children];
    btns.forEach((b, i) => {
      b.classList.remove("selected", "correct", "wrong");
      if (mode === "practice") {
        if (opts[i].correct) b.classList.add("correct");
        else if (i === sel) b.classList.add("wrong");
        b.disabled = true;
      } else if (i === sel) b.classList.add("selected");
    });
    if (mode === "practice") {
      const ok = opts[sel].correct;
      const fb = $("feedback");
      fb.className = `feedback ${ok ? "good" : "bad"}`;
      fb.innerHTML = `<b>${ok ? "✓ Correct" : "✗ Not quite"}</b><span></span>`;
      fb.lastChild.textContent = q.e;
      const answered = answers.filter((a) => a !== null).length;
      $("qscore").textContent = `Score: ${score()}/${answered}`;
    }
    $("nextBtn").disabled = false;
  }

  function next() {
    if ($("nextBtn").disabled) return;
    if (idx < deck.length - 1) { idx++; renderQ(); } else finish();
  }
  $("nextBtn").addEventListener("click", next);
  $("quitBtn").addEventListener("click", () => {
    if (!answers.some((a) => a !== null)) { renderStart(); return; }
    if (confirm("End the test now and see results for the questions you answered?")) finish();
  });

  document.addEventListener("keydown", (e) => {
    if (!$("quiz").classList.contains("active") || $("cheat").open) return;
    const k = e.key.toLowerCase();
    let i = "1234".indexOf(k);
    if (i < 0) i = "abcd".indexOf(k);
    if (i >= 0 && i < deck[idx].opts.length) { e.preventDefault(); choose(i); }
    else if (k === "enter" || k === "arrowright") { e.preventDefault(); next(); }
  });

  // ---- results ----
  function finish() {
    const done = deck.map((d, i) => ({ ...d, sel: answers[i] })).filter((d) => d.sel !== null);
    const right = done.filter((d) => d.opts[d.sel].correct);
    const wrong = done.filter((d) => !d.opts[d.sel].correct);
    const pct = done.length ? Math.round((right.length / done.length) * 100) : 0;

    // update the missed list: add the wrong ones, remove the ones now right
    const s = missedSet();
    wrong.forEach((d) => s.add(d.q.q));
    right.forEach((d) => s.delete(d.q.q));
    store.set("p30mag_missed", [...s]);

    const msg = pct >= 90 ? "Excellent: you're ready." : pct >= 75 ? "Solid. Review the misses below." : pct >= 60 ? "Getting there. Retry the misses." : "Go through the explanations, then retry.";
    $("scoreBig").innerHTML = `${right.length} / ${done.length} &nbsp;(${pct}%)<small>${msg}</small>`;

    const byT = {};
    done.forEach((d) => { const t = d.q.t; byT[t] = byT[t] || [0, 0]; byT[t][1]++; if (d.opts[d.sel].correct) byT[t][0]++; });
    $("byTopic").innerHTML = Object.keys(TOPICS).filter((t) => byT[t]).map((t) => {
      const [r, n] = byT[t]; const p = Math.round((r / n) * 100);
      const col = p >= 80 ? "var(--good)" : p >= 60 ? "#d99a1e" : "var(--bad)";
      return `<div class="trow"><div>${TOPICS[t]}<div class="tbar"><div style="width:${p}%;background:${col}"></div></div></div><div>${r}/${n}</div></div>`;
    }).join("");

    $("retryWrong").disabled = !wrong.length;
    $("retryWrong").onclick = () => startTest(wrong.map((d) => d.q));
    $("reviewHead").textContent = wrong.length ? `Review: ${wrong.length} missed (all questions listed below)` : "Review: perfect! 🎉";

    const list = [...wrong, ...right];
    $("review").innerHTML = "";
    list.forEach((d) => {
      const ok = d.opts[d.sel].correct;
      const correct = d.opts.find((o) => o.correct).text;
      const div = document.createElement("div");
      div.className = `rev ${ok ? "ok" : ""}`;
      div.innerHTML = `<div class="q"></div><div class="a">${ok ? "" : '<div class="yours"></div>'}<div class="right"></div></div><div class="ex"></div>`;
      div.querySelector(".q").textContent = (ok ? "✓ " : "✗ ") + d.q.q;
      if (!ok) div.querySelector(".yours").textContent = "Your answer: " + d.opts[d.sel].text;
      div.querySelector(".right").textContent = "Correct: " + correct;
      div.querySelector(".ex").textContent = d.q.e;
      $("review").appendChild(div);
    });
    $("bar").style.width = "100%";
    show("results");
  }

  $("again").addEventListener("click", () => startTest(deck.map((d) => d.q)));
  $("home").addEventListener("click", renderStart);
  $("homeLink").addEventListener("click", () => {
    if ($("quiz").classList.contains("active") && answers.some((a) => a !== null) && !confirm("Leave this test? Your progress will be lost.")) return;
    renderStart();
  });
  $("cheatBtn").addEventListener("click", () => $("cheat").showModal());

  renderStart();
})();
