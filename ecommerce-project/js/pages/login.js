import { login, validateEmail } from "../auth.js";
import { setupAuthForm } from "./authForm.js";

setupAuthForm({
  title: "Login",
  buttonText: "Login",
  fields: [
    { name: "email", label: "Email", type: "email", autocomplete: "email" },
    { name: "password", label: "Password", type: "password" },
  ],
  rules: {
    email: validateEmail,
    password: (value) => (value ? "" : "Please enter your password."),
  },
  submit: login,
  switchText: { text: "New here?", link: "signup.html", linkText: "Create an account" },
});
