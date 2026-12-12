const roles = ["web experiences", "useful applications", "creative solutions", "digital ideas"];
const roleTarget = document.getElementById("typedRole");
let roleIndex = 0;
let charIndex = roles[0].length;
let deleting = false;
function typeRole() {
  if (!roleTarget) return;
  const current = roles[roleIndex];
  if (deleting) {
    charIndex--;
    roleTarget.textContent = current.slice(0, charIndex);
  } else {
    charIndex++;
    roleTarget.textContent = current.slice(0, charIndex);
  }
  let delay = deleting ? 45 : 85;
  if (!deleting && charIndex === current.length) { deleting = true; delay = 1400; }
  else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
  window.setTimeout(typeRole, delay);
}
window.setTimeout(typeRole, 1600);

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav a");
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach(section => sectionObserver.observe(section));

document.getElementById("year").textContent = new Date().getFullYear();
