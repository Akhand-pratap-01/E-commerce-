// Shared by the login and signup pages.
import { getRedirectUrl } from "../auth.js";
import { validateForm, fieldTemplate, showToast } from "../ui.js";

export function setupAuthForm({ title, fields, rules, submit, buttonText, switchText }) {
  const container = document.querySelector("#auth-content");
  const next = window.location.search; // keep ?next= when switching pages
  container.innerHTML = `
    <form class="panel form-card" novalidate>
      <h1>${title}</h1>
      <p class="notice">Demo only: there is no real account security yet. Do not use a real password.</p>
      ${fields.map(fieldTemplate).join("")}
      <button type="submit" class="button">${buttonText}</button>
      <p>${switchText.text} <a href="${switchText.link}${next}">${switchText.linkText}</a></p>
    </form>`;

  const form = container.querySelector("form");
  form.addEventListener("click", (event) => {
    const button = event.target.closest('[data-action="toggle-password"]');
    if (!button) return;
    const input = button.parentElement.querySelector("input");
    const shouldShow = input.type === "password";
    input.type = shouldShow ? "text" : "password";
    button.textContent = shouldShow ? "Hide" : "Show";
    button.setAttribute("aria-pressed", String(shouldShow));
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateForm(form, rules)) return;
    const submitButton = form.querySelector('[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Please wait...";
    try {
      await submit(Object.fromEntries(new FormData(form)));
      form.reset();
      window.location.href = getRedirectUrl();
    } catch (error) {
      showToast(error.message);
      submitButton.disabled = false;
      submitButton.textContent = buttonText;
    }
  });
}
