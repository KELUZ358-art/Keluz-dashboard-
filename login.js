
/* KELUZ Private Dashboard Login */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const message = document.getElementById("message");
  const loginButton = document.getElementById("loginButton");

  if (!form || !emailInput || !passwordInput ||
      !message || !loginButton) {
    console.error("KELUZ login: Missing HTML elements.");
    return;
  }

  function showMessage(text, success = false) {
    message.textContent = text;
    message.style.color = success ? "#12e2f3" : "#ff9aaa";
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!window.keluzSupabase) {
      showMessage("Supabase is not connected. Check supabase.js.");
      return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";
    showMessage("Connecting to Supabase...");

    let timedOut = false;

    const timeout = new Promise((_, reject) => {
      setTimeout(() => {
        timedOut = true;
        reject(new Error(
          "The request took too long. Check your internet connection and try again."
        ));
      }, 15000);
    });

    try {
      const request = window.keluzSupabase.auth
        .signInWithPassword({
          email: emailInput.value.trim(),
          password: passwordInput.value
        });

      const { data, error } = await Promise.race([
        request,
        timeout
      ]);

      if (error) throw error;

      if (!data || !data.user) {
        throw new Error("No user was returned. Please try again.");
      }

      showMessage(
        "Login successful. Dashboard protection still needs verification.",
        true
      );

    } catch (error) {
      showMessage(
        timedOut
          ? "Request timed out. Check your internet and Supabase settings."
          : error.message || "Login failed. Please try again."
      );
    } finally {
      loginButton.disabled = false;
      loginButton.textContent = "Sign In";
    }
  });
});
