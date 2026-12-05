# Nihit — Open-Access Research Archive
# Nihit — BD Based Research Archive

**Nihit** is a digital archive for BD research papers
Developed by **[forgebytez Studio](https://forgebytez.pages.dev)**, Chittagong.
**Nihit** is an open-access digital research archive for peer-reviewed scientific literature from Bangladeshi institutions and global collaborators.  
Developed and maintained by **[forgebytez](https://forgebytez.pages.dev)**, Chittagong, Bangladesh.

All publications are verified, openly accessible, and structured for deep reading and citation. and most of all fully free for now, and forever
> Zero paywalls. Zero processing fees. Built for deep reading, verification, and citation.

---

## What's Inside
## ✨ Features

- **Curated Research Papers**: Peer-reviewed publications from Bangladeshi instituions.
- **Structured Metadata**: Every paper includes DOI, author affiliations, publication details, and keywords.
- **Bangla Integration**: Abstracts and key terms available in both English and Bangla. (upcoming features)
- **Open Access**: Free to read,cite, and use various tools to help yourlsef.
### 📚 Papers Library & Auto-Discovery
- **Folder-Based Paper Registry**: Papers are automatically discovered from `src/data/research_papers/<discipline>/<paper_id>/` via Vite `import.meta.glob`.
- **Structured Metadata**: Every paper includes verified DOIs, author lists, institutional affiliations, publication dates, keywords, abstracts, and embedded figures/tables.

---
### 📖 Focused & Deep Focus Reading
- **Focused Paper Reader**: Clean, distraction-free reading layout with section navigation and responsive figure/table rendering.
- **Deep Focus Mode**: Fullscreen-capable reading mode that smoothly hides navigation chrome on scroll.
- **Embedded PDF Viewer**: Built-in PDF reading powered by `@embedpdf/viewer-react`.
- **Citation & Export Tools**: One-click **APA** and **BibTeX** citation copying, shareable links, print, and PDF download.

## Quick Start
### 🔍 Command-Driven Search Bar
- **Fuzzy Search**: Instant client-side search powered by `fuse.js` (`⌘K` / `Ctrl+K` shortcut).
- **Prefix Filters & Commands**: Search by authors (`@`), DOIs (`#`), or run quick commands (`/` and `\`).
- **Scroll-Aware**: Smoothly tucks away when scrolling down and reappears on scroll up.

### For Readers
1. Browse papers by genre, institution, or keyword at the **Library** page.
2. Use the search console (`/` for commands, `@` for authors, `#` for DOI).
3. Click any paper and read it on the go, for a more focused approach use **Focused Reading Mode** with citation tools built into the site.
### 🔔 Interactive Toast Notification System
- **Search-Bar-Connected**: Emerges from behind the bottom-center search bar on desktop and glides above it on mobile (syncing with search bar scroll state).
- **Perimeter Duration Ring**: Circular/pill SVG progress ring around the toast that pauses on hover and resumes on leave.
- **Bidirectional Swipe-to-Dismiss**: Grab and flick left or right on both desktop and mobile to dismiss, or press `Esc`.
- **Repeat Counter Sub-Badge**: Repeated identical notifications increment an in-place `2x`, `3x`, ... badge that slides out to the left and retracts before the toast hides.
- **Zero-Boilerplate `data-toast`**: Any button or link with `data-toast="..."` automatically triggers a toast notification.

### For Contributors (Adding Papers)
We use a simple folder-based system. To add a new paper:
### 🧭 Navigation & Micro-Interactions
- **Floating Frosted-Glass Navbar**: Adapts between unscrolled and scrolled pill states, with a responsive mobile drawer.
- **Sub-Bar Strip**: Universal Back button, breadcrumb navigation indicator, and circular scroll-progress Back-to-Top button that emerge from behind the navbar.
- **Smooth Scrolling & Motion**: Powered by `lenis` smooth scroll and `framer-motion` transitions.

1. Create a folder: `src/data/research_papers/<discipline>/<paper_id>/`
2. Add two files:
   - `<paper_id>.json` (metadata)
   - `<paper_id>.pdf` (the full paper)
---

## 📁 Adding a New Paper

1. Create a folder under a discipline directory:
   ```text
   src/data/research_papers/<discipline>/<paper_id>/
   ```
2. Add the paper files inside:
   - `<paper_id>.json` — structured paper metadata and sections
   - `<paper_id>.pdf` — full-text PDF
   - `*.png` / `*.jpg` — any referenced figures or tables

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 19 + TypeScript |
| Bundler | Vite |
| Bundler | Vite 8 |
| Routing | React Router v7 |
| Styling | Vanilla CSS + CSS Variables + framer-motion|
| Animations | Framer Motion + Lenis |
| Search | Fuse.js |
| PDF Viewer | `@embedpdf/viewer-react` |
| Icons | Lucide React |
| Testing | Vitest + Testing Library |

---

## 📦 Development

#### Install dependencies
bun install
```bash
# Install dependencies
npm install

#### Start development server
bun run dev
# Start development server
npm run dev

#### Build for production
bun run build
# Type-check & build for production
npm run build

#### Preview production build
bun run preview
# Preview production build
npm run preview

# Run tests
npm run test

# Lint codebase
npm run lint
```

---

## ⚖️ Governance & Licensing

- **Software**: [MIT License](https://opensource.org/licenses/MIT)
- **Platform Metadata & Content**: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- **Research Papers**: Author-retained / original source licenses (see `/license`, `/terms`, and `/privacy`)

---

## 📬 Contact

For paper submissions, institutional indexing, errata, or studio inquiries, reach out via the `/contact` page or at **forgebytez.official+nihit@gmail.com**.
