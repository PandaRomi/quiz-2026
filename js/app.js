(function () {
  const QUIZ = window.QUIZ;
  const deck = document.getElementById("deck");
  const pad = (n) => String(n).padStart(2, "0");

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));

  let index = 0;
  let lock = false;
  let touchX = null;
  let swiped = false;
  let duels = {};
  let wheelRun = 0;
  let boomRun = 0;
  let recallTick = 0;

  function themeStyle(name) {
    const theme = QUIZ.themes[name] || QUIZ.themes.ember;
    return `--ink:${theme.ink};--text:${theme.text};--muted:${theme.muted};--line:${theme.line};--g1:${theme.g1};--g2:${theme.g2};--g3:${theme.g3};--accent:${theme.accent}`;
  }

function kicker(slide) {
  return slide.kicker ? `<p class="kicker">${esc(slide.kicker)}</p>` : "";
}

function slideName(slide) {
  return slide.title || slide.echo || slide.kicker || "Slide";
}

  function renderSteps(steps) {
    if (!steps || !steps.length) return "";
    return `<ol class="steps">${steps
      .map((step, i) => `<li><b>${pad(i + 1)}</b><span>${esc(step)}</span></li>`)
      .join("")}</ol>`;
  }

  function renderChoices(choices) {
    if (!choices || !choices.length) return "";
    const letters = "ABCDEFGH";
    return `<ol class="choices">${choices
      .map((choice, i) => `<li><b>${letters[i] || i + 1}</b><span>${esc(choice)}</span></li>`)
      .join("")}</ol>`;
  }

  function renderPlainList(items) {
    return `<ul class="plain-list">${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
  }

  function renderRankList(items) {
    return `<ol class="ranks">${items
      .map(
        (item, i) => `<li>
          <span class="n">${pad(i + 1)}</span>
          <span class="t">${esc(item.title)}</span>
          <span class="y">${esc(item.year)}</span>
          <span class="g">${esc(item.gross)}</span>
        </li>`
      )
      .join("")}</ol>`;
  }

  function renderCheat(items) {
    return `<div class="cheat">${items
      .map(
        (item) => `<article>
          <header><h3>${esc(item.land)}</h3><b>${esc(item.count)}</b></header>
          ${item.note ? `<p class="fine">${esc(item.note)}</p>` : ""}
          <p>${esc(item.buren)}</p>
        </article>`
      )
      .join("")}</div>`;
  }

  function renderPoster(slide) {
    const year = slide.year === "2026"
      ? `<b class="year" aria-label="2026"><span class="year-fixed" aria-hidden="true">202</span><span class="year-slot" aria-hidden="true"><span class="year-strip"><span>6</span><span>7</span><span>6</span></span></span></b>`
      : slide.year
        ? `<b>${esc(slide.year)}</b>`
        : "";
    const hosts = (slide.hosts || []).map((name) => `<b>${esc(name)}</b>`).join("<i aria-hidden=\"true\">·</i>");
    return `
      ${kicker(slide)}
      <h1 class="title" aria-label="${esc(slide.title)} 2026"><em>${esc(slide.title)}</em>${year}</h1>
      ${hosts ? `<p class="hosts"><span>By</span>${hosts}</p>` : ""}
      ${slide.lead ? `<p class="lead">${esc(slide.lead)}</p>` : ""}
      ${slide.footer ? `<p class="foot cue">${esc(slide.footer)}</p>` : ""}
    `;
  }

  function renderTeams(slide) {
    const slots = [];
    const rows = Math.max(...QUIZ.teams.map((team) => team.names.length));
    for (let row = 0; row < rows; row += 1) {
      QUIZ.teams.forEach((team, teamIndex) => {
        const name = team.names[row];
        if (name) slots.push({ name, teamIndex, order: slots.length });
      });
    }
    return `
      ${kicker(slide)}
      <h1 class="title is-short">${esc(slide.title)}</h1>
      <div class="wheel" aria-hidden="true">
        <span class="wheel-window"><span class="wheel-strip"></span></span>
      </div>
      <div class="team-grid">${QUIZ.teams
        .map(
          (team, teamIndex) => `<article class="team" style="--team:${team.color}">
            <span class="team-no">${pad(teamIndex + 1)}</span>
            <ul>${slots
              .filter((slot) => slot.teamIndex === teamIndex)
              .map(
                (slot) =>
                  `<li class="reel" data-order="${slot.order}" data-team="${teamIndex}" data-name="${esc(slot.name)}"><span class="slot">·</span></li>`
              )
              .join("")}</ul>
          </article>`
        )
        .join("")}</div>
    `;
  }

  function renderAgenda(slide) {
    return `
      ${kicker(slide)}
      <h1 class="title is-short">${esc(slide.title)}</h1>
      <ol class="agenda">${slide.items
        .map(
          (item) => `<li>
            <span class="n">${esc(item.n)}</span>
            <strong>${esc(item.title)}</strong>
            <span class="d">${esc(item.text)}</span>
          </li>`
        )
        .join("")}</ol>
      ${slide.lead ? `<p class="foot">${esc(slide.lead)}</p>` : ""}
    `;
  }

  function renderSection(slide) {
    return `
      ${kicker(slide)}
      <h1 class="title">${esc(slide.title)}</h1>
      ${slide.lead ? `<p class="lead">${esc(slide.lead)}</p>` : ""}
    `;
  }

  function renderMatch(slide) {
    if (!slide.duel) return "";
    return `<p class="match" data-duelists="${esc(slide.duel)}"></p>`;
  }

  function renderQuestion(slide) {
    const short = slide.title.length < 32;
    const long = !short && slide.title.length >= 60;
    let media = "";
    if (slide.video) {
      media = `<div class="stage is-inline is-video"><video class="shot" data-src="${esc(slide.video)}" playsinline preload="auto" disablepictureinpicture></video><div class="placeholder"><span>Beeld volgt</span></div></div>`;
    } else if (slide.src) {
      media = `<div class="stage is-inline is-photo"><img class="shot" data-src="${esc(slide.src)}" alt="" /><div class="placeholder"><span>Foto volgt</span></div></div>`;
    }
    return `
      ${kicker(slide)}
      ${renderMatch(slide)}
      ${slide.trap ? `<p class="trap">${esc(slide.trap)}</p>` : ""}
      <h1 class="title${short ? " is-short" : ""}${long ? " is-long" : ""}">${esc(slide.title)}</h1>
      ${media}
      ${slide.lead ? `<p class="lead">${esc(slide.lead)}</p>` : ""}
      ${renderChoices(slide.choices)}
      ${renderSteps(slide.steps)}
      ${slide.fine ? `<p class="fine">${esc(slide.fine)}</p>` : ""}
      ${renderHeld(slide)}
    `;
  }

  function renderHeld(slide) {
    const hasNumber = slide.number != null && slide.number !== "";
    const hasList = Array.isArray(slide.items) && slide.items.length > 0;
    if ((!hasNumber && !hasList) || (!slide.confirm && !slide.swap)) return "";
    const ask = slide.confirm ? `<p class="ask" aria-hidden="true">?</p>` : "";
    const label = slide.swap ? `<p class="kicker">Antwoord</p>` : "";
    let body = "";
    if (hasNumber) {
      const raw = String(slide.number);
      const word = /[A-Za-zÀ-ÿ]/.test(raw) && raw.replace(/\s/g, "").length > 2;
      const unit = slide.unit ? `<p class="unit">${esc(slide.unit)}</p>` : "";
      const extra = slide.extra ? `<p class="extra">${esc(slide.extra)}</p>` : "";
      body += `<div class="figure"><p class="big-num${word ? " is-word" : ""}">${esc(raw)}</p>${unit}</div>${extra}`;
    }
    if (hasList && slide.listKind === "ranks") body += renderRankList(slide.items);
    else if (hasList) body += renderPlainList(slide.items);
    const footer = slide.footer ? `<p class="foot">${esc(slide.footer)}</p>` : "";
    return `${ask}<div class="secret${hasList ? " is-list" : ""}" aria-hidden="true">${label}${body}${footer}</div>`;
  }

  function renderPuzzle(slide) {
    return `
      ${kicker(slide)}
      <h1 class="title seq">${esc(slide.title)}</h1>
      ${slide.lead ? `<p class="lead">${esc(slide.lead)}</p>` : ""}
    `;
  }

  function renderAnswer(slide) {
    const raw = String(slide.number || "");
    const word = /[A-Za-zÀ-ÿ]/.test(raw) && raw.replace(/\s/g, "").length > 2;
    const figure = raw
      ? `<div class="figure"><p class="big-num${word ? " is-word" : ""}">${esc(raw)}</p>${
          slide.unit ? `<p class="unit">${esc(slide.unit)}</p>` : ""
        }</div>`
      : "";
    let list = "";
    if (slide.items && slide.listKind === "ranks") list = renderRankList(slide.items);
    else if (slide.items && slide.listKind === "cheat") list = renderCheat(slide.items);
    else if (slide.items) list = renderPlainList(slide.items);
    const extra = `${slide.extra ? `<p class="extra">${esc(slide.extra)}</p>` : ""}${
      slide.footer ? `<p class="foot">${esc(slide.footer)}</p>` : ""
    }`;
    const body = figure && list ? `<div class="secret-grid">${figure}<div>${list}${extra}</div></div>` : `${figure}${list}${extra}`;
    const short = slide.title && slide.title.length < 28;
    return `
      ${kicker(slide)}
      ${renderMatch(slide)}
      ${slide.title ? `<h1 class="title${short ? " is-short" : ""}">${esc(slide.title)}</h1>` : ""}
      ${slide.echo ? `<p class="echo">${esc(slide.echo)}</p>` : ""}
      <button class="veil" type="button" data-action="reveal">${esc(slide.veil || "Toon het antwoord")}</button>
      <div class="secret">${body}</div>
    `;
  }

  function renderListen(slide) {
    const bars = Array.from({ length: 15 }, (_, i) => `<span style="animation-delay:${(i % 8) * 0.07}s"></span>`).join("");
    return `
      ${kicker(slide)}
      <h1 class="title is-short">${esc(slide.title)}</h1>
      <div class="wave" aria-hidden="true">${bars}</div>
      <div class="listen-controls">
        <button class="play" type="button" data-action="play" aria-label="Geluid afspelen"><i class="play-icon"></i></button>
        <button class="see" type="button" data-action="see" aria-label="Luisteren met beeld">
          <svg class="see-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2.2 12S6.1 5.6 12 5.6 21.8 12 21.8 12 17.9 18.4 12 18.4 2.2 12 2.2 12Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
            <circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.7"/>
          </svg>
        </button>
      </div>
      <p class="miss">Nog geen bestand. Speel het geluid af vanaf je toestel.</p>
      <video class="ghost shot" data-src="${esc(slide.src)}" preload="auto" playsinline disablepictureinpicture></video>
    `;
  }

  function renderSnippet(slide) {
    const team = QUIZ.teams[slide.team];
    const names = team ? team.names.join(" · ") : "";
    const buttons = (slide.clips || [])
      .map(
        (clip) =>
          `<button type="button" class="snip" data-action="snippet" data-ms="${clip.ms}">${esc(clip.label)}</button>`
      )
      .join("");
    return `
      <p class="kicker snip-team" style="--team:${team ? team.color : "var(--accent)"}">${esc(slide.kicker || "")}</p>
      ${names ? `<p class="snip-names">${esc(names)}</p>` : ""}
      <h1 class="title is-short">${esc(slide.title)}</h1>
      <div class="snippet-controls">${buttons}</div>
      ${renderHeld(slide)}
    `;
  }

  function renderProof(slide) {
    return `
      <div class="stage">
        <video class="shot" data-src="${esc(slide.src)}" playsinline preload="auto" disablepictureinpicture></video>
        <div class="placeholder"><span>Beeld volgt</span></div>
      </div>
    `;
  }

  function renderPhoto(slide) {
    if (slide.bare) {
      return `
        <div class="stage is-bare">
          <img class="shot" data-src="${esc(slide.src)}" alt="" />
          <div class="placeholder"><span></span></div>
        </div>
      `;
    }
    return `
      ${kicker(slide)}
      <div class="stage">
        <img class="shot" data-src="${esc(slide.src)}" alt="" />
        <div class="placeholder"><span>${esc(slide.placeholder || "Foto volgt")}</span></div>
      </div>
      ${slide.lead ? `<p class="lead tight">${esc(slide.lead)}</p>` : ""}
    `;
  }

  function renderLineup(slide) {
    const sides = QUIZ.teams
      .map(
        (team, i) => `<div class="side" style="--team:${team.color}">
          <span class="side-no">${pad(i + 1)}</span>
          <select class="pick" data-duel="__ID__" data-side="${team.id}" aria-label="Team ${i + 1}">
            <option value="">Kies…</option>
            ${team.names.map((name) => `<option value="${esc(name)}">${esc(name)}</option>`).join("")}
          </select>
        </div>`
      )
      .join("");
    const rows = (slide.categories || [])
      .map(
        (category) => `<section class="duel-row">
          <div>
            <h2>${esc(category.title)}</h2>
            ${category.text ? `<p>${esc(category.text)}</p>` : ""}
          </div>
          ${sides.replaceAll("__ID__", esc(category.id))}
        </section>`
      )
      .join("");
    const long = (slide.categories || []).length > 4 ? " is-long" : "";
    return `
      ${kicker(slide)}
      <h1 class="title is-short">${esc(slide.title)}</h1>
      ${slide.lead ? `<p class="lead">${esc(slide.lead)}</p>` : ""}
      <form class="lineup${long}">${rows}</form>
    `;
  }

  function renderCloser(slide) {
    return `
      ${kicker(slide)}
      <h1 class="title">${esc(slide.title)}</h1>
      ${slide.lead ? `<p class="lead">${esc(slide.lead)}</p>` : ""}
    `;
  }

  const RENDER = {
    poster: renderPoster,
    teams: renderTeams,
    agenda: renderAgenda,
    section: renderSection,
    question: renderQuestion,
    puzzle: renderPuzzle,
    answer: renderAnswer,
    listen: renderListen,
    snippet: renderSnippet,
    proof: renderProof,
    photo: renderPhoto,
    lineup: renderLineup,
    board: renderCloser,
    finale: renderCloser,
    recall: renderRecall,
  };

  function formatClock(total) {
    const seconds = Math.max(0, Math.floor(total));
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function renderRecall(slide) {
    const seconds = slide.seconds || 60;
    const names = (slide.items || [])
      .map((item) => {
        const name = typeof item === "string" ? item : item.name;
        const also = typeof item === "string" ? [] : item.also || [];
        return `<li data-also="${esc(also.join("|"))}">${esc(name)}</li>`;
      })
      .join("");
    return `
      ${kicker(slide)}
      ${renderMatch(slide)}
      <h1 class="title is-short">${esc(slide.title)}</h1>
      <div class="recall" data-seconds="${seconds}">
        <ul class="recall-key" hidden>${names}</ul>
        <p class="recall-clock">${formatClock(seconds)}</p>
        <form class="recall-setup">
          <input class="recall-goal-input" type="number" min="1" step="1" inputmode="numeric" aria-label="Inschatting" placeholder="Inschatting" />
          <button type="submit">Start</button>
        </form>
        <div class="recall-live">
          <p class="recall-count"><b>0</b><span></span></p>
          <p class="recall-note" aria-live="polite"></p>
          <form class="recall-guess">
            <input type="text" aria-label="Discipline" autocomplete="off" autocapitalize="off" spellcheck="false" />
          </form>
          <div class="recall-board">
            <ul class="recall-hits"></ul>
            <ul class="recall-misses"></ul>
          </div>
        </div>
      </div>
    `;
  }

  function renderSlide(slide, i) {
    const inner = (RENDER[slide.layout] || renderQuestion)(slide);
    const pending = slide.layout === "proof" || slide.layout === "photo" || (slide.src && slide.layout !== "snippet") || slide.video ? " no-media" : "";
    const gated = slide.gated ? " is-gated" : "";
    const swap = slide.swap ? " is-swap" : "";
    const bare = slide.bare ? " is-bare" : "";
    const film = !slide.bare && slide.layout !== "snippet" && slide.layout !== "photo" && slide.layout !== "listen" && slide.layout !== "proof" && Boolean(slide.video || slide.src);
    return `<section class="slide layout-${slide.layout}${gated}${swap}${bare}${pending}" data-i="${i}" data-gated="${slide.gated ? "true" : "false"}" data-confirm="${slide.confirm ? "true" : "false"}" data-swap="${slide.swap ? "true" : "false"}" data-boom="${slide.boom ? "true" : "false"}" data-music="${slide.music ? "true" : "false"}" data-film="${film ? "true" : "false"}" data-transition="${slide.transition || "fade"}" style="${themeStyle(slide.theme)}">
      <div class="mesh" aria-hidden="true"></div>
      ${slide.watermark ? `<div class="watermark" aria-hidden="true">${esc(slide.watermark)}</div>` : ""}
      <div class="inner">${inner}</div>
    </section>`;
  }

  function activeSlide() {
    return deck.querySelector(".slide.active");
  }

  function applyChrome(slide) {
    const theme = QUIZ.themes[slide.theme] || QUIZ.themes.ember;
    const root = document.documentElement;
    root.style.setProperty("--text", theme.text);
    root.style.setProperty("--muted", theme.muted);
    root.style.setProperty("--line", theme.line);
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--ink", theme.ink);
    document.body.classList.toggle("is-light", Boolean(theme.light));
    document.getElementById("round").textContent = slide.round || "";
  }

  function updateUi() {
    const slide = QUIZ.slides[index];
    applyChrome(slide);
    document.getElementById("count").innerHTML = `<b>${pad(index + 1)}</b><span> / ${QUIZ.slides.length}</span>`;
    document.getElementById("bar").style.transform = `scaleX(${(index + 1) / QUIZ.slides.length})`;
    document.title = `${pad(index + 1)} · ${slideName(slide)} — Quiz`;
    document.getElementById("live").textContent = `${slide.round ? `${slide.round}. ` : ""}${slideName(slide)}`;
    const hash = `#${index + 1}`;
    if (location.hash !== hash) history.replaceState(null, "", hash);
  }

  function stopWheel() {
    wheelRun += 1;
    document.querySelectorAll("#confetti i.burst").forEach((bit) => bit.remove());
  }

  function fxBoard() {
    let board = document.getElementById("confetti");
    if (!board) {
      board = document.createElement("div");
      board.id = "confetti";
      document.body.append(board);
    }
    return board;
  }

  function stopBoom() {
    boomRun += 1;
    document.querySelectorAll("#confetti .mentos, #confetti .spray, #confetti .flash").forEach((bit) => bit.remove());
  }

  function dropMentos(count) {
    const board = fxBoard();
    const w = window.innerWidth;
    for (let i = 0; i < count; i += 1) {
      const bit = document.createElement("i");
      const size = 18 + Math.random() * 22;
      const drift = (Math.random() - 0.5) * 80;
      const spin = 180 + Math.random() * 540;
      const dur = 2.2 + Math.random() * 2.4;
      const delay = Math.random() * 1.4;
      bit.className = "mentos";
      bit.style.left = `${8 + Math.random() * (w - 16)}px`;
      bit.style.top = `${-24 - Math.random() * 80}px`;
      bit.style.width = `${size}px`;
      bit.style.height = `${size * (0.28 + Math.random() * 0.12)}px`;
      bit.style.setProperty("--drift", `${drift}px`);
      bit.style.setProperty("--spin", `${spin}deg`);
      bit.style.animationDuration = `${dur}s`;
      bit.style.animationDelay = `${delay}s`;
      board.append(bit);
      window.setTimeout(() => bit.remove(), (dur + delay) * 1000 + 200);
    }
  }

  function playBoom(slideEl) {
    if (!slideEl || slideEl.dataset.boom !== "true") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const run = boomRun;
    window.setTimeout(() => {
      if (run !== boomRun || !slideEl.classList.contains("active")) return;
      dropMentos(28);
      window.setTimeout(() => {
        if (run !== boomRun || !slideEl.classList.contains("active")) return;
        dropMentos(18);
      }, 900);
    }, 420);
  }
  function burstFrom(el, color) {
    const rect = el.getBoundingClientRect();
    if (!rect.width && !rect.height) return;
    const board = fxBoard();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const colors = [color, "#fff6e4", "#ffd36a", "#ff5a2a", "#79b8ff", "#ff4d9a", "#c6f25a"];
    for (let i = 0; i < 36; i += 1) {
      const bit = document.createElement("i");
      const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.5;
      const dist = 120 + Math.random() * 260;
      bit.className = "burst";
      bit.style.left = `${x}px`;
      bit.style.top = `${y}px`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      bit.style.setProperty("--dy", `${Math.sin(angle) * dist + 36}px`);
      bit.style.setProperty("--rot", `${Math.random() * 520 - 260}deg`);
      board.append(bit);
      window.setTimeout(() => bit.remove(), 1100);
    }
  }

  function wheelParts(slideEl) {
    const wheel = slideEl.querySelector(".wheel");
    return {
      wheel,
      strip: wheel.querySelector(".wheel-strip"),
      reels: [...slideEl.querySelectorAll(".reel")].sort(
        (a, b) => Number(a.dataset.order) - Number(b.dataset.order)
      ),
    };
  }

  function prepareWheel(slideEl) {
    const wheel = slideEl.querySelector(".wheel");
    if (!wheel) return;
    const { strip, reels } = wheelParts(slideEl);
    reels.forEach((reel) => {
      reel.classList.remove("is-set");
      reel.querySelector(".slot").textContent = "·";
    });
    wheel.classList.remove("is-lock", "is-done", "is-busy");
    wheel.style.removeProperty("--team");
    delete wheel.dataset.step;
    strip.style.transition = "none";
    strip.style.transform = "none";
    strip.innerHTML = "<span>·</span>";
  }

  function spinNext(slideEl) {
    if (!slideEl) return;
    const { wheel, strip, reels } = wheelParts(slideEl);
    if (!wheel || wheel.classList.contains("is-busy") || wheel.classList.contains("is-done")) return;
    const step = Number(wheel.dataset.step || 0);
    const reel = reels[step];
    if (!reel) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reel.querySelector(".slot").textContent = reel.dataset.name;
      reel.classList.add("is-set");
      const next = step + 1;
      wheel.dataset.step = String(next);
      if (next >= reels.length) wheel.classList.add("is-done");
      return;
    }
    const run = wheelRun;
    const alive = () => run === wheelRun && slideEl.classList.contains("active");
    const later = (fn, ms) => {
      window.setTimeout(() => {
        if (alive()) fn();
      }, ms);
    };
    const taken = new Set(reels.slice(0, step).map((item) => item.dataset.name));
    const pool = QUIZ.teams.flatMap((team) => team.names).filter((name) => !taken.has(name));
    const target = reel.dataset.name;
    const team = QUIZ.teams[Number(reel.dataset.team)];
    const count = pool.length < 2 ? 1 : 24;
    const names = [];
    const different = (from) => {
      if (pool.length < 2) return from;
      let next = pool[Math.floor(Math.random() * pool.length)];
      if (next === from) next = pool[(pool.indexOf(next) + 1) % pool.length];
      return next;
    };
    wheel.classList.add("is-busy");
    for (let i = 0; i < count - 1; i += 1) {
      let pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick === names[names.length - 1]) pick = different(pick);
      if (pool.length > 1 && i >= count - 4 && pick === target) pick = different(target);
      names.push(pick);
    }
    names.push(target);
    wheel.classList.remove("is-lock");
    wheel.style.removeProperty("--team");
    strip.style.transition = "none";
    strip.style.transform = "translateY(0)";
    strip.innerHTML = names.map((name) => `<span>${esc(name)}</span>`).join("");
    const row = strip.querySelector("span").getBoundingClientRect().height || 56;
    window.requestAnimationFrame(() => {
      if (!alive()) return;
      strip.style.transition = "transform 3s cubic-bezier(0.1, 0.7, 0.9, 0.95)";
      strip.style.transform = `translateY(-${(names.length - 1) * row}px)`;
    });
    later(() => {
      wheel.style.setProperty("--team", team.color);
      wheel.classList.add("is-lock");
      reel.querySelector(".slot").textContent = target;
      reel.classList.add("is-set");
      burstFrom(wheel, team.color);
      const next = step + 1;
      wheel.dataset.step = String(next);
      later(() => {
        if (next >= reels.length) {
          wheel.classList.add("is-done");
          wheel.classList.remove("is-busy");
          return;
        }
        wheel.classList.remove("is-busy");
      }, 1000);
    }, 3020);
  }

  function show(nextIndex) {
    if (lock) return;
    if (nextIndex < 0 || nextIndex >= QUIZ.slides.length || nextIndex === index) return;
    const next = deck.querySelector(`[data-i="${nextIndex}"]`);
    if (!next) return;
    const prev = activeSlide();
    lock = true;
    if (prev) {
      const holdAnswer = prev.dataset.swap === "true" && prev.classList.contains("revealed");
      const holdAsk = prev.dataset.confirm === "true" && prev.dataset.swap !== "true" && prev.classList.contains("is-asking");
      prev.classList.remove("active", "no-anim");
      if (!holdAsk) prev.classList.remove("is-asking");
      if (!holdAnswer) {
        prev.classList.remove("revealed");
        if (prev.dataset.gated === "true") prev.classList.add("is-gated");
        syncSwap(prev);
      }
      prev.classList.add("leaving");
      prev.querySelectorAll("video").forEach((video) => video.pause());
    }
    next.classList.remove("no-anim", "revealed", "is-asking", "is-film", "is-seeing");
    if (next.dataset.gated === "true") next.classList.add("is-gated");
    syncSwap(next);
    next.classList.add("active");
    index = nextIndex;
    armMedia(next);
    armMedia(deck.querySelector(`[data-i="${nextIndex + 1}"]`));
    updateUi();
    stopWheel();
    stopBoom();
    stopRecall();
    snippet.clear();
    const recall = next.querySelector(".recall");
    if (recall) resetRecall(recall);
    if (next.querySelector(".wheel")) prepareWheel(next);
    playBoom(next);
    playProof(next);
    syncMusic(next);
    window.setTimeout(() => {
      if (prev) {
        prev.classList.remove("leaving", "revealed", "is-asking", "is-film", "is-seeing");
        if (prev.dataset.gated === "true") prev.classList.add("is-gated");
        syncSwap(prev);
      }
      lock = false;
    }, 620);
  }

  function syncSwap(slide) {
    if (!slide || (slide.dataset.swap !== "true" && slide.dataset.confirm !== "true")) return;
    const open = slide.classList.contains("revealed");
    const asking = slide.classList.contains("is-asking") && !open;
    slide.querySelectorAll(":scope > .inner > :not(.ask):not(.secret):not(.listen-controls)").forEach((el) => {
      if (asking || open) el.setAttribute("aria-hidden", "true");
      else el.removeAttribute("aria-hidden");
    });
    const ask = slide.querySelector(":scope > .inner > .ask");
    if (ask) ask.setAttribute("aria-hidden", asking ? "false" : "true");
    const secret = slide.querySelector(":scope > .inner > .secret");
    if (secret) secret.setAttribute("aria-hidden", open ? "false" : "true");
  }

  function holdSwap() {
    lock = true;
    window.setTimeout(() => {
      lock = false;
    }, 1000);
  }

  function forward() {
    if (lock) return;
    const slide = activeSlide();
    const wheel = slide && slide.querySelector(".wheel");
    if (wheel && !wheel.classList.contains("is-done")) {
      spinNext(slide);
      return;
    }
    if (slide && slide.classList.contains("layout-listen") && slide.classList.contains("is-seeing")) {
      show(index + 1);
      return;
    }
    if (slide && slide.dataset.film === "true" && !slide.classList.contains("is-film")) {
      slide.classList.add("is-film");
      playInlineVideo(slide);
      holdSwap();
      return;
    }
    if (slide && slide.classList.contains("layout-snippet") && slide.dataset.confirm === "true" && !slide.classList.contains("revealed")) {
      if (!slide.classList.contains("is-asking")) {
        slide.classList.add("is-asking");
        syncSwap(slide);
        snippet.reveal(slide);
        holdSwap();
        return;
      }
      slide.classList.remove("is-asking");
      slide.classList.add("revealed");
      syncSwap(slide);
      holdSwap();
      return;
    }
    if (slide && slide.dataset.confirm === "true" && !slide.classList.contains("revealed")) {
      if (!slide.classList.contains("is-asking")) {
        slide.classList.add("is-asking");
        syncSwap(slide);
        holdSwap();
        return;
      }
      if (slide.dataset.swap !== "true") {
        show(index + 1);
        return;
      }
      slide.classList.remove("is-asking");
      slide.classList.add("revealed");
      syncSwap(slide);
      holdSwap();
      return;
    }
    if (slide && slide.dataset.swap === "true" && !slide.classList.contains("revealed")) {
      slide.classList.add("revealed");
      syncSwap(slide);
      holdSwap();
      return;
    }
    if (slide && slide.dataset.gated === "true" && slide.classList.contains("is-gated")) {
      slide.classList.remove("is-gated");
      slide.classList.add("revealed");
      return;
    }
    show(index + 1);
  }

  function closeOverlays() {
    document.querySelectorAll(".overlay.open, .panel.open").forEach((el) => el.classList.remove("open"));
  }

  function toggle(id) {
    const el = document.getElementById(id);
    el.classList.toggle("open");
  }

  function openOverview() {
    const root = document.getElementById("overview");
    const items = QUIZ.slides
      .map((slide, i) => {
        const mark = (QUIZ.themes[slide.theme] || QUIZ.themes.ember).accent;
        const head = slide.kicker || slide.round || "Slide";
        const name = slideName(slide);
        return `<button type="button" data-jump="${i}" class="${i === index ? "is-on" : ""}" style="--mark:${mark}">
          <em>${pad(i + 1)}</em>
          ${name !== head ? `<strong>${esc(head)}</strong>` : ""}
          <span>${esc(name)}</span>
        </button>`;
      })
      .join("");
    root.innerHTML = `
      <div class="sheet ov-sheet">
        <div class="panel-head">
          <h2>Alle slides</h2>
          <button type="button" data-action="close" aria-label="Sluiten">×</button>
        </div>
        <div class="ov-grid">${items}</div>
      </div>`;
    root.classList.add("open");
  }

  function togglePlay(button) {
    const slide = button.closest(".slide");
    const video = slide.querySelector("video");
    if (!video || slide.classList.contains("no-media") || !video.getAttribute("src")) return;
    if (video.paused) video.play().catch(() => slide.classList.add("no-media"));
    else video.pause();
  }

  function loadDuels() {
    const ids = new Set();
    QUIZ.slides.forEach((slide) => {
      if (slide.duel) ids.add(slide.duel);
      (slide.categories || []).forEach((category) => ids.add(category.id));
    });
    const next = Object.fromEntries([...ids].map((id) => [id, { t1: "", t2: "" }]));
    try {
      const saved = JSON.parse(localStorage.getItem("quiz2026-duels") || "{}");
      ids.forEach((id) => {
        ["t1", "t2"].forEach((side) => {
          const name = saved[id] && saved[id][side];
          const team = QUIZ.teams.find((item) => item.id === side);
          if (team && team.names.includes(name)) next[id][side] = name;
        });
      });
    } catch {
      /* begin leeg */
    }
    return next;
  }

  function paintDuels() {
    document.querySelectorAll("select.pick").forEach((select) => {
      const name = (duels[select.dataset.duel] && duels[select.dataset.duel][select.dataset.side]) || "";
      if (select.value !== name) select.value = name;
      select.classList.toggle("is-on", Boolean(name));
    });
    document.querySelectorAll("[data-duelists]").forEach((el) => {
      const pick = duels[el.dataset.duelists] || {};
      const [left, right] = QUIZ.teams;
      if (!pick.t1 && !pick.t2) {
        el.classList.remove("is-set");
        el.innerHTML = "";
        return;
      }
      const who = (team, name) => `<b style="--team:${team.color}">${esc(name || "…")}</b>`;
      el.classList.add("is-set");
      el.innerHTML = `${who(left, pick.t1)}<i>tegen</i>${who(right, pick.t2)}`;
    });
  }

  function normName(value) {
    return String(value)
      .trim()
      .toLocaleLowerCase("nl")
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9]+/gi, "");
  }

  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 2;
    const rows = a.length + 1;
    const cols = b.length + 1;
    const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));
    for (let i = 0; i < rows; i += 1) dp[i][0] = i;
    for (let j = 0; j < cols; j += 1) dp[0][j] = j;
    for (let i = 1; i < rows; i += 1) {
      let best = cols;
      for (let j = 1; j < cols; j += 1) {
        const swap = a[i - 1] === b[j - 1] ? 0 : 1;
        let cost = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + swap);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          cost = Math.min(cost, dp[i - 2][j - 2] + 1);
        }
        dp[i][j] = cost;
        if (cost < best) best = cost;
      }
      if (best > 1) return 2;
    }
    return dp[a.length][b.length];
  }

  function typoMatch(key, known) {
    if (key.length < 4) return null;
    const hits = [];
    known.forEach((item) => {
      const close = item.keys.some((candidate) => candidate[0] === key[0] && editDistance(key, candidate) === 1);
      if (close) hits.push(item);
    });
    return hits.length === 1 ? hits[0] : null;
  }

  function stopRecall() {
    window.clearInterval(recallTick);
    recallTick = 0;
  }

  function resetRecall(root) {
    stopRecall();
    root.classList.remove("is-running", "is-won", "is-lost");
    delete root.dataset.goal;
    const guess = root.querySelector(".recall-guess input");
    guess.value = "";
    guess.disabled = false;
    root.querySelector(".recall-goal-input").value = "";
    root.querySelector(".recall-hits").replaceChildren();
    root.querySelector(".recall-misses").replaceChildren();
    root.querySelector(".recall-note").textContent = "";
    root.querySelector(".recall-count b").textContent = "0";
    root.querySelector(".recall-count span").textContent = "";
    root.querySelector(".recall-clock").textContent = formatClock(Number(root.dataset.seconds) || 60);
    root.querySelector(".recall-clock").classList.remove("is-late");
  }

  function finishRecall(root, won) {
    if (root.classList.contains("is-won") || root.classList.contains("is-lost")) return;
    stopRecall();
    root.classList.remove("is-running");
    root.querySelector(".recall-guess input").disabled = true;
    if (won) {
      root.classList.add("is-won");
      root.querySelector(".recall-note").textContent = "Gelukt.";
      return;
    }
    root.classList.add("is-lost");
    root.querySelector(".recall-clock").textContent = "0:00";
    root.querySelector(".recall-clock").classList.remove("is-late");
    root.querySelector(".recall-note").textContent = "Niet gehaald.";
  }

  function startRecall(root) {
    if (!root || root.classList.contains("is-running") || root.classList.contains("is-won")) return;
    const goal = Number(root.querySelector(".recall-goal-input").value);
    if (!Number.isInteger(goal) || goal < 1) return;
    root.dataset.goal = String(goal);
    root.classList.add("is-running");
    const count = root.querySelector(".recall-count");
    count.querySelector("b").textContent = "0";
    count.querySelector("span").textContent = ` / ${goal}`;
    const seconds = Number(root.dataset.seconds) || 60;
    const ends = performance.now() + seconds * 1000;
    const clock = root.querySelector(".recall-clock");
    const paint = () => {
      const left = Math.max(0, ends - performance.now());
      const show = Math.ceil(left / 1000);
      clock.textContent = formatClock(show);
      clock.classList.toggle("is-late", show > 0 && show <= 10);
      if (left <= 0) finishRecall(root, false);
    };
    paint();
    stopRecall();
    recallTick = window.setInterval(paint, 200);
    root.querySelector(".recall-guess input").focus();
  }

  function commitGuess(form) {
    const root = form.closest(".recall");
    if (!root || !root.classList.contains("is-running")) return;
    const input = form.querySelector("input");
    const typed = input.value.trim();
    input.value = "";
    if (!typed) return;
    const key = normName(typed);
    const known = [...root.querySelectorAll(".recall-key li")].map((item) => {
      const extras = (item.dataset.also || "").split("|").filter(Boolean);
      return {
        name: item.textContent,
        key: normName(item.textContent),
        keys: [normName(item.textContent), ...extras.map(normName)],
      };
    });
    const taken = (value) => root.querySelector(`.recall-hits li[data-key="${CSS.escape(value)}"]`);
    let match = known.find((item) => item.keys.includes(key));
    if (!match) match = typoMatch(key, known);
    if (!match && key.length >= 5) {
      const loose = known.filter((item) => item.keys.some((candidate) => candidate.includes(key) || key.includes(candidate)));
      if (loose.length === 1) match = loose[0];
    }
    if (match) {
      if (taken(match.key)) return;
      const chip = document.createElement("li");
      chip.dataset.key = match.key;
      chip.textContent = match.name;
      root.querySelector(".recall-hits").append(chip);
      const score = root.querySelectorAll(".recall-hits li").length;
      root.querySelector(".recall-count b").textContent = String(score);
      if (score >= Number(root.dataset.goal)) finishRecall(root, true);
      return;
    }
    const missKey = key;
    const seen = [...root.querySelectorAll(".recall-misses li")].some((item) => normName(item.textContent) === missKey);
    if (seen) return;
    const miss = document.createElement("li");
    miss.textContent = typed;
    root.querySelector(".recall-misses").append(miss);
  }

  function setDuel(duel, side, name) {
    if (!duels[duel] || !side) return;
    duels[duel][side] = name || "";
    localStorage.setItem("quiz2026-duels", JSON.stringify(duels));
    paintDuels();
  }

  function onAction(el) {
    const action = el.dataset.action;
    if (action === "next") forward();
    else if (action === "prev") show(index - 1);
    else if (action === "reveal") {
      const slide = el.closest(".slide");
      if (slide) {
        slide.classList.remove("is-gated");
        slide.classList.add("revealed");
      }
    } else if (action === "play") togglePlay(el);
    else if (action === "see") revealListen(el);
    else if (action === "snippet") snippet.play(el);
    else if (action === "pick") setDuel(el.dataset.duel, el.dataset.side, el.dataset.name);
    else if (action === "help") toggle(action);
    else if (action === "overview") {
      const overview = document.getElementById("overview");
      if (overview.classList.contains("open")) overview.classList.remove("open");
      else openOverview();
    } else if (action === "close") {
      const box = el.closest(".panel, .overlay");
      if (box) box.classList.remove("open");
    } else if (action === "start") {
      closeOverlays();
      if (index !== 0) show(0);
    }
  }

  function bindMedia(scope) {
    scope.querySelectorAll("video[data-src], img[data-src]").forEach((el) => {
      const slide = el.closest(".slide");
      const ok = () => slide.classList.remove("no-media");
      const fail = () => slide.classList.add("no-media");
      el.addEventListener("error", fail);
      el.addEventListener(el.tagName === "IMG" ? "load" : "loadeddata", ok);
      if (el.tagName === "VIDEO") {
        el.addEventListener("playing", () => {
          slide.classList.add("is-playing");
          duckMusicFor(slide, true);
        });
        el.addEventListener("pause", () => {
          slide.classList.remove("is-playing");
          duckMusicFor(slide, false);
        });
        el.addEventListener("ended", () => {
          slide.classList.remove("is-playing");
          duckMusicFor(slide, false);
        });
        return;
      }
      el.src = el.dataset.src;
    });
  }

  function revealListen(button) {
    const slide = button.closest(".slide");
    if (!slide || !slide.classList.contains("layout-listen")) return;
    slide.classList.remove("is-asking");
    slide.classList.add("is-seeing");
    syncSwap(slide);
    const video = slide.querySelector("video");
    if (!video) return;
    const start = () => {
      if (!slide.classList.contains("active") || !slide.classList.contains("is-seeing")) return;
      video.muted = false;
      video.currentTime = 0;
      video.play().catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    };
    if (!video.getAttribute("src") && video.dataset.src) video.src = video.dataset.src;
    if (video.readyState >= 2) start();
    else video.addEventListener("loadeddata", start, { once: true });
    holdSwap();
  }

  function playProof(slideEl) {
    if (!slideEl || !slideEl.classList.contains("layout-proof")) return;
    const video = slideEl.querySelector("video.shot");
    if (!video) return;
    video.controls = false;
    const start = () => {
      if (!slideEl.classList.contains("active")) return;
      video.currentTime = 0;
      video.play().catch(() => {});
    };
    if (video.readyState >= 2) start();
    else video.addEventListener("loadeddata", start, { once: true });
  }

  function playInlineVideo(slideEl) {
    if (!slideEl || !slideEl.classList.contains("layout-question")) return;
    const video = slideEl.querySelector(".stage.is-video video.shot");
    if (!video) return;
    video.muted = false;
    video.controls = false;
    const start = () => {
      if (!slideEl.classList.contains("active")) return;
      video.currentTime = 0;
      video.play().catch(() => {
        video.muted = true;
        video.play().catch(() => {});
      });
    };
    if (video.readyState >= 2) start();
    else video.addEventListener("loadeddata", start, { once: true });
  }

  function armMedia(slideEl) {
    if (!slideEl) return;
    slideEl.querySelectorAll("video[data-src]").forEach((video) => {
      if (!video.getAttribute("src")) video.src = video.dataset.src;
    });
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen();
  }

  const ambient = (() => {
    const shell = document.getElementById("ambient");
    const playlist = Array.isArray(QUIZ.music) ? QUIZ.music.filter(Boolean) : [];
    const level = 0.22;
    let player = null;
    let currentSrc = "";
    let trackIndex = 0;
    let wanted = false;
    let duck = 1;
    let volumeTimer = 0;

    function ensurePlayer() {
      if (player) return player;
      player = new Audio();
      player.preload = "auto";
      player.volume = 0;
      player.addEventListener("ended", () => {
        if (!wanted || playlist.length < 2) {
          if (wanted && playlist.length === 1) {
            player.currentTime = 0;
            player.play().catch(() => {});
          }
          return;
        }
        trackIndex = (trackIndex + 1) % playlist.length;
        playFile(playlist[trackIndex], true);
      });
      player.addEventListener("error", () => {
        if (!wanted || !playlist.length) return;
        const failed = currentSrc;
        trackIndex = (trackIndex + 1) % playlist.length;
        if (playlist[trackIndex] !== failed) playFile(playlist[trackIndex], true);
      });
      player.addEventListener("playing", () => setLive(true));
      return player;
    }

    function setLive(on) {
      if (shell) shell.classList.toggle("is-live", on);
    }

    function fadeTo(to, ms) {
      if (!player) return;
      window.clearInterval(volumeTimer);
      const start = player.volume;
      const target = Math.max(0, Math.min(1, to * duck));
      const steps = Math.max(1, Math.round((ms || 400) / 40));
      let step = 0;
      volumeTimer = window.setInterval(() => {
        step += 1;
        const t = step / steps;
        player.volume = start + (target - start) * t;
        if (step >= steps) {
          window.clearInterval(volumeTimer);
          player.volume = target;
          if (target < 0.01 && !wanted) player.pause();
        }
      }, 40);
    }

    function playFile(src, force) {
      if (!src) return false;
      ensurePlayer();
      if (!force && currentSrc === src && !player.paused) {
        fadeTo(level, 350);
        return true;
      }
      currentSrc = src;
      const href = encodeURI(src);
      if (player.dataset.track !== src) {
        player.dataset.track = src;
        player.src = href;
        player.load();
      }
      player.loop = playlist.length < 2;
      const start = () => {
        if (!wanted || currentSrc !== src) return;
        player.play().then(() => fadeTo(level, 500)).catch(() => {});
      };
      if (player.readyState >= 2) start();
      else player.addEventListener("canplay", start, { once: true });
      player.play().then(() => fadeTo(level, 500)).catch(() => {});
      return true;
    }

    function resolveTrack(slide) {
      if (typeof slide?.music === "string") {
        const name = slide.music.trim();
        if (!name || name === "true") return playlist[trackIndex % Math.max(playlist.length, 1)] || "";
        return name.includes("/") ? name : `assets/muziek/${name}`;
      }
      if (!playlist.length) return "";
      return playlist[trackIndex % playlist.length];
    }

    function unlock() {
      if (!wanted) return;
      ensurePlayer();
      if (player && player.paused && currentSrc) {
        player.play().then(() => fadeTo(level, 350)).catch(() => {});
      }
    }

    function sync(slideEl) {
      const slide = QUIZ.slides[Number(slideEl?.dataset.i)];
      const on = QUIZ.musicOn !== false && Boolean(slide?.music) && slideEl?.dataset.music === "true";
      wanted = on;
      if (!on) {
        setLive(false);
        fadeTo(0, 600);
        return;
      }
      if (Number(slideEl?.dataset.i) === 0 || !currentSrc) trackIndex = 0;
      const track = resolveTrack(slide);
      if (!track) {
        setLive(false);
        return;
      }
      playFile(track, Number(slideEl?.dataset.i) === 0 && currentSrc !== track);
      setLive(true);
      unlock();
    }

    function setDuck(amount) {
      duck = amount;
      if (player && wanted) fadeTo(level, 220);
    }

    return { unlock, sync, setDuck };
  })();

  function syncMusic(slideEl) {
    ambient.sync(slideEl);
  }

  function duckMusicFor(slideEl, playing) {
    if (!slideEl) return;
    if (slideEl.classList.contains("layout-listen") || slideEl.classList.contains("layout-proof") || slideEl.classList.contains("layout-snippet")) {
      ambient.setDuck(playing ? 0.05 : 1);
    }
  }

  const snippet = (() => {
    let audio = null;
    let stopTimer = 0;
    let activeBtn = null;
    let token = 0;

    function player() {
      if (!audio) {
        audio = new Audio();
        audio.preload = "auto";
      }
      return audio;
    }

    function clear() {
      token += 1;
      window.clearTimeout(stopTimer);
      stopTimer = 0;
      if (audio) {
        audio.onended = null;
        audio.pause();
      }
      if (activeBtn) {
        activeBtn.classList.remove("is-on");
        activeBtn = null;
      }
      duckMusicFor(activeSlide(), false);
    }

    function arm(src, from, onReady) {
      const el = player();
      const href = encodeURI(src);
      const playToken = token;
      const start = () => {
        if (playToken !== token) return;
        const kick = () => {
          if (playToken !== token) return;
          onReady(el, playToken);
        };
        if (!from || from <= 0.05) {
          try {
            el.currentTime = 0;
          } catch (err) {
            /* ignore */
          }
          kick();
          return;
        }
        const giveUp = window.setTimeout(kick, 400);
        el.addEventListener(
          "seeked",
          () => {
            window.clearTimeout(giveUp);
            kick();
          },
          { once: true }
        );
        try {
          el.currentTime = from;
        } catch (err) {
          window.clearTimeout(giveUp);
          kick();
        }
      };
      if (el.dataset.track !== src) {
        el.dataset.track = src;
        el.src = href;
        el.addEventListener("canplay", start, { once: true });
        el.load();
      } else start();
    }

    function play(button) {
      const slide = button.closest(".slide");
      const data = QUIZ.slides[Number(slide?.dataset.i)];
      const src = data?.src;
      const ms = Number(button.dataset.ms);
      const from = Number(data?.start) || 0;
      if (!slide || !src || !ms) return;
      clear();
      activeBtn = button;
      button.classList.add("is-on");
      duckMusicFor(slide, true);
      arm(src, from, (el, playToken) => {
        const playing = el.play();
        if (playing) {
          playing.catch(() => {
            if (playToken === token) clear();
          });
        }
        stopTimer = window.setTimeout(() => {
          if (playToken !== token) return;
          el.pause();
          if (activeBtn === button) {
            button.classList.remove("is-on");
            activeBtn = null;
          }
          duckMusicFor(slide, false);
        }, ms);
      });
    }

    function reveal(slideEl) {
      const data = QUIZ.slides[Number(slideEl?.dataset.i)];
      const src = data?.src;
      const from = Number(data?.start) || 0;
      if (!slideEl || !src) return;
      clear();
      duckMusicFor(slideEl, true);
      arm(src, from, (el, playToken) => {
        el.onended = () => {
          if (playToken !== token) return;
          duckMusicFor(slideEl, false);
        };
        const playing = el.play();
        if (playing) {
          playing.catch(() => {
            if (playToken === token) duckMusicFor(slideEl, false);
          });
        }
      });
    }

    return { play, clear, reveal };
  })();

  function listen() {
    document.body.addEventListener("click", (event) => {
      if (swiped) {
        swiped = false;
        return;
      }
      const jump = event.target.closest("[data-jump]");
      if (jump) {
        document.getElementById("overview").classList.remove("open");
        show(Number(jump.dataset.jump));
        return;
      }
      if (event.target.classList && event.target.classList.contains("overlay")) {
        event.target.classList.remove("open");
        return;
      }
      const action = event.target.closest("[data-action]");
      if (action) {
        onAction(action);
        return;
      }
      if (event.target.closest("video, a, .panel, .sheet, .recall, .lineup, select")) return;
      if (deck.contains(event.target)) forward();
    });

    document.addEventListener("keydown", (event) => {
      if (event.repeat) return;
      if (event.key === "Escape") {
        closeOverlays();
        return;
      }
      if (event.key === "?" || (event.key === "/" && event.shiftKey)) {
        event.preventDefault();
        toggle("help");
        return;
      }
      if (event.target.closest("input, textarea, select")) return;
      const key = event.key.toLowerCase();
      if (key === "o") {
        const overview = document.getElementById("overview");
        if (overview.classList.contains("open")) overview.classList.remove("open");
        else openOverview();
        return;
      }
      if (key === "f") {
        toggleFullscreen();
        return;
      }
      if (event.target.closest(".lineup, .snippet-controls") && (event.key === " " || event.key === "Enter")) return;
      if (document.querySelector(".overlay.open")) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(event.key)) {
        event.preventDefault();
        forward();
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(event.key)) {
        event.preventDefault();
        show(index - 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        if (index !== 0) show(0);
      } else if (event.key === "End") {
        event.preventDefault();
        show(QUIZ.slides.length - 1);
      }
    });

    window.addEventListener("hashchange", () => {
      const next = Number(String(location.hash || "").replace("#", ""));
      if (!Number.isInteger(next) || next < 1 || next > QUIZ.slides.length) return;
      if (next - 1 !== index) show(next - 1);
    });

    const submitRecall = (form) => {
      if (!form || !form.closest(".recall")) return;
      if (form.classList.contains("recall-setup")) startRecall(form.closest(".recall"));
      else if (form.classList.contains("recall-guess")) commitGuess(form);
    };

    deck.addEventListener("change", (event) => {
      const select = event.target.closest("select.pick");
      if (!select) return;
      setDuel(select.dataset.duel, select.dataset.side, select.value);
    });

    deck.addEventListener("submit", (event) => {
      if (event.target.closest(".lineup")) {
        event.preventDefault();
        return;
      }
      if (!event.target.closest(".recall")) return;
      event.preventDefault();
      submitRecall(event.target);
    });

    deck.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      const input = event.target.closest(".recall input");
      if (!input || !input.form) return;
      event.preventDefault();
      submitRecall(input.form);
    });

    deck.addEventListener(
      "touchstart",
      (event) => {
        touchX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );
    deck.addEventListener(
      "touchend",
      (event) => {
        if (touchX == null) return;
        const delta = event.changedTouches[0].clientX - touchX;
        touchX = null;
        if (Math.abs(delta) < 56) return;
        swiped = true;
        if (delta < 0) forward();
        else show(index - 1);
      },
      { passive: true }
    );
  }

  function init() {
    duels = loadDuels();
    deck.innerHTML = QUIZ.slides.map(renderSlide).join("");
    bindMedia(deck);
    paintDuels();
    const fromHash = Number(String(location.hash || "").replace("#", ""));
    index = Number.isInteger(fromHash) && fromHash >= 1 && fromHash <= QUIZ.slides.length ? fromHash - 1 : 0;
    const first = deck.querySelector(`[data-i="${index}"]`);
    first.classList.add("active");
    if (first.dataset.gated === "true") first.classList.add("is-gated");
    armMedia(first);
    armMedia(deck.querySelector(`[data-i="${index + 1}"]`));
    updateUi();
    if (first.querySelector(".wheel")) prepareWheel(first);
    playBoom(first);
    playProof(first);
    syncMusic(first);
    const armMusic = () => {
      ambient.unlock();
      syncMusic(activeSlide() || first);
    };
    document.addEventListener("pointerdown", armMusic, { once: true });
    document.addEventListener("keydown", armMusic, { once: true });
    listen();
  }

  init();
})();
