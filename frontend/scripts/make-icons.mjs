// Makes small icon/logo/share images from the big logo. Run once with:
//   node scripts/make-icons.mjs
import sharp from "sharp";

const SRC = "src/assets/logo.png";
const clear = { r: 255, g: 255, b: 255, alpha: 0 };

// Browser tab icon (32×32) and iPhone home-screen icon (180×180)
await sharp(SRC).resize(32, 32, { fit: "contain", background: clear }).png().toFile("public/favicon-32.png");
await sharp(SRC).resize(180, 180, { fit: "contain", background: "#ffffff" }).flatten({ background: "#ffffff" }).png().toFile("public/apple-touch-icon.png");

// Header/footer logo: 400 px tall is sharp even on Retina at the biggest size (200 px)
await sharp(SRC).resize({ height: 400 }).webp({ quality: 90 }).toFile("src/assets/logo-header.webp");

// Share preview for WhatsApp / Facebook / LinkedIn (1200×630): logo centred on white
const logo = await sharp(SRC).resize({ height: 440 }).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#ffffff" } })
  .composite([{ input: logo, gravity: "centre" }])
  .jpeg({ quality: 85 })
  .toFile("public/og-image.jpg");

// Small Google icon used in the footer button
await sharp("public/brand/google.png").resize(64, 64, { fit: "contain", background: clear }).png().toFile("public/brand/google-64.png");

console.log("Icons done");