(() => {
  const form = document.getElementById("request-form");
  const status = document.getElementById("form-status");
  const submitButton = document.getElementById("submit-button");
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");

  const setStatus = (message, type) => {
    if (!status) return;
    status.textContent = message;
    status.className = `form-status ${type || ""}`;
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("", "");

    if (!form.reportValidity()) {
      setStatus("Please complete the required fields.", "error");
      return;
    }

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    // The checkbox value is sent explicitly as a boolean.
    payload.consent = form.querySelector('[name="consent"]').checked;

    submitButton.disabled = true;
    submitButton.textContent = "Submitting…";

    try {
      const response = await fetch("/api/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.ok) {
        throw new Error(result.error || "We could not submit your request. Please try again.");
      }

      if (result.emailSent) {
        setStatus("Thank you! Your request was received and the notification email was sent.", "success");
      } else {
        setStatus("Thank you! Your request was saved. Email notifications may not be configured yet.", "success");
      }

      form.reset();
    } catch (error) {
      setStatus(error.message || "Something went wrong. Please try again.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = 'Submit Service Request <span>→</span>';
    }
  });

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
