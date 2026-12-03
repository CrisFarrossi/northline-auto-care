# Northline Auto Care (portfolio concept)

Single-page website for a **fictional** independent auto repair shop in Raleigh, NC. Static HTML/CSS/JS with no build step and no dependencies.

Live: https://crisfarrossi.github.io/northline-auto-care/

- `index.html`: the site (hero, interactive service explorer, why Northline, about with a visit timeline, sample reviews, FAQ accordion, appointment request form, contact, footer)
- `about-this-project.html`: designer page with contact details
- `case-study/index.html`: bilingual (EN/PT) case study with mockups generated from real screenshots
- `credits.html`: photo credits and licenses (Public Domain Mark / CC BY 2.0) and the font license
- `css/styles.css`, `js/main.js`, `fonts/` (Archivo, SIL OFL), `images/` (WebP)

## Run locally
Open `index.html` in a browser, or run `python -m http.server` in this folder and go to http://localhost:8000.

## Demo limitations
- The appointment form validates everything in the browser but **sends nothing**. To make it live, post the form data to a form service or booking system in the submit handler in `js/main.js`, then remove the demo notices in `index.html`.
- Phone (555 range), email (example.com) and business hours are placeholders and are intentionally not linked.
- Reviews are fictional samples and are labeled as such.
