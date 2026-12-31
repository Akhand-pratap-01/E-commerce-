import { signup, validateFullName, validateEmail, validatePassword } from "../auth.js";
import { setupAuthForm } from "./authForm.js";

setupAuthForm({
  title: "Create account",
  buttonText: "Sign up",
  fields: [
    { name: "fullName", label: "Full name", autocomplete: "name" },
    { name: "email", label: "Email", type: "email", autocomplete: "email" },
    { name: "password", label: "Password", type: "password" },
    { name: "confirmPassword", label: "Confirm password", type: "password" },
  ],
  rules: {
    fullName: validateFullName,
    email: validateEmail,
    password: validatePassword,
    confirmPassword: (value, form) =>
      (value && value === form.elements.password.value ? "" : "Passwords do not match."),
  },
  submit: signup,
  switchText: { text: "Already have an account?", link: "login.html", linkText: "Login" },
});
