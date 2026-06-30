const captchas = new Map();

function setCaptcha(id, text) {
  captchas.set(id, { text: text.toLowerCase(), expires: Date.now() + 5 * 60 * 1000 });
}

function verifyCaptcha(id, input) {
  const entry = captchas.get(id);
  if (!entry) return false;
  captchas.delete(id);
  if (Date.now() > entry.expires) return false;
  return entry.text === String(input).toLowerCase();
}

module.exports = { setCaptcha, verifyCaptcha };
