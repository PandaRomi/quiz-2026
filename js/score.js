(function () {
  const teams = (window.QUIZ && window.QUIZ.teams) || [];
  const KEY = "quiz2026-keeper";
  const root = document.getElementById("teams");
  const status = document.getElementById("status");
  const undo = document.getElementById("undo");
  const history = [];
  let scores = load();

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));

  function load() {
    const next = {};
    teams.forEach((team) => {
      next[team.id] = 0;
    });
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      teams.forEach((team) => {
        const value = Number(saved[team.id]);
        if (Number.isFinite(value)) next[team.id] = value;
      });
    } catch {
      /* begin op nul */
    }
    return next;
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(scores));
  }

  function joinNames(names) {
    if (names.length < 2) return names.join("");
    return `${names.slice(0, -1).join(", ")} en ${names[names.length - 1]}`;
  }

  function render() {
    root.innerHTML = teams
      .map(
        (team) => `<article class="card" style="--team:${team.color}">
          <header>
            <p class="names">${team.names.map((name) => esc(name)).join("<br>")}</p>
            <p class="points" data-score="${team.id}">0</p>
          </header>
          <div class="keys">
            <button type="button" data-team="${team.id}" data-delta="-1">−1</button>
            <button type="button" data-team="${team.id}" data-delta="1">+1</button>
            <button type="button" data-team="${team.id}" data-delta="2">+2</button>
            <button type="button" data-team="${team.id}" data-delta="5">+5</button>
            <button type="button" data-team="${team.id}" data-delta="10">+10</button>
          </div>
        </article>`
      )
      .join("");
  }

  function paint(teamId) {
    root.querySelectorAll("[data-score]").forEach((el) => {
      el.textContent = String(scores[el.dataset.score] || 0);
      if (el.dataset.score === teamId) {
        el.classList.remove("tick");
        void el.offsetWidth;
        el.classList.add("tick");
      }
    });
    undo.disabled = history.length === 0;
  }

  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delta]");
    if (!button) return;
    const teamId = button.dataset.team;
    const delta = Number(button.dataset.delta);
    const team = teams.find((item) => item.id === teamId);
    if (!team || !Number.isFinite(delta)) return;
    scores[teamId] = (Number(scores[teamId]) || 0) + delta;
    history.push({ teamId, delta });
    save();
    paint(teamId);
    const sign = delta > 0 ? `+${delta}` : String(delta);
    status.textContent = `${sign} voor ${joinNames(team.names)}.`;
  });

  undo.addEventListener("click", () => {
    const last = history.pop();
    if (!last) return;
    scores[last.teamId] = (Number(scores[last.teamId]) || 0) - last.delta;
    save();
    paint(last.teamId);
    status.textContent = "Laatste aanpassing ongedaan gemaakt.";
  });

  document.getElementById("reset").addEventListener("click", () => {
    const empty = teams.every((team) => !scores[team.id]);
    if (empty) return;
    if (!window.confirm("Alle scores op nul zetten?")) return;
    teams.forEach((team) => {
      scores[team.id] = 0;
    });
    history.length = 0;
    save();
    paint();
    status.textContent = "Scores staan op nul.";
  });

  render();
  paint();
  if (teams.some((team) => scores[team.id])) status.textContent = "Eerder bewaarde scores.";
})();
