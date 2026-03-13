// tiny-url-server.js
const express = require("express");
const bodyParser = require("body-parser");
const crypto = require("crypto");

const app = express();
const PORT = 1000;

// In-memory store: { shortCode: longUrl }
const urlStore = {};

app.use(bodyParser.json());

// POST /shorten
// Body: { "url": "https://google.com/asdfdasffenb?fewfe@dafsd" }
app.post("/shorten", (req, res) => {
  const longUrl = req.body.url;
  if (!longUrl || !/^https?:\/\//.test(longUrl)) {
    return res.status(400).json({ error: "Invalid URL" });
  }

  // Generate a 5-character code (letters+digits)
  const shortCode = crypto.randomBytes(3).toString("hex").slice(0, 5);

  urlStore[shortCode] = longUrl;

  res.json({ shortUrl: `http://localhost:${PORT}/${shortCode}` });
});

// GET /:shortCode
// Redirect to the original long URL
app.get("/:shortCode", (req, res) => {
  const { shortCode } = req.params;
  const longUrl = urlStore[shortCode];

  if (!longUrl) {
    return res.status(404).send("Short URL not found");
  }

  res.redirect(longUrl);
});

app.listen(PORT, () => {
  console.log(`Tiny URL server running at http://localhost:${PORT}`);
});