(() => {
  const root = document.documentElement;
  const buttons = document.querySelectorAll("[data-language-toggle]");
  const saved = localStorage.getItem("hcomb-language");
  const initial = saved === "en" ? "en" : "uk";
  function setLanguage(language) {
    root.lang = language;
    document.querySelectorAll("[data-uk][data-en]").forEach((node) => {
      node.textContent = node.dataset[language];
    });
    buttons.forEach((button) => {
      button.textContent = language === "uk" ? "EN" : "UA";
      button.setAttribute("aria-label", language === "uk" ? "Switch to English" : "Перемкнути українською");
    });
    localStorage.setItem("hcomb-language", language);
  }
  buttons.forEach((button) => button.addEventListener("click", () => setLanguage(root.lang === "uk" ? "en" : "uk")));
  document.querySelectorAll("[data-menu-toggle]").forEach((button) => {
    button.addEventListener("click", () => document.querySelector("[data-site-nav]")?.classList.toggle("open"));
  });
  document.querySelectorAll("[data-site-nav] a").forEach((link) => {
    link.addEventListener("click", () => document.querySelector("[data-site-nav]")?.classList.remove("open"));
  });
  document.querySelectorAll("[data-year]").forEach((node) => node.textContent = new Date().getFullYear());
  setLanguage(initial);
})();