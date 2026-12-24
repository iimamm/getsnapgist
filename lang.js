// Loaded first on every page: the language, and a refresh that starts at the top.
{
  const root = document.documentElement;
  let last;
  try {
    last = localStorage.getItem("lang");
  } catch {}
  // "?lang=bn" in the address, then the last choice, then the language of the browser.
  const want = new URLSearchParams(location.search).get("lang") ?? last ?? navigator.language;
  root.lang = want?.startsWith("bn") ? "bn" : "en";
  root.classList.add("js");

  // Otherwise a refresh jumps back to where a link such as "Watch the video" went.
  history.scrollRestoration = "manual";
  if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
    history.replaceState(null, "", location.pathname + location.search);
  }

  addEventListener("DOMContentLoaded", () => {
    const title = document.querySelector("title");
    const names = { en: title.textContent, bn: title.dataset.bn };
    const buttons = [...document.querySelectorAll(".langs button")];
    const speak = (lang) => {
      root.lang = lang;
      title.textContent = names[lang];
      buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
      document.dispatchEvent(new Event("speak"));
    };
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        speak(b.dataset.lang);
        try {
          localStorage.setItem("lang", b.dataset.lang);
        } catch {}
      }),
    );
    speak(root.lang);
  });
}
