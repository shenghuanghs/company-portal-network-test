const accordions = [...document.querySelectorAll(".accordion")];

for (const accordion of accordions) {
  const trigger = accordion.querySelector(".accordion-trigger");
  const panel = accordion.querySelector(".accordion-panel");

  if (!trigger || !panel) continue;

  trigger.addEventListener("click", () => {
    const willOpen = trigger.getAttribute("aria-expanded") !== "true";

    trigger.setAttribute("aria-expanded", String(willOpen));
    panel.hidden = !willOpen;
    accordion.classList.toggle("is-open", willOpen);
  });
}
