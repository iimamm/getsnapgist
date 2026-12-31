{
  document.documentElement.classList.add("js");

  // Otherwise a refresh jumps back to where a link such as "Watch the video" went.
  history.scrollRestoration = "manual";
  if (performance.getEntriesByType("navigation")[0]?.type === "reload") {
    history.replaceState(null, "", location.pathname + location.search);
  }
}
