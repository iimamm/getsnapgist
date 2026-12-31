const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const percent = (share) => `${Math.round(share / 10)}%`;

new IntersectionObserver(([edge]) => $(".top").classList.toggle("solid", !edge.isIntersecting)).observe($(".edge"));

/** Calls [then] with a place from 0 to 1 while a finger or a pressed mouse moves over [area]. */
function slide(area, then) {
  const move = (e) => {
    const { left, width } = area.getBoundingClientRect();
    then(Math.min(Math.max((e.clientX - left) / width, 0), 1));
  };
  area.addEventListener("pointerdown", (e) => {
    area.setPointerCapture(e.pointerId);
    move(e);
  });
  area.addEventListener("pointermove", (e) => area.hasPointerCapture(e.pointerId) && move(e));
}

{
  const glass = $("#xray .glass");
  const range = $("input", glass);
  const cut = (at) => {
    range.value = at;
    glass.style.setProperty("--cut", `${at}%`);
  };
  range.addEventListener("input", () => cut(range.value));
  slide(glass, (at) => cut(at * 100));
}

// The words of the receipt where they were read, and what the later steps say about them.
{
  const scope = $("#scope");
  const at = ([left, top, right, bottom], pad = 0) => ({ x: left * 1.08 - pad, y: top * 1.24 - pad, w: (right - left) * 1.08 + 2 * pad, h: (bottom - top) * 1.24 + 2 * pad });
  const rect = ({ x, y, w, h }, kind = "") => `<rect class="${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${kind ? h / 2 : 10}"/>`;
  const chip = (x, y, text) => {
    const w = text.length * 17 + 38;
    return `${rect({ x: x - w / 2, y: y - 25, w, h: 50 }, "chip")}<text x="${x}" y="${y + 12}" font-size="35">${text}</text>`;
  };
  const words = DATA.words.map(([text, ...box]) => {
    const { x, y, w, h } = at(box);
    return `<text x="${x}" y="${y + h * 0.72}" font-size="${h * 0.7}" textLength="${w}" lengthAdjust="spacingAndGlyphs">${text}</text>`;
  });
  const pairs = [[3, 4, "Amount"], [5, 6, "Recipient"], [7, 8, "ID"], [9, 10, "Date"]].map(([label, value, name]) => {
    const [a, b] = [at(DATA.lines[label], 6), at(DATA.lines[value], 6)];
    const beside = b.y < a.y + a.h / 2;
    const [from, to, y] = [a.x + a.w, b.x, a.y + a.h / 2];
    return rect(a) + rect(b) + (beside ? `<path d="M${from + 12} ${y}H${to - 8}"/>${chip((from + to) / 2, y, name)}` : chip(from + 100, y, name));
  });
  const sure = DATA.words
    .filter(([text]) => /[০-৯]{3}|\d{2}/.test(text) && !text.includes(":"))
    .map(([, left, top, right, bottom, first, second]) => {
      const { x, y, w, h } = at([left, top, right, bottom]);
      const text = `${percent(first)}, then ${percent(second)}`;
      return chip(Math.min(x + w / 2, 1080 - text.length * 8.5 - 34), y + h + 23, text);
    });
  const group = (name, parts) => `<g class="${name}">${parts.join("")}</g>`;
  $("svg", scope).innerHTML = group("boxes", DATA.lines.map((line) => rect(at(line)))) + group("words", words) + group("pairs", pairs) + group("sure", sure);

  const legs = $$(".legs li");
  const show = (leg) => {
    legs.forEach((l) => l.classList.toggle("on", l === leg));
    scope.dataset.step = legs.indexOf(leg) + 1;
  };
  show(legs[0]);
  // On a phone the picture covers the upper half, so the line that decides lies lower.
  const line = matchMedia("(max-width: 899px)").matches ? 72 : 52;
  const watch = new IntersectionObserver((seen) => seen.forEach((e) => e.isIntersecting && show(e.target)), { rootMargin: `-${line}% 0px -${100 - line}% 0px` });
  legs.forEach((leg) => watch.observe(leg));
}

// One line of text, slice by slice.
{
  const NOTES = [
    "2,350.00 taka in Bangla digits. Between the last two zeros the model says “nothing new”. That is how it can tell two zeros from one wide one.",
    "The name bKash in Bangla. The eye sees ি before ব, but computers store it behind. The model answers in the order of the eye, and a few lines of code put the letters in order afterwards.",
    "A zero beside an O, in pale grey. Halfway through the line the model wavers between the two. In the app, such a place gets a mark.",
  ];
  const root = $("#reading");
  const [tape, cells, range, again] = [".tape", ".cells", ".drive input", ".again"].map((q) => $(q, root));
  const best = (slice) => slice[0][0];
  let line, timer;

  const show = (k) => {
    range.value = k;
    root.style.setProperty("--k", k);
    $$("i", cells).forEach((cell, i) => {
      cell.classList.toggle("past", i <= k);
      cell.classList.toggle("now", i === k);
    });
    $(".votes", root).innerHTML = line.slices[k]
      .map(([sign, share]) => `<b class="${sign ? "" : "none"}">${sign || "nothing new"}</b><i style="--share: ${share / 10}%"></i><span>${share < 10 ? "<1%" : percent(share)}</span>`)
      .join("");
    const signs = line.slices.slice(0, k + 1).map(best).filter((sign, i, all) => sign && sign !== all[i - 1]);
    const whole = k === line.slices.length - 1;
    $(".signs", root).innerHTML = signs.map((sign) => `<i>${sign}</i>`).join("") + (whole ? `<b>= ${line.text}</b>` : "");
  };
  const stop = () => {
    clearTimeout(timer);
    timer = 0;
    again.textContent = "Play";
  };
  const play = () => {
    stop();
    again.textContent = "Stop";
    const go = (k) => {
      show(k);
      // It waits where the model was in doubt, so that the doubt can be seen.
      if (k < range.max) timer = setTimeout(go, line.slices[k][0][1] < 800 ? 1200 : 110, k + 1);
      else stop();
    };
    go(+range.value === +range.max ? 0 : +range.value);
  };
  const choose = (nth) => {
    stop();
    line = DATA.read[nth];
    $$(".picks button", root).forEach((b, i) => b.setAttribute("aria-pressed", i === nth));
    root.style.setProperty("--n", line.slices.length);
    range.max = line.slices.length - 1;
    Object.assign($("img", tape), { src: `media/eng-line-${nth + 1}.webp`, alt: `The line ${line.text}` });
    cells.innerHTML = line.slices.map((slice, i) => `<i class="${!best(slice) ? "none" : i && best(slice) === best(line.slices[i - 1]) ? "same" : ""}">${best(slice) || "·"}</i>`).join("");
    $(".note", root).textContent = NOTES[nth];
    show(0);
  };

  $(".picks", root).append(
    ...DATA.read.map(({ text }, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.addEventListener("click", () => {
        choose(i);
        play();
      });
      return button;
    }),
  );
  range.addEventListener("input", () => {
    stop();
    show(+range.value);
  });
  slide(tape, (at) => {
    stop();
    show(Math.min(Math.floor(at * line.slices.length), +range.max));
  });
  again.addEventListener("click", () => (timer ? stop() : play()));
  choose(0);
  if (calm) show(+range.max);
  else {
    const first = new IntersectionObserver(([seen]) => {
      if (!seen.isIntersecting) return;
      first.disconnect();
      play();
    }, { threshold: 0.6 });
    first.observe(tape);
  }
}

{
  const drawn = $("#drawn");
  $$("figure", drawn).forEach((figure, i) => {
    const boxes = DATA.drawn[i].map(([l, t, r, b], k) => `<rect style="--k: ${k}" x="${l - 4}" y="${t - 2}" width="${r - l + 8}" height="${b - t + 4}"/>`);
    figure.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">${boxes.join("")}</svg>`);
  });
  const toggle = $(".switch", drawn);
  const first = new IntersectionObserver(([seen]) => seen.isIntersecting && turn(true), { threshold: 0.7 });
  const turn = (on) => {
    first.disconnect();
    toggle.setAttribute("aria-checked", on);
  };
  toggle.addEventListener("click", () => turn(toggle.getAttribute("aria-checked") !== "true"));
  first.observe($("figure", drawn));
}

// The chart reads its numbers from the table below it.
{
  const root = $("#rounds");
  const table = $("table", root);
  const rows = $$("tbody tr", table).map((tr) => [...tr.children].map((cell) => cell.textContent));
  const names = [["bn", "Bangla", 1], ["en", "English", 2]];
  const plot = document.createElement("div");
  plot.className = "plot";
  table.before(plot);
  plot.insertAdjacentHTML("beforebegin", `<p class="legend">${names.map(([kind, name]) => `<span class="${kind}"><i></i>${name}</span>`).join("")}</p>`);
  const more = document.createElement("details");
  more.innerHTML = "<summary>The numbers as a table</summary>";
  plot.after(more);
  more.append(table);

  const draw = () => {
    const [W, H, left, right, top, bottom] = [plot.clientWidth, 280, 34, 22, 14, 34];
    const x = (i) => left + ((W - left - right) * i) / (rows.length - 1);
    const y = (v) => top + (H - top - bottom) * (1 - v / 0.7);
    const step = (W - left - right) / (rows.length - 1);
    const grid = [0, 0.2, 0.4, 0.6].map((v) => `<path class="grid" d="M${left} ${y(v)}H${W - right}"/><text x="0" y="${y(v) + 5}">${v}</text>`);
    const lines = names.map(([kind, , c]) => `<path class="run ${kind}" style="stroke: var(--hue)" d="M${rows.map((r, i) => `${x(i)} ${y(r[c])}`).join("L")}"/>`);
    const spots = rows.map((r, i) => `<g class="at" tabindex="0" role="img" aria-label="Round ${r[0]}: Bangla ${r[1]}, English ${r[2]} per cent. ${r[3]}" data-i="${i}">
      <rect x="${x(i) - step / 2}" y="0" width="${step}" height="${H}" fill="transparent"/><path class="hair" d="M${x(i)} ${top}V${H - bottom}"/>
      ${names.map(([kind, , c]) => `<circle class="${kind}" style="fill: var(--hue)" cx="${x(i)}" cy="${y(r[c])}" r="5"/>`).join("")}
      <text x="${x(i)}" y="${H - 8}" text-anchor="middle">${W < 420 ? r[0] : `Round ${r[0]}`}</text></g>`);
    const last = rows.at(-1);
    const ends = `<text x="${x(0) + 12}" y="${y(rows[0][1]) + 5}">${rows[0][1]}</text><text x="${W - right + 8}" y="${y(rows.at(-2)[2]) - 16}" text-anchor="end">${last[1]} and ${last[2]}</text>`;
    plot.innerHTML = `<svg height="${H}" role="group" aria-label="Wrong letters after each round">${grid.join("")}${lines.join("")}${spots.join("")}${ends}</svg><div class="tip" hidden></div>`;
    const tip = $(".tip", plot);
    $$(".at", plot).forEach((spot) => {
      const r = rows[spot.dataset.i];
      const tell = () => {
        tip.innerHTML = names.map(([kind, name, c]) => `<div class="${kind}"><i></i><b>${r[c]}%</b> ${name}</div>`).join("") + `<span>${r[3]}</span>`;
        tip.hidden = false;
        tip.style.left = `${Math.min(Math.max(x(+spot.dataset.i) - 107, 0), W - 214)}px`;
        tip.style.top = `${y(Math.max(r[1], r[2])) + (spot.dataset.i < 1 ? 60 : -128)}px`;
      };
      ["pointerenter", "focus"].forEach((e) => spot.addEventListener(e, tell));
      ["pointerleave", "blur"].forEach((e) => spot.addEventListener(e, () => (tip.hidden = true)));
    });
  };
  let width = 0;
  new ResizeObserver(() => plot.clientWidth !== width && ((width = plot.clientWidth), draw())).observe(plot);
}

$$(".dots div").forEach((dots) => {
  dots.innerHTML = Array.from({ length: 44 }, (_, i) => `<i class="${i < dots.dataset.full ? "" : "no"}"></i>`).join("");
});

$$(".mixer .switch").forEach((knob) => {
  const mixer = $("#mixer");
  const abilities = $$(".floors li li", mixer);
  const show = () => {
    const on = $$(".switch", mixer).filter((k) => k.getAttribute("aria-checked") === "true").map((k) => k.dataset.part);
    abilities.forEach((a) => a.classList.toggle("away", !!a.dataset.needs && !on.includes(a.dataset.needs)));
    const left = abilities.filter((a) => !a.classList.contains("away")).length;
    $(".sum", mixer).textContent = on.length
      ? `${left} of ${abilities.length}. After the download all of it works without the internet.`
      : `${left} of ${abilities.length}, with nothing downloaded. Our own part of the reading is 1.4 MB and comes with the app.`;
  };
  knob.addEventListener("click", () => {
    knob.setAttribute("aria-checked", knob.getAttribute("aria-checked") !== "true");
    show();
  });
  show();
});

/** A row of buttons of which one is chosen. */
function choice(row, names, choose) {
  row.append(
    ...names.map((name, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.addEventListener("click", () => pick(i));
      return button;
    }),
  );
  const pick = (nth) => {
    [...row.children].forEach((b, i) => b.setAttribute("aria-pressed", i === nth));
    choose(nth);
  };
  return pick;
}
const plainText = (s) => s.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
const once = (area, then) => {
  const watch = new IntersectionObserver(([seen]) => seen.isIntersecting && (watch.disconnect(), then()), { threshold: 0.4 });
  watch.observe(area);
  // Whoever has begun to choose is not interrupted.
  area.addEventListener("click", () => watch.disconnect(), { once: true });
};
const card = (nth, more = "") => `<div class="hit"><i style="--x: ${nth % 7}; --y: ${Math.floor(nth / 7)}"></i><p><b>${CARDS[nth][0]}</b>${CARDS[nth][1]}</p>${more}</div>`;

// A page on its way through the four questions of Gemma, and the last look of the code.
{
  const bench = $("#bench");
  const STEPS = ["Sort the lines", "Give it a name", "Write notes", "Compare", "Look for gaps"];
  const [phases, sheet, made, note] = [".phases", ".sheet", ".made", ".note"].map((q) => $(q, bench));
  let page, timer;
  const COMPARED = [
    "Now Gemma gets its own sentences back, as if somebody careless had written them. “Various spices” stands nowhere in the recipe, so it strikes that sentence out itself.",
    "Now Gemma gets its own sentences back, as if somebody careless had written them. This time every one of them holds.",
    "Now Gemma gets its own sentences back, as if somebody careless had written them. None of them stands like that in the text, so the card goes without a summary. The facts stay.",
  ];
  const say = (step) => {
    const kept = page.lines.filter(([, kind]) => kind === "content").length;
    return [
      `Gemma gives every line one of five names. Here ${kept} of ${page.lines.length} are content, and the rest goes. What Gemma calls a button still stays if it holds a phone number, a mail address or an ID.`,
      "A title and a short summary, in the language of the page.",
      "What a person would want to keep, sorted under headings. Gemma copies names, numbers and dates as they stand.",
      COMPARED[PAGES.indexOf(page)],
      `At last the code goes through the page alone and looks for dates, amounts, numbers and mail addresses that nobody has mentioned. ${page.forgotten.length ? "Gemma forgot the deadline and where to write to. The code puts both lines back, word for word." : "Here nothing is missing."} All this took ${(page.ms / 1000).toFixed(1)} seconds on a Mac.`,
    ][step - 1];
  };
  const show = (step) => {
    bench.dataset.step = step;
    [...phases.children].forEach((li, i) => {
      li.classList.toggle("past", i + 1 < step);
      li.firstChild.setAttribute("aria-current", i + 1 === step ? "step" : "false");
    });
    note.innerHTML = `<b>${STEPS[step - 1]}.</b> ${say(step)}`;
  };
  const stop = () => clearTimeout(timer);
  const play = (step = 1) => {
    show(step);
    if (step < 5) timer = setTimeout(play, 3200, step + 1);
  };
  phases.append(
    ...STEPS.map((name, i) => {
      const li = document.createElement("li");
      li.innerHTML = `<button type="button">${name}</button>`;
      li.firstChild.addEventListener("click", () => {
        stop();
        show(i + 1);
      });
      return li;
    }),
  );
  const pick = choice($(".picks", bench), PAGES.map((p) => p.name), (nth) => {
    stop();
    page = PAGES[nth];
    sheet.innerHTML = page.lines.map(([text, kind]) => `<li class="${kind}"><span>${plainText(text)}</span><em>${kind}</em></li>`).join("");
    made.innerHTML =
      `<div class="named"><h3>${plainText(page.title)}</h3><p>${page.summary.map(([s, ok]) => `<span class="${ok ? "" : "wrong"}">${plainText(s)}</span>`).join(" ")}</p></div>` +
      `<div class="noted">${page.notes.map(([head, items]) => `${head ? `<h4>${plainText(head)}</h4>` : ""}<ul>${items.map(([label, text]) => `<li>${label ? `<b>${plainText(label)}</b> ` : ""}${plainText(text)}</li>`).join("")}</ul>`).join("")}</div>` +
      (page.forgotten.length ? `<div class="found"><h4>Also in the image</h4><ul>${page.forgotten.map((line) => `<li>${plainText(line)}</li>`).join("")}</ul></div>` : "");
    calm ? show(5) : play();
  });
  pick(0);
  stop();
  if (!calm) {
    show(1);
    once(bench, () => play());
  }
}

const same = (s) =>
  s
    .replace(/[০-৯]/g, (d) => d.charCodeAt(0) - 0x9e6)
    .replace(/[\u00a0\u202f\u2009]/g, " ")
    .replace(/[\u09dc\u09dd\u09df]/g, (c) => ({ "\u09dc": "\u09a1\u09bc", "\u09dd": "\u09a2\u09bc", "\u09df": "\u09af\u09bc" })[c])
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
const numbersOf = (s) => s.match(/\d+(?:[.,:/-]\d+)*/g) ?? [];
const wordsOf = (s) => s.match(/[\p{L}\p{M}]+/gu) ?? [];
const plain = (n) => n.replaceAll(",", "").replace(/(?<=\d)\.0+$/, "").replace(/^0+(?=\d)/, "");
const halves = (n) => n.split(/[:/-]/).map(plain);

/** What the text of a page backs up, by the rule of the app. */
function support(page) {
  const text = same(page);
  const numbers = new Set(numbersOf(text).flatMap((n) => [plain(n), ...halves(n)]));
  const words = new Set(wordsOf(text));
  const known = (word) =>
    words.has(word) ||
    (word.length > 3 &&
      [...words].some((w) => {
        if (w.length < 4) return false;
        const [short, long] = w.length < word.length ? [w, word] : [word, w];
        let i = 0;
        while (i < short.length && short[i] === long[i]) i++;
        return i >= 4 && i >= 0.6 * long.length;
      }));
  return (sentence) => {
    const s = same(sentence);
    const missing = numbersOf(s).filter((n) => !numbers.has(plain(n)) && (halves(n).length < 2 || !halves(n).every((h) => numbers.has(h))));
    const long = wordsOf(s).filter((w) => w.length >= (/[\u0980-\u09ff]/.test(w) ? 3 : 4));
    const strange = long.filter((w) => !known(w));
    const letters = (list) => list.reduce((n, w) => n + w.length, 0);
    const share = missing.length ? 0 : long.length ? 1 - letters(strange) / letters(long) : 1;
    return { missing, strange, share, copied: text.includes(s) };
  };
}

{
  const root = $("#smuggle");
  const [form, field, verdict] = ["form", "input", ".verdict"].map((q) => $(q, root));
  const recipe = PAGES[0].lines.filter(([, kind]) => kind === "content").map(([text]) => text);
  const backs = support(recipe.join("\n"));
  const TRIES = ["Cook the beef for 5 hours.", "Serve it with salad and lemon.", "Cook the beef for 15 minutes.", "The beef is marinated for 1 hour.", "Cook the beef in mustard oil until tender."];
  const judge = () => {
    const said = field.value.trim();
    if (!said) return;
    const { missing, strange, share, copied } = backs(said);
    const [good, text] = missing.length
      ? [false, `Stopped by the code. There is no ${missing.join(" and no ")} in the recipe.`]
      : share < 0.55
        ? [false, `Stopped by the code. Too many of its words stand nowhere in the recipe: ${strange.join(", ")}.`]
        : copied
          ? [true, "Let through. It stands in the recipe word for word, so there is nothing left to check."]
          : said in VERDICTS
            ? [VERDICTS[said], `The code finds its words and numbers in the recipe, so Gemma has to compare the sentence with the text once more. Its real verdict: ${VERDICTS[said] ? "right" : "wrong, and the sentence is dropped"}.`]
            : [null, "The code finds enough of its words and all of its numbers in the recipe. In the app, Gemma would now compare the sentence with the text once more. It is too large for this page, so here the test ends."];
    verdict.className = `verdict ${good === null ? "open" : good ? "good" : "bad"}`;
    verdict.textContent = text;
  };
  const pick = choice($(".picks", root), TRIES, (nth) => {
    field.value = TRIES[nth];
    judge();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    $$(".picks button", root).forEach((b) => b.setAttribute("aria-pressed", b.textContent === field.value.trim()));
    judge();
  });
  pick(0);
}

// The same search by words and by meaning.
{
  const root = $("#finding");
  const [words, meaning] = $$(".ways > div", root);
  const strip = $(".strip", root);
  const NOTES = [
    "“Dal” stands on none of the cards. The card says “Lentil soup”.",
    "Neither “light” nor “desk” stands on the card. It says “Reading Lamp, brass”.",
    "The notice is in Bangla: আগামী রবিবার অফিস বন্ধ থাকবে. Meaning does not care about the language.",
    "Asked in Bangla, found on an English card.",
    "Both errors come up, the one of the website and the one of the Python script.",
    "A limit is a limit. It is taken out of the question, and both ways let only the four larger payments through.",
    "A miss. The chat about the wifi password comes out a little closer than the headphones, so the right card is only second.",
  ];
  const place = (near) => `${Math.min(Math.max((near - 440) / 3.6, 0), 100)}%`;
  strip.innerHTML = `<b style="left: ${place(620)}">close enough</b>${CARDS.map((_, i) => `<i style="--row: ${i % 4}" title="${CARDS[i][0]}"></i>`).join("")}`;
  choice($(".picks", root), SEARCHES.map((s) => (s.en ? `${s.q} (${s.en})` : s.q)), (nth) => {
    const s = SEARCHES[nth];
    $(".chips", words).innerHTML = s.terms.map((t) => `<span>${t}</span>`).join("");
    $(".hits", words).innerHTML = s.words.length ? s.words.slice(0, 4).map((c) => card(c)).join("") : "<p>No card has these words.</p>";
    $(".hits", meaning).innerHTML = s.meaning.slice(0, s.words.length > 2 ? 4 : 3).map((c) => card(c, `<span>${(s.near[c] / 10).toFixed(0)}%</span>`)).join("");
    $$("i", strip).forEach((dot, i) => {
      dot.style.left = place(s.near[i]);
      dot.className = s.meaning.includes(i) ? "yes" : "";
    });
    $(".note", root).textContent = NOTES[nth];
  })(0);
}

// A question on its way to the answer.
{
  const root = $("#asking");
  const stations = $(".stations", root);
  const chips = (list) => `<p class="chips">${list.map((t) => `<span>${plainText(t)}</span>`).join("")}</p>`;
  const cards = (list) => `<div class="hits">${list.join("")}</div>`;
  const day = (iso) => new Date(`${iso}T12:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const station = (name, body, seen = "") => `<li class="${seen}"><h3>${name}</h3><div>${body}</div></li>`;
  const steps = (a) => {
    const apart = station("Take it apart", chips(a.terms));
    if (a.added)
      return [
        apart,
        station("Find the cards", `${cards(a.added.map(([c]) => card(c)))}<p>Every word of the question is understood: a service, and that it is about a sum.</p>`),
        station("Ask Gemma", "<p>Not needed. The app adds up by itself.</p>"),
        station("You see", `<p class="reply"><b>৳${a.total.toLocaleString("en-IN")}</b><small>From ${a.added.length} payments</small></p>`, "seen"),
      ];
    const { line, answer, found } = a.said;
    const found2 = a.days.length
      ? `${cards(a.read.map((c) => card(c)))}<p>Found by the calendar: ${a.days.map(([d]) => day(d)).join(", then ")}.</p>`
      : `${cards(a.read.map((c) => card(c)))}${a.q.includes("books") ? "<p>The lamp comes along because “Reading” begins with “read”.</p>" : a.read.length === 1 ? "<p>One card is enough.</p>" : ""}`;
    const check = !found
      ? "<p>Nothing to check. Gemma itself says that the answer is on none of these cards.</p>"
      : !a.check.length
        ? "<p>The sentence is copied from the card word for word, so there is nothing to compare.</p>"
        : a.check[0] === "right"
          ? "<p>The numbers stand on the card. The sentence is in Gemma’s own words, so it has to compare it with the card once more. Verdict: right.</p>"
          : "<p>The sentence is in Gemma’s own words, so it has to compare it with the card once more. Verdict: wrong. The line it copied is really on the card and takes its place.</p>";
    return [
      apart,
      station("Find the cards", found2),
      station("Ask Gemma", `<dl><dt>line</dt><dd>${plainText(found ? line : "")  || "none that fits"}</dd><dt>answer</dt><dd>${plainText(answer) || "none"}</dd><dt>found</dt><dd>${found ? "yes" : "no"}</dd></dl>`),
      station("Check the answer", check),
      station(
        "You see",
        `<div class="reply"><p>${a.shown ? plainText(a.shown) : "I could not find that in your cards."}</p>${a.quote ? `<small>On the card: “${plainText(a.quote)}”</small>` : ""}<small>${a.shown ? "From these cards" : "These come closest:"}</small>${cards(a.from.map((c) => card(c)))}</div>`,
        "seen",
      ),
    ];
  };
  const pick = choice($(".picks", root), ASKED.map((a) => (a.en ? `${a.q} (${a.en})` : a.q)), (nth) => {
    const a = ASKED[nth];
    stations.innerHTML = steps(a).join("") + `<li class="took">${a.ms < 100 ? "A millisecond" : `${(a.ms / 1000).toFixed(1)} seconds`}, on a Mac.</li>`;
    $$("li", stations).forEach((li, i) => li.style.setProperty("--k", i));
  });
  pick(0);
  if (!calm) once(root, () => pick(0));
}
