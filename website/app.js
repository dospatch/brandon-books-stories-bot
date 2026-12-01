(() => {
  if (!("serviceWorker" in navigator)) return;
  if (location.protocol !== "https:" && location.hostname !== "localhost") return;

  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none"
      });
      // Check for a fresh worker whenever the site is opened, rather than
      // letting the browser keep serving a stale installed site indefinitely.
      await registration.update();
    } catch (error) {
      console.warn("Offline support could not be refreshed.", error);
    }
  });
})();
