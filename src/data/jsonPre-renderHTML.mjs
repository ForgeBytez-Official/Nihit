import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PROJECT_ROOT = path.resolve(__dirname, '../..')

// Configurable inputs via CLI args or env vars
const INPUT_DIR = path.resolve(process.argv[2] || path.join(PROJECT_ROOT, 'src/data/research_papers'))
const DIST_DIR = path.resolve(process.argv[3] || path.join(PROJECT_ROOT, 'dist'))
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html')
const SITE_ORIGIN = (process.env.SITE_URL || 'https://nihit.pages.dev').trim().replace(/\/+$/, '')

const IGNORED_FILENAMES = new Set([
  'sample.json',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'tsconfig.app.json',
  'tsconfig.node.json',
  'eslint.config.json',
])

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function escapeJsonLd(obj) {
  return JSON.stringify(obj)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\u2028', '\\u2028')
    .replaceAll('\u2029', '\\u2029')
}

function cleanAuthorName(rawName) {
  return String(rawName ?? '')
    .replace(/[*^†‡§#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function truncateDescription(text, maxLen = 160) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLen) return clean
  const slice = clean.slice(0, maxLen)
  const lastSentence = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '))
  if (lastSentence > 60) {
    return slice.slice(0, lastSentence + 1).trim()
  }
  const lastSpace = slice.lastIndexOf(' ')
  return (lastSpace > 40 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\-]+$/, '').trim()
}

function formatScholarDate(rawDate) {
  const s = String(rawDate ?? '').trim()
  if (!s) return ''
  return s.replaceAll('-', '/')
}

function findBuiltPdfUrl(paperDir, paperId) {
  const assetsDir = path.join(DIST_DIR, 'assets')
  if (!fs.existsSync(assetsDir)) return ''
  const pdfFiles = fs.existsSync(paperDir)
    ? fs.readdirSync(paperDir).filter(f => f.toLowerCase().endsWith('.pdf'))
    : []
  if (pdfFiles.length === 0) return ''
  const baseName = pdfFiles[0].replace(/\.pdf$/i, '')
  const builtAssets = fs.readdirSync(assetsDir)
  const match = builtAssets.find(f => f.endsWith('.pdf') && (f.startsWith(`${baseName}-`) || f === `${baseName}.pdf` || f.includes(paperId)))
  return match ? `${SITE_ORIGIN}/assets/${encodeURIComponent(match)}` : ''
}

function collectJsonFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      collectJsonFiles(fullPath, out)
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.json')) {
      if (IGNORED_FILENAMES.has(entry.name.toLowerCase())) continue
      out.push(fullPath)
    }
  }
  return out
}

function validatePaperRecord(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { valid: false, reason: 'JSON root must be an object' }
  }
  if (typeof data.id !== 'string' || !data.id.trim()) {
    return { valid: false, reason: 'Missing or invalid "id"' }
  }
  if (typeof data.title !== 'string' || !data.title.trim()) {
    return { valid: false, reason: 'Missing or invalid "title"' }
  }
  if (data.authors !== undefined && !Array.isArray(data.authors)) {
    return { valid: false, reason: '"authors" must be an array when present' }
  }
  return { valid: true }
}

function extractParagraphs(content) {
  if (!Array.isArray(content)) return []
  const paragraphs = []
  for (const item of content) {
    if (typeof item === 'string' && item.trim()) {
      paragraphs.push(item.trim())
    } else if (item && typeof item === 'object' && item.type === 'paragraph' && typeof item.text === 'string' && item.text.trim()) {
      paragraphs.push(item.text.trim())
    }
  }
  return paragraphs
}

function buildHeadTags(paper, routePath, paperDir) {
  const titleText = `${paper.title} | Nihit`
  const descriptionSource = paper.abstract || `${paper.title} — archived on Nihit.`
  const description = truncateDescription(descriptionSource, 160)
  const canonicalUrl = SITE_ORIGIN ? `${SITE_ORIGIN}${routePath}` : ''
  const authors = Array.isArray(paper.authors)
    ? paper.authors.map(a => cleanAuthorName(typeof a === 'string' ? a : a?.name)).filter(Boolean)
    : []

  const tags = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="index,follow" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="Nihit" />`,
    `<meta property="og:title" content="${escapeHtml(paper.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(paper.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="citation_title" content="${escapeHtml(paper.title)}" />`,
  ]

  if (canonicalUrl) {
    tags.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`)
    tags.push(`<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`)
  }

  for (const author of authors) {
    tags.push(`<meta name="citation_author" content="${escapeHtml(author)}" />`)
  }

  const pubDate = formatScholarDate(paper.publishedDate || (paper.year ? String(paper.year) : ''))
  if (pubDate) {
    tags.push(`<meta name="citation_publication_date" content="${escapeHtml(pubDate)}" />`)
  }

  const doi = paper.doi || paper.doiCode
  if (typeof doi === 'string' && doi.trim()) {
    const normalizedDoi = doi.trim().replace(/^https?:\/\/doi\.org\//i, '')
    tags.push(`<meta name="citation_doi" content="${escapeHtml(normalizedDoi)}" />`)
  }

  if (typeof paper.journal === 'string' && paper.journal.trim()) {
    tags.push(`<meta name="citation_journal_title" content="${escapeHtml(paper.journal.trim())}" />`)
  }
  if (paper.volume !== undefined && String(paper.volume).trim()) {
    tags.push(`<meta name="citation_volume" content="${escapeHtml(String(paper.volume).trim())}" />`)
  }
  if (paper.issue !== undefined && String(paper.issue).trim()) {
    tags.push(`<meta name="citation_issue" content="${escapeHtml(String(paper.issue).trim())}" />`)
  }
  if (typeof paper.pages === 'string' && paper.pages.trim()) {
    const [first, last] = paper.pages.split(/[-–]/).map(s => s.trim())
    if (first) tags.push(`<meta name="citation_firstpage" content="${escapeHtml(first)}" />`)
    if (last) tags.push(`<meta name="citation_lastpage" content="${escapeHtml(last)}" />`)
  }
  const pdfUrl =
    typeof paper.pdf === 'string' && /^https?:\/\//i.test(paper.pdf.trim())
      ? paper.pdf.trim()
      : findBuiltPdfUrl(paperDir, paper.id)
  if (pdfUrl) {
    tags.push(`<meta name="citation_pdf_url" content="${escapeHtml(pdfUrl)}" />`)
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: paper.title,
    name: paper.title,
  }
  if (canonicalUrl) jsonLd.url = canonicalUrl
  if (paper.abstract) jsonLd.abstract = paper.abstract
  if (authors.length > 0) {
    jsonLd.author = authors.map(name => ({ '@type': 'Person', name }))
  }
  if (pubDate) jsonLd.datePublished = pubDate
  if (typeof doi === 'string' && doi.trim()) {
    const normalizedDoi = doi.trim().replace(/^https?:\/\/doi\.org\//i, '')
    jsonLd.sameAs = `https://doi.org/${normalizedDoi}`
    jsonLd.identifier = normalizedDoi
  }
  if (Array.isArray(paper.keywords) && paper.keywords.length > 0) {
    jsonLd.keywords = paper.keywords.filter(k => typeof k === 'string' && k.trim()).join(', ')
  }
  if (typeof paper.license === 'string' && paper.license.trim()) {
    jsonLd.license = paper.license.trim()
  }

  tags.push(`<script type="application/ld+json">${escapeJsonLd(jsonLd)}</script>`)

  return { titleText, headTags: tags.join('\n  ') }
}

function buildCrawlableBody(paper) {
  const authors = Array.isArray(paper.authors)
    ? paper.authors.map(a => cleanAuthorName(typeof a === 'string' ? a : a?.name)).filter(Boolean)
    : []
  const institutions = Array.isArray(paper.institutions)
    ? paper.institutions.map(i => (typeof i === 'string' ? i : i?.name)).filter(Boolean)
    : []
  const keywords = Array.isArray(paper.keywords)
    ? paper.keywords.filter(k => typeof k === 'string' && k.trim())
    : []

  const sectionsHtml = Array.isArray(paper.sections)
    ? paper.sections
        .map(sec => {
          const heading = sec?.title ? `<h2>${escapeHtml(sec.title)}</h2>` : ''
          const paras = extractParagraphs(sec?.content)
            .map(p => `<p>${escapeHtml(p)}</p>`)
            .join('\n')
          return heading || paras ? `<section>${heading}\n${paras}</section>` : ''
        })
        .filter(Boolean)
        .join('\n')
    : ''

  const sourceText = paper?.verification?.source || paper?.source || ''
  const doi = paper.doi || paper.doiCode || ''

  return `<main class="prerender-paper" style="max-width:860px;margin:0 auto;padding:4rem 1.5rem;font-family:serif;line-height:1.7">
    <article>
      <header>
        ${paper.genre ? `<p>${escapeHtml(paper.genre)}</p>` : ''}
        <h1>${escapeHtml(paper.title)}</h1>
        ${authors.length ? `<p><strong>Authors:</strong> ${escapeHtml(authors.join(', '))}</p>` : ''}
        ${institutions.length ? `<p><strong>Institutions:</strong> ${escapeHtml(institutions.join('; '))}</p>` : ''}
        ${paper.publishedDate || paper.year ? `<p><strong>Published:</strong> ${escapeHtml(paper.publishedDate || String(paper.year))}</p>` : ''}
        ${doi ? `<p><strong>DOI:</strong> ${escapeHtml(doi)}</p>` : ''}
        ${paper.license ? `<p><strong>License:</strong> ${escapeHtml(paper.license)}</p>` : ''}
        ${keywords.length ? `<p><strong>Keywords:</strong> ${escapeHtml(keywords.join(', '))}</p>` : ''}
      </header>
      ${paper.abstract ? `<section><h2>Abstract</h2><p>${escapeHtml(paper.abstract)}</p></section>` : ''}
      ${sectionsHtml}
      ${sourceText ? `<footer><h2>Citation / Source</h2><p>${escapeHtml(sourceText)}</p></footer>` : ''}
    </article>
  </main>`
}

function main() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error(`[prerender] Missing Vite build template: ${TEMPLATE_PATH}`)
    console.error('[prerender] Run "vite build" before running this script.')
    process.exit(1)
  }

  const templateHtml = fs.readFileSync(TEMPLATE_PATH, 'utf8')
  const jsonFiles = collectJsonFiles(INPUT_DIR)

  if (jsonFiles.length === 0) {
    console.warn(`[prerender] No JSON files found in ${INPUT_DIR}`)
    return
  }

  const seenIds = new Set()
  let generated = 0
  let skipped = 0

  for (const filePath of jsonFiles) {
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'))
    } catch (err) {
      skipped++
      console.warn(`[prerender] Skipping invalid JSON (${filePath}): ${err.message}`)
      continue
    }

    const validation = validatePaperRecord(parsed)
    if (!validation.valid) {
      skipped++
      console.warn(`[prerender] Skipping ${path.relative(PROJECT_ROOT, filePath)}: ${validation.reason}`)
      continue
    }

    const paperId = parsed.id.trim()
    if (seenIds.has(paperId)) {
      skipped++
      console.warn(`[prerender] Skipping duplicate paper id "${paperId}" in ${path.relative(PROJECT_ROOT, filePath)}`)
      continue
    }
    seenIds.add(paperId)

    const routePath = `/library/${encodeURIComponent(paperId)}`
    const { titleText, headTags } = buildHeadTags(parsed, routePath, path.dirname(filePath))
    const bodyHtml = buildCrawlableBody(parsed)

    let html = templateHtml.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeHtml(titleText)}</title>`,
    )
    html = html.replace('</head>', `  ${headTags}\n</head>`)
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${bodyHtml}</div>`,
    )

    // 1. Write the generated HTML beside the source JSON file
    const sourceHtmlPath = path.join(path.dirname(filePath), 'index.html')
    fs.writeFileSync(sourceHtmlPath, html, 'utf8')

    // 2. Also write into dist/library/<paperId>/index.html so Vite preview and Cloudflare Pages serve it at /library/<paperId>
    const outDir = path.join(DIST_DIR, 'library', paperId)
    fs.mkdirSync(outDir, { recursive: true })
    fs.copyFileSync(sourceHtmlPath, path.join(outDir, 'index.html'))
    generated++
  }

  console.log(
    `[prerender] Generated ${generated} paper page(s) beside their JSON files and in ${path.relative(PROJECT_ROOT, DIST_DIR)}/library/ (skipped ${skipped}).`,
  )
  if (!SITE_ORIGIN) {
    console.warn(
      '[prerender] SITE_URL is not set; canonical and og:url tags were omitted. Set SITE_URL=https://your-domain.com during build to emit absolute canonical URLs.',
    )
  }
}

main()
