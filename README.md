# Dhruv Patel • Portfolio

A responsive static site built with HTML, CSS and JavaScript. Fonts, preview artwork, the original CV and the GitHub profile photo are local. No framework, database or API credentials are required.

## Run locally

From the directory containing `index.html`, run

```sh
python3 -m http.server 3000
```

Visit <http://localhost:3000>. The separate single-file edition embeds all assets and works offline. Links to the deployed app, social profiles and repositories require internet access.

## Publish

Copy this folder to the root of a static hosting project. Choose the static or “Other” preset in Vercel, leave the build command empty and serve this directory. GitHub Pages can also serve it as is. No rewrite rules are needed.

Publishing the site will also make the CV and contact details public. The contact section includes click-to-call and copy actions for the Indian phone number. The original CV includes the number and a Mumbai neighborhood. To update the CV, replace `assets/Dhruv-Patel-CV.pdf` with a PDF of the same name.

## Edit

- `index.html` contains the introduction, education, experience, projects, links and contact information.
- `styles.css` controls the site layout, responsive typography, themes, glass effects and pointer.
- `prism.js` builds the glass lenses and renders the reflections and pointer ripples with WebGL. It follows the browser’s refresh rate, scales the rendering resolution under sustained load and pauses offscreen. On devices with slow or unavailable WebGL, `lenses-light.webp` and `lenses-dark.webp` supply separate renders of the ten lenses for lightweight animation. Visitors who prefer reduced motion see a still composition. The three `glass*.webp` files provide a static preview while the animation loads.
- At the top of the page, the desktop menu shows all sections. Scroll down to see it contract around the current section. Hover or click to expand it, or use Tab and Enter. Press Escape to close. The mobile menu opens on tap.
- `portfolio.js` runs navigation, theme preferences, phone and email copying and the cursor.
- `projects.js` and `projects.css` contain the dashboard previews. ActiveLife’s BMI calculation runs in the browser. Sample plans and all dashboard data are local illustrations. The live ActiveLife link goes to the deployed site, which handles sign-in independently.

## Sources

- Content and original PDF supplied by Dhruv Patel. Portrait from [Dhruv’s GitHub account](https://github.com/dp941113-spec).
- ActiveLife dashboard artwork from [the project repository](https://github.com/dp941113-spec/Activelife/tree/main/frontend/src/assets). Check the artwork licenses before redistribution.
- SmartPayGuard dashboard representation based on the supplied screenshot. [Project repository and team credits](https://github.com/dp941113-spec/SmartPayGuard/tree/main/emergent%20porject).
- Original 3D scene and procedural studio lighting inspired by the supplied Holographic Glass reference. [Pranav Vaidya’s portfolio](https://pranavvaidya.dev/) was a layout reference.
- Fonts from Fontsource, artwork for technology logos from Devicon. License files accompany the assets. Trademarks belong to their owners.
