/**
 * Interaction layer for sailesh-mallick.github.io
 * Parallax engine + staggered scroll reveals + header state.
 * Compiled with: tsc --strict --target ES2019 (output inlined into index.html)
 */

interface ParallaxLayer {
  el: HTMLElement;
  speed: number;
}

const reducedMotion: boolean =
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- parallax ---------- */

const layers: ParallaxLayer[] = Array.from(
  document.querySelectorAll<HTMLElement>("[data-speed]")
).map((el: HTMLElement): ParallaxLayer => ({
  el,
  speed: parseFloat(el.dataset.speed ?? "0"),
}));

const header: HTMLElement | null = document.querySelector("header");

/* ---------- cinematic panel: scroll-linked zoom + scrubber ---------- */

const cine: HTMLElement | null = document.getElementById("cine");
const cineMedia: HTMLElement | null = document.getElementById("cine-media");
const cineProg: HTMLElement | null = document.getElementById("cine-prog");

function paintCine(): void {
  if (!cine || reducedMotion) return;
  const r: DOMRect = cine.getBoundingClientRect();
  const vh: number = window.innerHeight || document.documentElement.clientHeight;
  const p: number = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
  if (cineMedia) cineMedia.style.transform = `scale(${(1.12 - p * 0.12).toFixed(3)})`;
  if (cineProg) cineProg.style.width = `${(p * 100).toFixed(1)}%`;
}

let ticking = false;

function paint(): void {
  const y: number = window.scrollY;
  if (!reducedMotion) {
    for (const layer of layers) {
      layer.el.style.transform = `translate3d(0, ${(y * layer.speed).toFixed(1)}px, 0)`;
    }
  }
  paintCine();
  if (header) header.classList.toggle("scrolled", y > 32);
  ticking = false;
}

function onScroll(): void {
  if (ticking) return;
  ticking = true;
  window.requestAnimationFrame(paint);
}

window.addEventListener("scroll", onScroll, { passive: true });
paint();

if (cine) {
  const cinePlay: HTMLElement | null = cine.querySelector(".cine-play");
  const cineNote: HTMLElement | null = cine.querySelector(".cine-note");
  if (cinePlay) cinePlay.addEventListener("click", (): void => cine.classList.add("playing"));
  if (cineNote) cineNote.addEventListener("click", (): void => cine.classList.remove("playing"));
}

/* ---------- staggered reveals ---------- */

const revealObserver: IntersectionObserver = new IntersectionObserver(
  (entries: IntersectionObserverEntry[]): void => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      const delay: number = parseInt(el.dataset.delay ?? "0", 10);
      window.setTimeout((): void => el.classList.add("in"), reducedMotion ? 0 : delay);
      revealObserver.unobserve(el);
    }
  },
  { threshold: 0.12 }
);

document
  .querySelectorAll<HTMLElement>(".fade")
  .forEach((el: HTMLElement): void => revealObserver.observe(el));

/* ---------- CTA micro-interaction: subtle magnetic pull ---------- */

document.querySelectorAll<HTMLElement>(".cta").forEach((btn: HTMLElement): void => {
  if (reducedMotion) return;
  btn.addEventListener("mousemove", (ev: MouseEvent): void => {
    const r: DOMRect = btn.getBoundingClientRect();
    const dx: number = (ev.clientX - r.left - r.width / 2) / r.width;
    const dy: number = (ev.clientY - r.top - r.height / 2) / r.height;
    btn.style.transform = `translate(${(dx * 6).toFixed(1)}px, ${(dy * 4).toFixed(1)}px)`;
  });
  btn.addEventListener("mouseleave", (): void => {
    btn.style.transform = "";
  });
});

/* ---------- diagnostic quiz + booking ---------- */

interface QuizStep {
  label: string;
  question: string;
  options: string[];
}

const BOOKING = {
  calendly: "", // TODO(Sailesh): paste Calendly/Cal.com event link, e.g. "https://calendly.com/you/advisory"
  whatsapp: "", // TODO(Sailesh): paste WhatsApp number, digits only with country code, e.g. "919812345678"
  email: "saileshmallick@gmail.com",
};

const QUIZ: QuizStep[] = [
  { label: "Topic", question: "What do you want advice on?", options: ["AI & automation", "Tech & product", "Business strategy & growth", "Brand & audience"] },
  { label: "Stage", question: "Where is the business today?", options: ["Idea / pre-revenue", "Early revenue", "Growing team", "Established company"] },
  { label: "Bottleneck", question: "What's the biggest bottleneck right now?", options: ["Not sure where to start", "Execution capacity", "Attention & leads", "Turning attention into revenue"] },
  { label: "Timeline", question: "How soon do you want to move?", options: ["This week", "This month", "Just exploring"] },
];

const quizEl: HTMLElement | null = document.getElementById("quiz");
const quizAnswers: string[] = [];

function renderStep(i: number): void {
  if (!quizEl) return;
  const step: QuizStep = QUIZ[i];
  const dots: string = QUIZ.map((_, d) => `<span class="qdot${d <= i ? " on" : ""}"></span>`).join("");
  const opts: string = step.options.map((o, oi) => `<button type="button" class="qopt" data-i="${oi}">${o}</button>`).join("");
  quizEl.innerHTML = `<div class="qdots">${dots}</div>
      <div class="qstep">Question ${i + 1} of ${QUIZ.length} — ${step.label}</div>
      <div class="qq">${step.question}</div>
      <div class="qopts">${opts}</div>
      ${i > 0 ? '<button type="button" class="qback">&larr; Back</button>' : ""}`;
  quizEl.querySelectorAll<HTMLElement>(".qopt").forEach((b: HTMLElement): void =>
    b.addEventListener("click", (): void => {
      quizAnswers[i] = step.options[parseInt(b.dataset.i || "0", 10)];
      if (i + 1 < QUIZ.length) renderStep(i + 1);
      else renderDone();
    })
  );
  const back: HTMLElement | null = quizEl.querySelector(".qback");
  if (back) back.addEventListener("click", (): void => renderStep(i - 1));
}

function renderDone(): void {
  if (!quizEl) return;
  const lines: string[] = QUIZ.map((s, i) => `${s.label}: ${quizAnswers[i]}`);
  const msg: string = "Hi Sailesh — I'd like to book an advisory session.\n" + lines.join("\n");
  const enc: string = encodeURIComponent(msg);
  let btns = "";
  if (BOOKING.calendly) btns += `<a class="cta" target="_blank" rel="noopener" href="${BOOKING.calendly}">Pick a time</a>`;
  if (BOOKING.whatsapp) btns += `<a class="cta${BOOKING.calendly ? " ghost" : ""}" target="_blank" rel="noopener" href="https://wa.me/${BOOKING.whatsapp}?text=${enc}">Book on WhatsApp</a>`;
  btns += `<a class="cta ghost" href="mailto:${BOOKING.email}?subject=${encodeURIComponent("Advisory session booking")}&body=${enc}">Book by email</a>`;
  quizEl.innerHTML = `<div class="qdots">${QUIZ.map(() => '<span class="qdot on"></span>').join("")}</div>
      <div class="qstep">Done — your brief</div>
      <div class="qq">Ready when you are.</div>
      <ul class="qsummary">${QUIZ.map((s, i) => `<li><b>${s.label}</b> ${quizAnswers[i]}</li>`).join("")}</ul>
      <div class="qactions">${btns}</div>
      <button type="button" class="qback">&larr; Edit answers</button>`;
  const back: HTMLElement | null = quizEl.querySelector(".qback");
  if (back) back.addEventListener("click", (): void => renderStep(QUIZ.length - 1));
}

if (quizEl) renderStep(0);
