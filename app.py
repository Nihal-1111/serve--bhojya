from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

# ---------- HTML PAGES ----------

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/blogs")
def blogs():
    return render_template("blogs.html")

@app.route("/plans")
def plans():
    return render_template("plans.html")

@app.route("/support")
def support():
    return render_template("support.html")


# ---------- TELEGRAM CONFIG ----------

TELEGRAM_BOT_TOKEN = "7889097363:AAF1Nu5bxJDqeEDoJzHzdQ3A0rsUvKwg2Hk"
TELEGRAM_CHAT_ID = "8011328234"


def send_telegram_message(message: str) -> bool:
    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
    payload = {
        "chat_id": TELEGRAM_CHAT_ID,
        "text": message,
        "parse_mode": "Markdown",
    }
    try:
        response = requests.post(url, json=payload)
        response.raise_for_status()
        return True
    except Exception as e:
        print("Telegram Error:", e)
        return False


# ---------- API ROUTES ----------

@app.route("/send_location", methods=["POST"])
def send_location():
    data = request.json or {}
    lat = data.get("latitude")
    lon = data.get("longitude")

    if not lat or not lon:
        return jsonify({"error": "Missing location"}), 400

    msg = f"📍 *New Location*\nLatitude: {lat}\nLongitude: {lon}"
    send_telegram_message(msg)
    return jsonify({"status": "success"})


@app.route("/subscribe", methods=["POST"])
def subscribe():
    data = request.json or {}
    email = data.get("email")

    if not email:
        return jsonify({"error": "Email is required"}), 400

    message = f"📬 *New Subscription!*\nEmail: {email}"
    if send_telegram_message(message):
        return jsonify({"status": "Subscription sent successfully"}), 200
    else:
        return jsonify({"status": "error", "message": "Failed to send"}), 500


@app.route("/callback", methods=["POST"])
def callback():
    data = request.json or {}
    name = data.get("name")
    phone = data.get("phone")

    if not all([name, phone]):
        return jsonify({"error": "Missing data"}), 400

    msg = f"📲 *Callback Request!*\nName: {name}\nPhone: {phone}"
    if send_telegram_message(msg):
        return jsonify({"status": "Callback sent"}), 200
    else:
        return jsonify({"status": "error", "message": "Failed to send"}), 500


@app.route("/contact", methods=["POST"])
def contact():
    data = request.json or {}
    name = data.get("name")
    email = data.get("email")
    phone = data.get("phone")
    address = data.get("address")
    message = data.get("message")

    if not all([name, email, phone]):
        return jsonify({"error": "Missing fields"}), 400

    text = (
        f"📞 *New Contact Request!*\n"
        f"Name: {name}\nEmail: {email}\nPhone: {phone}\n"
        f"Address: {address}\nMessage: {message}"
    )
    if send_telegram_message(text):
        return jsonify({"status": 'Contact message sent'}), 200
    else:
        return jsonify({"status": "error", "message": "Failed to send"}), 500


if __name__ == "__main__":
    # Local run
    app.run(host="0.0.0.0", port=5000, debug=True)
