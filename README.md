# Weirdly Nerd — 250 Special

An interactive, scroll-driven 3D street portfolio for **Jay Suryawanshi** (*Weirdly Nerd — Jack of All Trades*), built with **Next.js**, **Three.js**, **GSAP**, **Lenis**, and **Tailwind CSS**.

- **Live Site:** https://weirdly-nerd.github.io/250-Special/
- **Repository:** https://github.com/weirdly-nerd/250-Special
- **Main Portfolio:** https://weirdly-nerd.pages.dev

---

## Features

- **Scroll-Driven 3D Street Walk (`1000vh`)**: Smooth scrolling via **Lenis** moves the camera across 10 stops spanning four procedural street zones—smooth concrete slabs with a storm-drain grate, dark mineral asphalt lit by drifting dappled foliage shadows and a 3D orange street bollard, a distressed zebra crosswalk, and a concrete beam-lit stretch.
- **Aerodynamic Paper Physics**: Real-time vertex deformation gives resting posters a natural corner curl, then peels, flips, shrinks, and drifts each sheet (including all 10 scattered flyers in *Jack of Things*) along curved air-drag paths with ground-clearance math preventing paper-to-paper clipping.
- **Real-Time Spotlighting & Parallax**: Warm overhead `SpotLight` with soft PCF shadows, animated dappled gobo and diagonal slit-beam projections, pointer-driven camera/light parallax, and a Night / Lit lighting toggle.
- **3D Pick-Up Inspection Modal**: Clicking any poster lifts it smoothly via **GSAP** into a camera-aligned inspection view paired with project descriptions, technical specs (`Architecture`, `Stack`, `Scale`, `Medium`), and `Next build` navigation.
- **HUD, Archive Index & Contact**: Fixed editorial overlay with staggered entrance, right-edge 10-tick progress rail, floating `Pick up <Title>` hover pill, full 10-work `Index` archive drawer, and `Contact` dialog.

---

## Chapters & Builds

| # | Title | Category |
|---|---|---|
| `01` | **Weirdly Nerd** | Jack of All Trades · Jay Suryawanshi |
| `02` | **Solarch** | Developer Platform · 40,000+ Downloads |
| `03` | **Thryvane** | Design Intelligence · Token Engine |
| `04` | **Agentic AI** | AI & MCP Systems · Autonomous Workflows |
| `05` | **Jack of Things** | Hardware & Robotics · Soldering, CAD & PCB |
| `06` | **14+ Hackathons** | IIT E-Summit & Investor Pitches |
| `07` | **Paper-Cut Craft** | Developer & Designer · Three.js + GSAP |
| `08` | **Cybersecurity** | B.Tech · IPS Academy Tech Club Core · MERN |
| `09` | **₹10L Apparel** | Clothing Brand · Co-Founded with Brother |
| `10` | **Jack of Hearts** | Cardistry & Rubik's Cubes |

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css          # Dark street theme tokens and typography utilities
│   ├── layout.tsx           # Root layout and Weirdly Nerd metadata
│   └── page.tsx             # Scroll track, modal state, and HUD orchestration
├── components/
│   ├── ContactModal.tsx     # Jay Suryawanshi contact and social links dialog
│   ├── HudOverlay.tsx       # Header, lighting toggle, right progress rail, hover pill
│   ├── IndexDrawer.tsx      # 10-item visual archive drawer
│   ├── PosterModal.tsx      # Staggered GSAP detail panel for picked-up posters
│   └── StreetScene.tsx      # Three.js scene, Lenis scroll, curl & air-drag solver
├── data/
│   └── posters.ts           # Metadata, specs, and air-drag profiles for all 10 stops
└── lib/
    ├── posterTextures.ts    # Procedural HTML5 Canvas artwork & preview generators
    └── streetTextures.ts    # FBM heightfield, Sobel normal, roughness & gobo textures
```

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Static Export (GitHub Pages)

```bash
NEXT_PUBLIC_BASE_PATH=/250-Special npm run build
```

This generates the static bundle inside `out/` configured via [next.config.ts](next.config.ts) (`output: "export"`, `trailingSlash: true`).

---

## Contact

- **Email:** jaysuryawanshi200716@gmail.com
- **GitHub:** [@weirdly-nerd](https://github.com/weirdly-nerd)
- **LinkedIn:** [linkedin.com/in/weirdly-nerd](https://www.linkedin.com/in/weirdly-nerd)
- **Instagram:** [@weirdly_nerd](https://www.instagram.com/weirdly_nerd/)
