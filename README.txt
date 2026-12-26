RA WIN — Render Static Site Package

PACKAGE FILES
- index.html       Static landing page.
- stream.js        Bookmarklet loader target.
- ra-win-logo.jpg  Cropped asset from the logo image supplied for RA WIN.

RENDER STATIC SITE
- Connect this folder/repository to Render as a Static Site.
- Branch: main
- Root Directory: leave blank if these files are at repository root.
- Build Command: leave blank (or echo "No build required").
- Publish Directory: .

After deployment:
https://YOUR-RENDER-HOST.onrender.com/stream.js
https://YOUR-RENDER-HOST.onrender.com/ra-win-logo.jpg

BOOKMARKLET
Create a browser bookmark and use this as its URL. Replace YOUR-RENDER-HOST
with the actual Render hostname:

javascript:(()=>{const s=document.createElement('script');s.src='https://YOUR-RENDER-HOST.onrender.com/stream.js';document.documentElement.appendChild(s)})();

FEATURES
- RA WIN angular, non-circular floating logo and name.
- Draggable launcher.
- RGB animated screen-edge frame.
- Clicking the launcher or screen-edge frame starts a fixed six-second radar-style visual animation.
- A neutral demo candle appears after the six-second animation.

IMPORTANT
This is a visual demo only. It does not read chart data, perform market analysis,
or provide CALL/PUT trading signals. Do not treat its animation or candle as
financial guidance.

To remove the overlay, reload the webpage.
