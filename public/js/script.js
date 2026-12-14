// Serve Bhojya – shared site script
(function () {
  "use strict";

  async function notify(payload) {
    const res = await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    let data = {};
    try { data = await res.json(); } catch (_) {}
    if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    return data;
  }

  // Submit helper: disables the button while sending
  function handleSubmit(form, buildPayload, successMsg, onSuccess) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"], button:not([type])');
      const label = btn ? btn.textContent : "";
      if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
      try {
        await notify(buildPayload(form));
        alert(successMsg);
        form.reset();
        if (onSuccess) onSuccess();
      } catch (err) {
        alert("❌ " + err.message);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = label; }
      }
    });
  }

  const val = (form, sel) => (form.querySelector(sel)?.value || "").trim();

  // Mobile menu
  window.toggleMenu = function () {
    document.querySelector(".nav-links")?.classList.toggle("show");
  };

  // Generic modal helpers
  function show(el) { if (el) el.style.display = "flex"; }
  function hide(el) { if (el) el.style.display = "none"; }

  window.openModal = () => show(document.getElementById("callbackModal"));
  window.closeModal = () => hide(document.getElementById("callbackModal"));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal, #menu-modal").forEach(hide);
    }
  });

  document.addEventListener("click", (e) => {
    if (e.target.classList && e.target.classList.contains("modal")) hide(e.target);
  });

  document.addEventListener("DOMContentLoaded", () => {
    // --- Location modal (home page) – asked once per browser session ---
    const locModal = document.getElementById("locationModal");
    if (locModal) {
      if (sessionStorage.getItem("sb_location_asked")) {
        hide(locModal);
      } else {
        show(locModal);
        sessionStorage.setItem("sb_location_asked", "1");
      }
      locModal.querySelector(".close")?.addEventListener("click", () => hide(locModal));
      document.getElementById("enableLocation")?.addEventListener("click", () => {
        hide(locModal);
        if (!navigator.geolocation) return alert("⚠️ Geolocation is not supported by your browser.");
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            notify({ type: "location", latitude, longitude })
              .then(() => alert("📍 Thanks! We'll use your location to serve you better."))
              .catch((err) => console.error("Location send failed:", err));
          },
          () => alert("❌ Location access denied.")
        );
      });
    }

    // --- Carousel (home page) ---
    const carousel = document.querySelector(".carousel");
    const slides = document.querySelectorAll(".carousel .meal-item");
    const dots = document.querySelectorAll(".dot");
    if (carousel && slides.length) {
      let index = 0;
      const showSlide = (i) => {
        index = (i + slides.length) % slides.length;
        carousel.style.transform = `translateX(${-index * 100}%)`;
        dots.forEach((d, n) => d.classList.toggle("active", n === index));
      };
      window.moveSlide = (n) => showSlide(index + n);
      window.currentSlide = (n) => showSlide(n);
      showSlide(0);
      setInterval(() => showSlide(index + 1), 3000);
    }

    // --- Contact form (support page) ---
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
      handleSubmit(
        contactForm,
        (f) => ({
          type: "contact",
          name: val(f, "#contactName"),
          email: val(f, "#contactEmail"),
          phone: val(f, "#contactPhone"),
          address: val(f, "#contactAddress"),
          message: val(f, "#contactMessage"),
        }),
        "✅ Message sent! We'll get back to you soon."
      );
    }

    // --- Callback form (support page) ---
    const callbackForm = document.getElementById("callbackForm");
    if (callbackForm) {
      handleSubmit(
        callbackForm,
        (f) => ({
          type: "callback",
          name: val(f, "#callbackName"),
          phone: val(f, "#callbackPhone"),
          message: val(f, "#callbackMessage"),
        }),
        "✅ Your callback request has been sent!",
        window.closeModal
      );
    }

    // --- Subscribe forms ---
    document.querySelectorAll(".subscribe-form").forEach((form) => {
      handleSubmit(
        form,
        (f) => ({ type: "subscribe", email: val(f, 'input[type="email"]') }),
        "✅ Thank you for subscribing!"
      );
    });

    // --- Plan "Subscribe" buttons → plan request modal ---
    const planButtons = document.querySelectorAll(".plan button");
    if (planButtons.length) {
      const modal = document.createElement("div");
      modal.className = "modal";
      modal.id = "planModal";
      modal.style.display = "none";
      modal.innerHTML = `
        <div class="modal-content plan-modal">
          <span class="close" aria-label="Close">&times;</span>
          <h2>Subscribe to <span id="planName"></span></h2>
          <p>Share your details and our team will contact you to confirm your tiffin plan.</p>
          <form id="planForm">
            <input type="text" id="planCustName" placeholder="Your Name" required />
            <input type="tel" id="planCustPhone" placeholder="Phone Number" required />
            <input type="text" id="planCustAddress" placeholder="Delivery Address" />
            <button type="submit" class="btn">Send Request</button>
          </form>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector(".close").addEventListener("click", () => hide(modal));

      let selected = "";
      planButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const card = btn.closest(".plan");
          const title = card?.querySelector("h3")?.textContent.trim() || "Plan";
          const price = card?.querySelector(".price")?.textContent.trim() || "";
          selected = price ? `${title} (${price})` : title;
          modal.querySelector("#planName").textContent = selected;
          show(modal);
        });
      });

      handleSubmit(
        modal.querySelector("#planForm"),
        (f) => ({
          type: "plan",
          plan: selected,
          name: val(f, "#planCustName"),
          phone: val(f, "#planCustPhone"),
          address: val(f, "#planCustAddress"),
        }),
        "✅ Request sent! We'll call you shortly to confirm your plan.",
        () => hide(modal)
      );
    }
  });
})();
