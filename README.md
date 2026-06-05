# Exclusive Premium E-Commerce Portal

A premium React + TypeScript e-commerce web application based on the "Exclusive" Figma design mockup. The application integrates with a live **Supabase** backend for authentication, database storage, product inventory management, real-time cart/wishlist synchronization, reviews, and contact message submissions.

---

## 1. How the Portal Works

### Tech Stack

- **Frontend Core:** React 19 (TypeScript) + Vite
- **Styling:** Vanilla CSS with custom design tokens, animation keyframes, and full logical layout properties (`margin-block`, `margin-inline`, `padding-inline`, etc.) to support multi-language layouts.
- **Routing:** React Router DOM
- **Database & Authentication:** Supabase Client SDK (`@supabase/supabase-js`)
- **Localization:** `i18next` & `react-i18next` for seamless Arabic and English rendering.
- **Toasts:** `react-hot-toast` for micro-animations.

### Key Workflows

1. **Dynamic Localization & RTL:**
   - When the user toggles between English and Arabic in the top header, the application switches locale translations and dynamically updates the HTML `dir` attribute (`ltr`/`rtl`).
   - Using CSS logical properties, the layouts, padding, sidebars, grids, and arrow icons flip automatically. English loads the `Inter` font, and Arabic loads the `Cairo` font.
2. **Hybrid State Synchronization (Cart & Wishlist):**
   - **Guests (Anonymous):** Cart and Wishlist items are stored locally in the browser's `localStorage`.
   - **Authenticated Users:** Cart and Wishlist items are loaded and saved in Supabase database tables.
   - **Login Sync:** When a guest logs in, the application automatically pushes local cart/wishlist items to the database and clears `localStorage`, consolidating the user's data.
3. **Database Triggers:**
   - **Profiles:** Registering a user triggers a Supabase function that automatically duplicates the user metadata into the public `profiles` table.
   - **Ratings:** Submitting a review calculates average rating scores and review counts for products in the backend and reflects them in the UI.

---

## 2. Running the Project Locally

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed.

### Step 1: Install Dependencies

Run this command in the root folder of the project to download all npm modules:

```bash
npm install
```

### Step 2: Set Up Environment Variables

Verify that you have a `.env` file in the root folder. It must contain the following variables:

```env
PROJECT_URL=https://birijhxqyqvofphirkok.supabase.co
PUBLISHED_KEY=sb_publishable_Mmwd7QIp0OkwxWIz3UCGEg_NjzzGKVd

VITE_SUPABASE_URL=https://birijhxqyqvofphirkok.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_Mmwd7QIp0OkwxWIz3UCGEg_NjzzGKVd
```

### Step 3: Run the Local Server

Start the development server:

```bash
npm run dev
```

Open the browser and navigate to: **`http://localhost:5173/`**

---

## 3. Publishing Internationally (Production Config)

To publish this portal on the internet (e.g., using hosting providers like **Vercel**, **Netlify**, or **GitHub Pages**), follow these configuration steps:

### Configuration A: In the Hosting Provider (Vercel/Netlify)

1. Link the GitHub repository to the hosting service (e.g. Vercel).
2. Set the build commands:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add the production **Environment Variables** in the hosting dashboard:
   - `VITE_SUPABASE_URL` = `https://birijhxqyqvofphirkok.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `sb_publishable_Mmwd7QIp0OkwxWIz3UCGEg_NjzzGKVd`

### Configuration B: In the Supabase Project Dashboard

By default, the Supabase project redirects authorization links (email confirmations and password resets) to `http://localhost:5173`. When deploying to production, you must update these settings:

1. **Log in** to the Supabase Dashboard (`https://supabase.com`).
2. Select the project (**e_commerce**).
3. Navigate to **Authentication > URL Configuration** in the left sidebar.
4. **Site URL:** Update this from `http://localhost:5173` to the live deployed domain (e.g., `https://the-e-commerce-portal.vercel.app`). This handles the primary redirects.
5. **Redirect URLs:** Add the live URL pattern (e.g., `https://the-e-commerce-portal.vercel.app/**`) so Supabase allows authorization callbacks to redirect users back to the live domain.

_Once these dashboard configs are saved, all confirmation emails and password resets will automatically route global users to the live internet website instead of localhost!_
