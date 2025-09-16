const axios = require("axios");

async function verifyCaptcha(token) {
  try {
    const secret = process.env.RECAPTCHA_SECRET; // from Google admin console
    const url = `https://www.google.com/recaptcha/api/siteverify?secret=${secret}&response=${token}`;

    const { data } = await axios.post(url);
    return data.success;
  } catch (err) {
    console.error("Captcha verification error:", err);
    return false;
  }
}

module.exports = verifyCaptcha;
