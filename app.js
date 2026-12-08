const accordions = [...document.querySelectorAll(".accordion")];

for (const eventName of ["gesturestart", "gesturechange", "gestureend"]) {
  document.addEventListener(eventName, (event) => event.preventDefault(), {
    passive: false,
  });
}

document.addEventListener(
  "touchmove",
  (event) => {
    if (event.touches.length > 1) {
      event.preventDefault();
    }
  },
  { passive: false },
);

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
