document.addEventListener("DOMContentLoaded", function () {
    // Toggle mobile menu
    window.toggleMenu = function () {
        const navLinks = document.querySelector('.nav-links');
        navLinks.classList.toggle('show');
    };

    // --- Location Modal Logic ---
    const modal = document.getElementById("locationModal");
    const closeBtn = document.querySelector(".close");
    const enableLocationBtn = document.getElementById("enableLocation");

    if (modal) {
        modal.style.display = "flex";

        closeBtn?.addEventListener("click", () => {
            modal.style.display = "none";
        });

        enableLocationBtn?.addEventListener("click", () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        alert(`📍 Location: ${latitude}, ${longitude}`);
                        modal.style.display = "none";

                        fetch("http://127.0.0.1:5000/send_location", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ latitude, longitude }),
                        })
                            .then((res) => res.json())
                            .then((data) => console.log("✅ Location sent:", data))
                            .catch((err) => console.error("❌ Error sending location:", err));
                    },
                    (error) => {
                        alert("❌ Location access denied.");
                        console.error("Geolocation error:", error);
                    }
                );
            } else {
                alert("⚠️ Geolocation not supported.");
            }
        });
    }

    // Carousel
    let slideIndex = 0;
    const slides = document.querySelectorAll('.meal-item');
    const dots = document.querySelectorAll('.dot');

    function showSlide(index) {
        slideIndex = (index + slides.length) % slides.length;
        document.querySelector('.carousel').style.transform = `translateX(${-slideIndex * 100}%)`;
        dots.forEach(dot => dot.classList.remove('active'));
        dots[slideIndex]?.classList.add('active');
    }

    window.moveSlide = function (n) {
        showSlide(slideIndex + n);
    };

    window.currentSlide = function (n) {
        showSlide(n);
    };

    showSlide(slideIndex);
    setInterval(() => moveSlide(1), 3000);

    // Contact Form
    const form = document.querySelector('.contact-form form');

form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = this.querySelector('input[placeholder="Full Name"]').value;
    const email = this.querySelector('input[placeholder="Email Address"]').value;
    const phone = this.querySelector('input[placeholder="Phone"]').value;
    const address = this.querySelector('input[placeholder="Address"]').value;
    const message = this.querySelector('textarea').value;

    // Example: send to backend
    fetch("http://127.0.0.1:5000/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, address, message })
    })
    .then(res => res.json())
    .then(data => {
        alert("✅ Message sent to Telegram!");
        console.log("✅ Contact sent:", data);
        this.reset();
    })
    .catch(err => {
        alert("❌ Failed to send message.");
        console.error("❌ Error:", err);
    });
});

const subscribeForm = document.querySelector(".subscribe-form");

if (subscribeForm) {
    subscribeForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = this.querySelector('input[type="email"]').value;

        // Send to backend
        fetch("http://127.0.0.1:5000/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email })
        })
        .then(res => res.json())
        .then(data => {
            alert("✅ Subscription sent to Telegram!");
            console.log("✅ Subscribed email:", data);
            this.reset();
        })
        .catch(err => {
            alert("❌ Failed to send subscription.");
            console.error("❌ Error:", err);
        });
    });
}

// Accordion
const accordionHeaders = document.querySelectorAll(".accordion-header");

accordionHeaders.forEach(header => {
    header.addEventListener("click", () => {
        const item = header.parentElement;

        // Toggle current item
        const isActive = item.classList.contains("active");

        // Close all
        document.querySelectorAll(".accordion-item").forEach(i => i.classList.remove("active"));

        // Open current only if it wasn't already open
        if (!isActive) {
            item.classList.add("active");
        }
    });
});

    });
    const subscribeForm = document.querySelector(".subscribe-form");

if (subscribeForm) {
    subscribeForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const email = this.querySelector('input[type="email"]').value;

        fetch("http://127.0.0.1:5000/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email })
        })
        .then(res => res.json())
        .then(data => {
            alert("✅ Thank you for subscribing!");
            this.reset();
        })
        .catch(err => {
            console.error("❌ Subscription error:", err);
        });
    });
}
const callbackForm = document.getElementById("callbackForm");

if (callbackForm) {
    callbackForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const name = this.querySelector('input[name="name"]').value;
        const phone = this.querySelector('input[name="phone"]').value;

        fetch("http://127.0.0.1:5000/callback", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, phone })
        })
        .then(res => res.json())
        .then(data => {
            alert("📞 Callback requested!");
            this.reset();
        })
        .catch(err => {
            console.error("❌ Callback error:", err);
        });
    });
}
document.addEventListener("DOMContentLoaded", function () {
    const form = document.querySelector('.contact-form form');  // check this selector

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const name = form.querySelector('input[placeholder="Full Name"]')?.value;
            const email = form.querySelector('input[placeholder="Email Address"]')?.value;
            const phone = form.querySelector('input[placeholder="Phone"]')?.value;
            const address = form.querySelector('input[placeholder="Address"]')?.value;
            const message = form.querySelector('textarea')?.value;

            if (!name || !email || !phone || !address || !message) {
                alert("Please fill out all fields");
                return;
            }

            const payload = { name, email, phone, address, message };

            fetch("http://127.0.0.1:5000/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })
                .then(res => res.json())
                .then(data => {
                    if (data.status === "ok") {
                        alert("Message sent successfully!");
                        form.reset();
                    } else {
                        alert("Failed to send message.");
                    }
                })
                .catch(err => {
                    console.error("Error sending form:", err);
                    alert("Server error.");
                });
        });
    } else {
        console.error("Contact form not found");
    }
});
