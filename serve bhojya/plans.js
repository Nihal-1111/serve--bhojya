
 window.toggleMenu = function () {
        const navLinks = document.querySelector('.nav-links');
        navLinks.classList.toggle('show');
    };
  // Modal Control
  window.openModal = function () {
    document.getElementById("callbackModal").style.display = "block";
  };
  window.closeModal = function () {
    document.getElementById("callbackModal").style.display = "none";
  };

  const botToken = '7889097363:AAF1Nu5bxJDqeEDoJzHzdQ3A0rsUvKwg2Hk'

  const chatId = 8011328234;

  // Callback Form
  const callbackForm = document.getElementById("callbackForm");
  if (callbackForm) {
    callbackForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("callbackName").value.trim();
      const phone = document.getElementById("callbackPhone").value.trim();
      const message = document.getElementById("callbackMessage").value.trim();

      if (!name || !phone) {
        alert("Please enter both your name and phone number.");
        return;
      }

      const text = `📞 *Callback Request*\n\n👤 Name: ${name}\n📱 Phone: ${phone}\n📝 Message: ${message || 'No message provided.'}`;

      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: "Markdown" })
      })
      .then(res => {
        if (res.ok) {
          alert("✅ Your callback request has been sent!");
          closeModal();
        } else {
          alert("❌ Failed to send your request.");
        }
      })
      .catch(err => alert("❌ Error: " + err.message));
    });
  }

  // Contact Form
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const phone = document.getElementById("contactPhone").value.trim();
      const address = document.getElementById("contactAddress").value.trim();
      const message = document.getElementById("contactMessage").value.trim();

      const text = `📩 *New Contact Form Submission*\n\n👤 Name: ${name}\n📧 Email: ${email}\n📱 Phone: ${phone}\n🏠 Address: ${address}\n📝 Message: ${message}`;

      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: "Markdown" })
      })
      .then(res => {
        if (res.ok) {
          alert("✅ Message sent successfully!");
          contactForm.reset();
        } else {
          alert("❌ Failed to send message.");
        }
      })
      .catch(err => alert("❌ Error: " + err.message));
    });
  }

  // Close modal on Escape key
  document.addEventListener('keydown', function (event) {
    if (event.key === "Escape") closeModal();
  });


