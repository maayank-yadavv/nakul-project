# Shri Shanti Event Organizer — Website Guide

Welcome! This website is built with plain HTML, CSS, and JavaScript — no database, server, or extra tools needed. You can open `index.html` directly in your browser or upload the whole folder to any web hosting service (such as Netlify, Vercel, GitHub Pages, or cPanel).

---

## 1. How to Change Your Contact Details

All phone, social, address, map, and timing details live in **one file**: `config.js`.

1. Open `config.js` in Notepad, TextEdit, or any code editor.
2. Replace the example text inside the quotes (`"..."`) for each setting:
   - **`PHONE`**: Your phone number as you want visitors to see it (for example: `"+91 98765 43210"`).
   - **`WHATSAPP`**: Your WhatsApp number **with country code and digits only** — no `+`, spaces, or dashes (for example for India: `"919876543210"`). Both the booking form and the floating WhatsApp button use this number.
   - **`INSTAGRAM`**: Your Instagram handle (for example: `"@shrishantievents"`) or your full Instagram link.
   - **`ADDRESS`**: Your office or studio address.
   - **`MAP_LINK`**: Go to Google Maps, find your location, click **Share → Copy link**, and paste that link here. *(Optional: if you use Google Maps "Share → Embed a map" and paste the `src` URL from the embed code, the footer will automatically display an interactive map!)*
   - **`HOURS`**: Your working days and hours (for example: `"Monday – Sunday: 10:00 AM – 8:00 PM"`).
3. Save `config.js` and refresh the website in your browser.

---

## 2. How to Add Your Photos

You never have to worry about broken image icons — any slot left empty (or pointing to a file that has not been added yet) automatically shows the **"Photo coming soon"** frame.

### Step A: Put your photos in the folders
Inside the `images/` folder, you will find folders for each section:
- `images/birthday/`
- `images/anniversary/`
- `images/restaurant/`
- `images/lighting/`
- `images/home-decor/`
- `images/hero/` *(for the large picture at the top of the page)*
- `images/about/` *(for the picture in the About section)*

Copy your `.jpg`, `.jpeg`, `.png`, or `.webp` photos into the matching folders.  
*Tip: For faster loading on mobile phones, keep photo file sizes around 200 KB – 600 KB if possible.*

### Step B: List the photos in `gallery.js`
1. Open `gallery.js`.
2. To add the **Hero** or **About** photo, put the file path inside `SITE_PHOTOS`:
   ```js
   hero: "images/hero/main-event.jpg",
   about: "images/about/team-setup.jpg",
   ```
3. To add photos to **Our Work**, update the `src` line inside `GALLERY_ITEMS`:
   ```js
   {
     src: "images/birthday/birthday-1.jpg",
     category: "birthday",
     title: "Birthday Celebration",
     alt: "Birthday stage and floral decoration"
   },
   ```
   Make sure `category` matches one of the 5 filter tabs:
   - `"birthday"`
   - `"anniversary"`
   - `"restaurant"`
   - `"lighting"`
   - `"home-decor"`
4. **Adding more than 12 photos:** Simply copy any `{ ... },` block inside `GALLERY_ITEMS`, paste it below the last item (before the closing `]`), and update its `src`, `category`, `title`, and `alt`.
5. Save `gallery.js` and refresh the webpage. Clicking any real photo will open it full screen!

---

## 3. Logo Files Included

Inside the `assets/` folder:
- `assets/logo.png` — Your cropped logo on the warm cream background.
- `assets/logo-transparent.png` — Transparent-background maroon logo (used in the header).
- `assets/logo-transparent-light.png` — Transparent-background warm cream logo (used in the deep maroon footer).

---

## 4. Folder Overview

```text
├── index.html          # Main webpage
├── styles.css          # Colours, fonts, and responsive layout
├── script.js           # Menu, gallery filters, lightbox, and WhatsApp booking
├── config.js           # Edit your phone, WhatsApp, Instagram, address, map, hours
├── gallery.js          # List your Hero, About, and Our Work photos
├── README.md           # This guide
├── assets/             # Cropped and transparent logo files
└── images/             # Folders where you drop your event photos
    ├── hero/
    ├── about/
    ├── birthday/
    ├── anniversary/
    ├── restaurant/
    ├── lighting/
    └── home-decor/
```
