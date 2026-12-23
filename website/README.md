# Tajweed website

See the README one folder up for running it with the API and admin.

- Content comes from the API (`/api/site`); until it arrives, and in the one-file demo, it uses `../shared/seed.json`.
- `src/data.jsx`: loading content, photos (`asset:name` = a photo in `src/assets/photos`), WhatsApp links, booking requests
- `src/components/Hero.jsx`: the home page top with the Amanah cycle
- `src/styles.css`: colours at the top; `src/motion.css`: all animations
- `src/content/photos.js`: stock photos (Unsplash License)
