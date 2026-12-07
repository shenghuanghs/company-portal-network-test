const menuButton = document.querySelector(".menu-button");
const siteNav = document.querySelector(".site-nav");
const filters = [...document.querySelectorAll(".filter")];
const noticeRows = [...document.querySelectorAll(".notice-row")];
const todayLabel = document.querySelector("#today-label");

const formatter = new Intl.DateTimeFormat("zh-CN", {
  month: "long",
  day: "numeric",
  weekday: "long",
});

todayLabel.textContent = formatter.format(new Date()).replace("星期", " · 星期");

menuButton?.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

siteNav?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    siteNav.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

for (const filter of filters) {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;

    for (const item of filters) {
      item.classList.toggle("is-active", item === filter);
    }

    for (const row of noticeRows) {
      row.classList.toggle(
        "is-hidden",
        category !== "all" && row.dataset.category !== category,
      );
    }
  });
}
