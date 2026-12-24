const $ = (q, root = document) => root.querySelector(q);
const $$ = (q, root = document) => [...root.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const both = (en, bn) => `<span class="en">${en}</span><span class="bn" lang="bn">${bn}</span>`;
const icon = (name) => `<svg class="i" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const bangla = (text) => String(text).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const press = (buttons, on) => buttons.forEach((b) => b.setAttribute("aria-pressed", b === on));

/* The bar at the top gets a ground once the page moves, and the hero plays only while it is in view */

new IntersectionObserver(([edge]) => $(".top").classList.toggle("solid", !edge.isIntersecting)).observe($(".edge"));
new IntersectionObserver(([stage]) => stage.target.classList.toggle("run", stage.isIntersecting), { threshold: 0.3 }).observe($("#stage"));

/* Cards, as the app shows them in a list */

const KINDS = {
  payment: { icon: "receipt", shape: "torn", en: "Payment", bn: "পেমেন্ট", many: ["Payments", "পেমেন্ট"] },
  ticket: { icon: "ticket", shape: "", en: "Ticket", bn: "টিকিট", many: ["Tickets", "টিকিট"] },
  chat: { icon: "chat", shape: "bubble", en: "Chat", bn: "চ্যাট", many: ["Chats", "চ্যাট"] },
  product: { icon: "tag", shape: "tag", en: "Shopping", bn: "কেনাকাটা", many: ["Shopping", "কেনাকাটা"] },
  code: { icon: "code", shape: "dark", en: "Code", bn: "কোড", many: ["Code and errors", "কোড ও এরর"] },
  place: { icon: "place", shape: "", en: "Place", bn: "ঠিকানা", many: ["Places and contacts", "ঠিকানা ও যোগাযোগ"] },
};

// What the app made of the sample screenshots, newest first. "text" is what it read.
const CARDS = [
  { id: "prod_shoe", type: "product", amount: 3200, sub: "Running Shoes, navy", text: "Running Shoes, navy ৳3,200 In stock Delivery in 3 days Ratings 4.4 Add to cart Buy now price" },
  { id: "prod_hp", type: "product", amount: 2490, sub: "Wireless Headphones", text: "Wireless Headphones ৳2,490 In stock Free shipping Ratings 4.6 Add to cart Buy now price" },
  { id: "tick_en", type: "ticket", route: ["Dhaka", "Sylhet"], date: "2027-01-02", rest: "22:15 · C3", text: "Intercity Bus Ticket Dhaka to Sylhet Journey Date 02 Jan 2027 Departure 22:15 Seat C3 PNR TST4X9QZ Please arrive 20 minutes early" },
  { id: "tick_cox", type: "ticket", route: ["Chattogram", "Rangamati"], date: "2027-01-15", rest: "08:30 · B2", text: "Bus Ticket Chattogram to Rangamati Journey Date 15 Jan 2027 Departure 08:30 Seat B2 PNR TSTR77KD Show this ticket at the counter" },
  { id: "tick_bn", type: "ticket", route: ["ঢাকা", "চট্টগ্রাম"], date: "2026-12-24", rest: "07:45 · 42", text: "আন্তঃনগর ট্রেন টিকিট ঢাকা থেকে চট্টগ্রাম যাত্রার তারিখ ২৪ ডিসেম্বর ২০২৬ ছাড়ার সময় ৭:৪৫ আসন ৪২ ভাড়া ৳৪৫০ শুভ যাত্রা" },
  { id: "prod_panj", type: "product", amount: 1280, sub: "সুতি পাঞ্জাবি", text: "সুতি পাঞ্জাবি দাম ৳১,২৮০ স্টকে আছে ১৭টি তিন দিনের মধ্যে ডেলিভারি কার্টে নিন কিনুন price" },
  { id: "prod_lamp", type: "product", amount: 1150, sub: "Reading Lamp, brass", text: "Reading Lamp, brass ৳1,150 In stock Free shipping Ratings 4.8 Add to cart Buy now price" },
  { id: "place_clinic", type: "place", head: "Green Road Clinic", sub: "01700000008", text: "Green Road Clinic Address: House 12, Road 7, Dhaka Open now until 9 PM Phone 01700000008 Directions" },
  { id: "place_cafe", type: "place", head: "Lake View Cafe", sub: "01700000009", text: "Lake View Cafe Address: House 3, Road 27, Dhaka Open now until 11 PM Phone 01700000009 Directions" },
  { id: "pay_send_en", type: "payment", app: "bKash", amount: 1500, party: "01700000001", date: "2026-12-12", text: "bKash Send Money Successful Amount ৳1,500.00 To 01700000001 Charge ৳5.00 TrxID TST7K2X9QP Date 12/12/2026 2:05 PM Back to home" },
  { id: "pay_bkash_bn", type: "payment", app: "bKash", amount: 2350, party: "01700000003", date: "2026-12-18", text: "বিকাশ পেমেন্ট সফল পরিমাণ ৳২,৩৫০.০০ প্রাপক ০১৭০০০০০০০৩ ট্রানজেকশন আইডি TSTB55K1LM তারিখ ১৮/১২/২০২৬ ১১:২০ হোমে ফিরে যান" },
  { id: "pay_nagad", type: "payment", app: "Nagad", amount: 5000, party: "01700000005", date: "2026-12-14", text: "নগদ ক্যাশ আউট সফল পরিমাণ ৳৫,০০০.০০ এজেন্ট ০১৭০০০০০০০৫ ট্রানজেকশন আইডি TSTN72Q4WX তারিখ ১৪/১২/২০২৬ ১৬:১০ ঠিক আছে" },
  { id: "pay_rent", type: "payment", app: "City Bank", amount: 18000, date: "2026-12-01", text: "City Bank Transfer Complete Amount ৳18,000.00 Transaction ID TSTC55R2VN Date 01 Dec 2026 10:02 AM Note December rent New transfer" },
  { id: "pay_bill", type: "payment", amount: 3480, date: "2026-12-08", text: "Electricity bill Bill Payment Successful Total paid ৳3,480.00 Transaction ID TSTE90B6KD Meter SAMPLE 0042 Date 08 Dec 2026 9:15 AM Download receipt" },
  { id: "pay_dark", type: "payment", amount: 780, date: "2026-12-19", text: "Grocery Mart Payment Successful Amount ৳780.00 Transaction ID TSTG31M8PZ Date 19 Dec 2026 8:32 PM Done" },
  { id: "code_py", type: "code", head: "TypeError: unsupported operand type(s)", text: "$ python app.py Traceback (most recent call last): File app.py line 12 in main total = price + tax TypeError: unsupported operand type(s) for +: int and str" },
  { id: "chat_rahim", type: "chat", app: "Messenger", head: "Rahim", sub: "Are we still meeting tomorrow? Yes, 4 PM at the office Bring the signed papers please", text: "Rahim Active now Are we still meeting tomorrow? Yes, 4 PM at the office Bring the signed papers please Sure, see you there Type a message" },
  { id: "chat_karim", type: "chat", app: "Messenger", head: "করিম", sub: "কাল সকালে বাজারে যাবো ঠিক আছে, আমি নয়টায় আসব মাছ আর সবজি আনতে হবে", text: "করিম Active now কাল সকালে বাজারে যাবো ঠিক আছে, আমি নয়টায় আসব মাছ আর সবজি আনতে হবে আচ্ছা, মনে থাকবে Type a message" },
];

const MONTHS = { 1: ["Jan", "জানু"], 12: ["Dec", "ডিসে"] };
const taka = (n) => `৳${n.toLocaleString("en-IN")}`;
function day(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return [`${MONTHS[m][0]} ${d}, ${y}`, bangla(`${d} ${MONTHS[m][1]}, ${y}`)];
}

function slip(card) {
  const kind = KINDS[card.type];
  const [en, bn] = card.date ? day(card.date) : ["", ""];
  const head = card.amount ? both(taka(card.amount), bangla(taka(card.amount))) : (card.route?.join(" → ") ?? card.head);
  const more = [card.party, card.rest].filter(Boolean);
  const sub = card.date ? both(...[en, bn].map((d) => (card.party ? `${card.party} · ${d}` : [d, ...more].join(" · ")))) : card.sub;
  return `<div class="lift"><div class="slip card ${card.type} ${kind.shape}">
    <p class="kind">${icon(kind.icon)}<b>${card.app ?? both(kind.en, kind.bn)}</b></p>
    <p class="head${card.amount ? " big" : ""}">${head}</p>
    ${sub ? `<p class="sub">${sub}</p>` : ""}
    <img class="thumb" src="media/thumbs/${card.id}.webp" width="168" height="240" alt="">
  </div></div>`;
}

/* Film: silent and by itself while it is in view, or with sound when someone asks for it */

{
  const video = $("#promo");
  const [button, sound] = [$("#promo-button"), $("#promo-sound")];
  const parts = $$("#steps button").map((el, i, all) => ({
    el,
    from: i && Number(el.dataset.at),
    to: Number(all[i + 1]?.dataset.at ?? 36),
  }));
  let wanted = !calm;
  const set = (b, on, name) => {
    b.dataset.on = on;
    $("use", b).setAttribute("href", `#i-${name}`);
  };
  const show = () => {
    set(button, !video.paused, video.paused ? (video.ended ? "replay" : "play") : "pause");
    set(sound, !video.muted, video.muted ? "mute" : "loud");
  };
  const start = () => {
    if (!video.src) video.src = `media/promo-${matchMedia("(max-width: 700px)").matches ? "tall" : "wide"}.mp4`;
    video.play().catch(show);
  };
  // With sound it plays once, from the start. Silent, it repeats.
  const hear = (on) => {
    video.muted = !on;
    video.loop = !on;
    if (on) {
      if (video.currentTime > 1) video.currentTime = 0;
      wanted = true;
      start();
    }
    show();
  };
  const toggle = () => {
    wanted = video.paused;
    wanted ? start() : video.pause();
  };
  ["play", "pause", "volumechange"].forEach((e) => video.addEventListener(e, show));
  video.addEventListener("ended", () => {
    wanted = false;
    show();
  });
  video.addEventListener("timeupdate", () =>
    parts.forEach(({ el, from, to }) =>
      el.style.setProperty("--at", Math.min(Math.max((video.currentTime - from) / (to - from), 0), 1)),
    ),
  );
  button.addEventListener("click", toggle);
  video.addEventListener("click", toggle);
  sound.addEventListener("click", () => hear(video.muted));
  $('.hero [href="#video"]').addEventListener("click", () => hear(true));
  // A step shows its part of the film.
  parts.forEach(({ el }) =>
    el.addEventListener("click", () => {
      wanted = true;
      start();
      video.currentTime = Number(el.dataset.at);
      video.parentElement.scrollIntoView({ block: "nearest" });
    }),
  );
  new IntersectionObserver((seen) => (seen.at(-1).isIntersecting && wanted ? start() : video.pause()), { threshold: 0.35 }).observe(
    video.parentElement,
  );
}

/* Find: the word search of the app, made small. It follows query_parser.dart and card_store.dart. */

const TYPES = {
  payment: ["payment", "payments", "receipt", "পেমেন্ট", "লেনদেন"],
  ticket: ["ticket", "tickets", "টিকিট", "টিকেট"],
  chat: ["chat", "chats", "চ্যাট", "মেসেজ"],
  code: ["code", "error", "কোড"],
  place: ["address", "ঠিকানা"],
  product: ["product", "পণ্য"],
};
const SERVICES = { bkash: "bkash", বিকাশ: "bkash", nagad: "nagad", নগদ: "nagad" };
const SAME = [
  ["train", "ট্রেন", "railway", "রেল"],
  ["bus", "বাস", "coach"],
  ["electricity", "বিদ্যুৎ", "desco", "dpdc", "current"],
  ["bill", "বিল"],
  ["rent", "ভাড়া"],
  ["phone", "mobile", "ফোন", "মোবাইল"],
  ["bank", "ব্যাংক"],
  ["price", "দাম", "মূল্য"],
];
const SKIP = new Set("the a an of from my in on for to show find me with s er এর র আমার দেখাও খুঁজে দাও টা সব".split(" "));
const ENDINGS = ["গুলো", "গুলি", "ের", "এর", "টা", "টি", "র"];

// Bangla digits become 0 to 9, and letters that can be written in two ways become one.
const plain = (text) =>
  text.normalize("NFC").toLowerCase().replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/\u09a1\u09bc/g, "\u09dc").replace(/\u09a2\u09bc/g, "\u09dd").replace(/\u09af\u09bc/g, "\u09df");
const split = (text) => plain(text).split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
const same = SAME.map((group) => group.map(plain));
for (const card of CARDS) card.words = split([card.text, card.app, card.amount, card.party, card.date].filter(Boolean).join(" "));

function understand(query) {
  let text = ` ${plain(query)} `;
  const found = { types: [], groups: [] };
  const take = (pattern, key) => {
    const m = found[key] === undefined && text.match(pattern);
    if (!m) return;
    found[key] = Number(m[1].replace(/,/g, ""));
    text = text.replace(m[0], " ");
  };
  const num = "(\\d[\\d,]*(?:\\.\\d+)?)";
  const unit = "\\s*(?:৳|tk\\.?|taka|bdt|টাকা)(?:র|এর)?(?=\\s)";
  take(new RegExp(`(?<=\\s)(?:over|above|more than)\\s+৳?\\s*${num}(?:${unit})?`), "min");
  take(new RegExp(`(?<=\\s)(?:under|below|less than)\\s+৳?\\s*${num}(?:${unit})?`), "max");
  take(new RegExp(`৳?\\s*${num}(?:${unit})?\\s*(?:এর\\s+)?(?:বেশি|উপরে|ওপরে)(?=\\s)`), "min");
  take(new RegExp(`৳?\\s*${num}(?:${unit})?\\s*(?:এর\\s+)?(?:কম|নিচে|মধ্যে|ভেতরে)(?=\\s)`), "max");
  if ((found.min ?? found.max) === undefined) {
    take(new RegExp(num + unit), "exact");
    take(new RegExp(`(?:৳|tk\\.?|bdt)\\s*${num}`), "exact");
  }

  for (const word of split(text)) {
    if (SKIP.has(word)) continue;
    const end = ENDINGS.map(plain).find((e) => word.length > e.length + 2 && word.endsWith(e));
    const forms = end ? [word, word.slice(0, -end.length)] : [word];
    const type = Object.keys(TYPES).find((t) => TYPES[t].some((w) => forms.includes(plain(w))));
    const service = Object.keys(SERVICES).find((s) => forms.includes(plain(s)));
    if (service) found.groups.push([SERVICES[service]]);
    else if (type) found.types.push(type);
    else found.groups.push([...forms, ...(same.find((g) => g.some((w) => forms.includes(w))) ?? [])]);
  }
  return found;
}

function look(query) {
  const q = understand(query);
  if (!q.types.length && !q.groups.length && (q.min ?? q.max ?? q.exact) === undefined) return { q, cards: CARDS };
  const fits = (card) =>
    (!q.types.length || q.types.includes(card.type)) &&
    (q.min === undefined || card.amount >= q.min) &&
    (q.max === undefined || card.amount <= q.max) &&
    (q.exact === undefined || card.amount === q.exact);
  const holds = (card) => (group) => group.some((start) => card.words.some((w) => w.startsWith(start)));
  const pool = CARDS.filter(fits);
  const all = pool.filter((card) => q.groups.every(holds(card)));
  return { q, cards: all.length || q.groups.length < 2 ? all : pool.filter((card) => q.groups.some(holds(card))) };
}

// What someone types at that moment, and what the card has for them.
const MOMENTS = [
  { en: ["bKash 2350", "Open the card, and the ID is there to copy: TSTB55K1LM"], bn: ["বিকাশ ২৩৫০", "কার্ড খুললেই আইডি, কপি করে নিন: TSTB55K1LM"] },
  { en: ["bus ticket", "The time and the seat are on the card"], bn: ["বাসের টিকিট", "সময় আর সিট কার্ডেই লেখা আছে"] },
  { en: ["Rahim", "The card holds the chat: “Bring the signed papers please”"], bn: ["করিম", "চ্যাটের কথা কার্ডেই আছে: “মাছ আর সবজি আনতে হবে”"] },
  { en: ["payments over 2000 taka", "It tells you what it understood, then shows the cards"], bn: ["২০০০ টাকার বেশি পেমেন্ট", "কী বুঝেছে তা জানায়, তারপর কার্ড দেখায়"] },
];

{
  const input = $("#query");
  const list = $("#cards");
  const buttons = $$("#moments button");
  let at = 0;
  let typing;
  // As the app says it back: what the words were taken to mean.
  const said = ({ types, min, max, exact }) => {
    const parts = types.map((t) => KINDS[t].many);
    if (exact !== undefined) parts.push([taka(exact), bangla(taka(exact))]);
    if (min !== undefined) parts.push([`over ${taka(min)}`, `${bangla(taka(min))} বা বেশি`]);
    if (max !== undefined) parts.push([`up to ${taka(max)}`, `${bangla(taka(max))} বা কম`]);
    return parts;
  };
  const show = (moment) => {
    const { q, cards } = look(input.value);
    const parts = said(q);
    const count = [`${cards.length} ${cards.length === 1 ? "card" : "cards"}`, `${bangla(cards.length)}টি কার্ড`];
    const answer = moment ? `<b>${both(moment.en[1], moment.bn[1])}</b>` : "";
    $("#said").innerHTML = answer + both(...[0, 1].map((n) => [count[n], ...parts.map((p) => p[n])].join(" · ")));
    list.innerHTML = cards.length
      ? cards.map((card, n) => `<li style="--n:${n}">${slip(card)}</li>`).join("")
      : `<li class="none"><b>${both("No cards match", "কিছু পাওয়া যায়নি")}</b>${both("Try fewer words.", "কম শব্দ দিয়ে খুঁজুন।")}</li>`;
  };
  const words = () => MOMENTS[at][document.documentElement.lang][0];
  const settle = () => {
    clearInterval(typing);
    input.value = words();
    press(buttons, buttons[at]);
    list.classList.remove("new");
    show(MOMENTS[at]);
  };
  const ask = (i) => {
    at = i;
    if (calm) return settle();
    clearInterval(typing);
    press(buttons, buttons[i]);
    // By whole letters, because Bangla ones are made of several characters.
    const letters = [...new Intl.Segmenter("bn").segment(words())].map((part) => part.segment);
    let n = 0;
    input.value = $("#said").textContent = list.textContent = "";
    typing = setInterval(() => {
      input.value = letters.slice(0, ++n).join("");
      if (n < letters.length) return;
      clearInterval(typing);
      list.classList.remove("new");
      show(MOMENTS[i]);
      void list.offsetWidth; // starts the animation again
      list.classList.add("new");
    }, 55);
  };
  buttons.forEach((button, i) => button.addEventListener("click", () => ask(i)));
  // The first tap stops the demo and marks its words, so that your own take their place.
  input.addEventListener("focus", () => {
    if (at === null) return;
    settle();
    input.select();
    input.addEventListener("click", () => input.select(), { once: true });
  });
  input.addEventListener("input", () => {
    clearInterval(typing);
    at = null;
    press(buttons);
    list.classList.remove("new");
    show();
  });
  $("#search").addEventListener("submit", (e) => e.preventDefault());
  document.addEventListener("speak", () => {
    input.placeholder = document.documentElement.lang === "bn" ? "বাসের টিকিট, ২০০০ টাকার বেশি" : "bus ticket, over 2000 taka";
    if (at !== null) settle();
  });
  const first = new IntersectionObserver(
    (seen) => {
      if (!seen.at(-1).isIntersecting) return;
      first.disconnect();
      if (at === 0) ask(0);
    },
    { threshold: 0.5 },
  );
  first.observe($(".finder"));
}

/* Airplane mode */

$("#plane").addEventListener("click", ({ currentTarget: s }) => s.setAttribute("aria-checked", s.getAttribute("aria-checked") !== "true"));

/* Store links, from links.js */

for (const [id, name] of [["googlePlay", "Google Play"], ["appStore", "App Store"]]) {
  if (LINKS[id]) $(`#${id} .soon`).outerHTML = `<a class="btn green" href="${LINKS[id]}">${both("Get it", "নিন")}<span class="unseen"> ${name}</span></a>`;
}
{
  const row = $("#android");
  if (LINKS.android) {
    const version = LINKS.android.match(/\d+(\.\d+)+/)?.[0] ?? "";
    const tell = (size) => {
      const parts = [version, size].filter(Boolean).join(" · ");
      $("small", row).innerHTML = both(parts, bangla(parts));
    };
    $("a", row).href = LINKS.android;
    tell("");
    fetch(LINKS.android, { method: "HEAD" })
      .then((r) => r.ok && tell(`${Math.round(r.headers.get("content-length") / 1e6)} MB`))
      .catch(() => {});
  } else {
    row.remove();
    $("#faq-apk").remove();
    $(".how").remove();
  }
}

/* What is still below the window glides the last bit when it comes into view */

if (!calm) {
  const arrive = new IntersectionObserver(
    (seen) =>
      seen.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        arrive.unobserve(target);
        target.classList.add("in");
        setTimeout(() => target.classList.remove("wait", "in"), 1800);
      }),
    { rootMargin: "0px 0px -4% 0px" },
  );
  for (const group of [".player", ".features li", ".extras li", ".till"]) {
    $$(group).forEach((el, n) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.style.setProperty("--n", n % 3);
      el.classList.add("wait");
      arrive.observe(el);
    });
  }
}
