# Frontend Mentor - IP address tracker solution

This is a solution to the [IP address tracker challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/ip-address-tracker-I8-0yYAH0). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Features](#features)
  - [Screenshot](#screenshot)
  - [Links](#links)
  - [Running locally](#running-locally)
  - [Project structure](#project-structure)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
- [Author](#author)
- [Acknowledgments](#acknowledgments)

## Overview

### The challenge

Users should be able to:

- See their own IP address on the map on the initial page load
- Search for any IP addresses or domains and see the key information and location
- View the optimal layout for each page depending on their device's screen size
- See hover states for all interactive elements on the page

### Features

- **Your location on load** – the visitor's public IP is looked up when the page opens. The card shows the IP address, the city, the timezone (as `UTC +HH:MM`) and the ISP, and the map centres on that location.
- **Search** – enter an address and press the arrow button to update the card and move the map and its pin.
- **Interactive map** – [Leaflet](https://leafletjs.com/) with OpenStreetMap tiles, a custom location pin and the required attribution.
- **Error message** – a failed lookup replaces the info card with "Something went wrong....Please try again."
- **API key kept private** – the browser never talks to the geolocation API directly. It calls a Netlify serverless function, which adds the secret key on the server.
- **Responsive layout** – the info card overlaps the edge between the header pattern and the map. Its details are stacked on mobile, in two columns on tablet and in four columns on desktop, with dividers between them. The header uses a different background image on mobile and on larger screens.

### Screenshot

![](./preview/mobile-ip-address.png)
![](./preview/mobile-ip-domain.png)
![](./preview/table-ip-address.png)
![](./preview/table-domain-address.png)
![](./preview/desktop-ip-address.png)
![](./preview/desktop-domain-address.png)

### Links

- Solution URL: [GitHub](https://github.com/AristarhMD/ip-address-tracker.git)
- Live Site URL: [Netlify](https://ip-address-tracker-vn.netlify.app/)

### Running locally

The geolocation API needs a key, and the app calls it through a Netlify function, so it needs a little more setup than a plain Vite project.

1. Sign up for a free account at [ipify's IP Geolocation API](https://geo.ipify.org) and copy your API key.
2. Create a `.env` file in the project root (it's already in `.gitignore`):

   ```bash
   GEO_API_KEY=your_key_without_the_at_prefix
   ```

   ipify keys start with `at_`. The function adds that prefix itself, so leave it off.

3. Install and start the site with the Netlify CLI, which runs Vite and serves the function at `/.netlify/functions/geo`:

   ```bash
   npm install
   npx netlify dev
   ```

`npm run dev` on its own only starts Vite, so the lookup request would have nowhere to go.

Other scripts:

```bash
# lint the code
npm run lint

# create a production build in dist/
npm run build

# preview the production build (without the function)
npm run preview
```

**Deploying to Netlify:** `netlify.toml` already sets the build command, the `dist` folder and the `netlify/functions` folder. Add `GEO_API_KEY` under _Site configuration → Environment variables_ in the Netlify dashboard.

### Project structure

```
├── index.html
├── vite.config.js
├── netlify.toml                  # Build settings and functions folder
├── eslint.config.js
├── package.json
├── netlify
│   └── functions
│       └── geo.js                # Serverless proxy: adds the API key and calls ipify
├── public
│   └── assets                    # Header patterns, location pin, arrow icon, favicon
└── src
    ├── main.jsx                  # App entry point
    ├── App.jsx                   # Search form, info card, Leaflet map and state
    ├── geoFunctions.js           # Browser-side calls: visitor IP and the geo function
    ├── index.css                 # Tailwind import, theme tokens, text presets
    └── assets                    # Default Vite template files (not used)
```

## My process

### Built with

- Semantic HTML5 markup
- [React 19](https://react.dev/) - JS library (`useState`, `useEffect` and `useRef`)
- [Vite](https://vite.dev/) - Dev server and build tool
- [Tailwind CSS v4](https://tailwindcss.com/) (via `@tailwindcss/vite`) - Utility-first styling with design tokens defined in CSS
- [Leaflet](https://leafletjs.com/) 2 (beta) with [OpenStreetMap](https://www.openstreetmap.org/) tiles - The map
- [Netlify Functions](https://docs.netlify.com/) - A serverless function that keeps the API key private
- Fetch API with `async` / `await`
- CSS Grid
- Flexbox
- Mobile-first workflow
- [ESLint](https://eslint.org/) - Flat config with the React Hooks and React Refresh rules
- [Rubik](https://fonts.google.com/specimen/Rubik) - Typeface from Google Fonts
- APIs: [ipify IP Geolocation API](https://geo.ipify.org/docs) (location, timezone and ISP) and the free [ipify public IP API](https://www.ipify.org/) (the visitor's own address)

### What I learned

**Finding what input we have IP or domain** Using `import {isIP} from "node:net` to find out what type of data we have, is it IP address or it's domain. Based on that we have query params and value

```js
const raw = input.trim();

if (isIP(raw)) return { param: "ipAddress", value: raw };

try {
  const host = new URL(raw.includes("://") ? raw : `http://${raw}`).hostname;
  if (host.includes(".")) return { param: "domain", value: host };
} catch {
  throw new Error("Invalid input. Not IP or domain.");
}
```

**Keeping an API key out of the browser.** Anything in a Vite `VITE_` variable ends up in the client bundle, so the key lives only on the server. The browser sends the address to a Netlify function, and the function adds the key from its environment, calls ipify and passes the response (and its status code) back. The client then checks `res.ok` and shows the function's error message if there is one:

```js
const geoKey = process.env.GEO_API_KEY;
if (!geoKey) {
  throw new Error("GEO_API_KEY is not configured");
}

const url = new URL("https://geo.ipify.org/api/v2/country,city");
url.searchParams.set("apiKey", `at_${geoKey}`);
url.searchParams.set(defParam.param, defParam.value);

const response = await fetch(url);
const data = await response.json();

return Response.json(data, { status: response.status });
```

```js
const data = await res.json();

if (!res.ok) {
  throw new Error(data.error || "Geo API request failed");
}

return data;
```

**Using Leaflet from React.** The map is an imperative object, so it lives in a ref and is created once, from an empty container `<div>`. Later searches don't rebuild it; they just move the view and the marker. Leaflet 2 is an ES module and no longer has the lowercase factory helpers (`L.map()`), so everything is created with `new`:

```jsx
const map = new L.Map(mapContainerRef.current, {
  minZoom: 15,
  maxZoom: 15,
  zoomControl: false,
}).setView([dataGeo.location.lat, dataGeo.location.lng], 15);

new L.TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 15,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
}).addTo(map);

mapRef.current = map;
```

**A custom pin that points at the right spot.** A marker image is anchored by its top-left corner by default, which would put the pin's body on the coordinates instead of its tip. `iconAnchor` says which pixel of the image sits on the location (here, the bottom of the pin):

```jsx
const locationIcon = new L.Icon({
  iconUrl: "/assets/icon-location.svg",
  iconSize: [36, 46],
  iconAnchor: [13, 46],
});
```

**A card that overlaps the header and the map.** The header image and the map are normal stacked blocks, and the search section is positioned `absolute` and centred over them. Its details use a grid that goes from one to two to four columns, with the dividers added only at the breakpoints where the columns exist:

```jsx
<section className="absolute top-9 left-1/2 -translate-x-1/2 w-[87.2%] md:w-[72.26%] xl:w-[77.15%] ...">
  <div className="w-full py-8 px-6 md:px-8 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 md:gap-8 bg-white rounded-[15px] shadow-info">
    <p className="... md:border-r md:border-black/15">{/* IP Address */}</p>
    <p className="... xl:border-r xl:border-black/15">{/* Location */}</p>
    <p className="... md:border-r md:border-black/15">{/* Timezone */}</p>
    <p className="...">{/* ISP */}</p>
  </div>
</section>
```

### Continued development

- **Map and search flow in `App.jsx`**
  - When the map is first created, `init()` returns early with its cleanup function, which skips the marker code below it. The initial pin is only drawn if a second run of the effect finds the map already created, which happens in development (StrictMode runs effects twice) but not in a production build. It's worth checking on the deployed site.
  - If the first lookup fails, the map is never created, and a later successful search throws when it calls `addTo(null)`.

### Useful resources

- [React documentation](https://react.dev/) - Reference for refs and effects.
- [Leaflet documentation](https://leafletjs.com/) - Maps, tile layers, markers and icons.
- [ipify IP Geolocation API docs](https://geo.ipify.org/docs) - Request parameters and response fields.
- [Tailwind CSS documentation](https://tailwindcss.com/docs) - Covers the v4 CSS-first setup with `@theme` and `@utility`.
- [Netlify documentation](https://docs.netlify.com/) - Functions and environment variables.

## Author

- GitHub - [@Victor Nani](https://github.com/AristarhMD)
- Frontend Mentor - [@Victor Nani](https://www.frontendmentor.io/profile/AristarhMD)
- LinkedIn - [@Victor Nani](https://www.linkedin.com/in/victor-nani-4b7a13179/)

## Acknowledgments

Thanks to [Frontend Mentor](https://www.frontendmentor.io) for the challenge, the design and the starter assets, to [ipify](https://www.ipify.org/) for the geolocation data, and to [Leaflet](https://leafletjs.com/) and the [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors for the map.
