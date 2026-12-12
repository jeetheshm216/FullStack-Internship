function validateRegistration(name, email, password) {
  if (!name || !email || !password) {
    return "Please fill in all fields";
  }

  if (!email.includes("@")) {
    return "Please enter a valid email";
  }

  if (password.length < 6) {
    return "Password must be at least 6 characters";
  }

  return "";
}

function handleRegistration(event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("message");

  const error = validateRegistration(name, email, password);
  if (error) {
    message.textContent = error;
    message.style.color = "red";
    return;
  }

  message.textContent = "Registration successful";
  message.style.color = "green";
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registrationForm");
    if (form) {
      form.addEventListener("submit", handleRegistration);
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { validateRegistration, handleRegistration };
}