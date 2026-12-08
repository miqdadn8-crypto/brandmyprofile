/**
 * Builds the career guides from blog/.
 *
 *   npx tsx tools/build-blog.ts
 *
 * Source:
 *   blog/guides.json         the one list of guides (slug, group, title, description, tags)
 *                            and the topic groups they belong to
 *   blog/<slug>/index.md     the guide body: front matter (date), then Markdown
 *   blog/<slug>/*.png|jpg…   images the guide uses, linked by file name: ![alt](chart.png)
 *   tools/guide-template.html  the one page template for every guide and for /guides
 *   tools/llms-intro.md      the hand-written top of llms.txt
 *
 * Writes to public/ (served by `npm run dev`, copied into dist by `vite build`):
 *   <slug>.html  <slug>/<image>  guides.html  robots.txt
 *
 * When dist/ exists (it runs last in `npm run build`) it also copies those files into dist/
 * and writes dist/sitemap.xml and dist/llms.txt: the app pages listed in dist/app-pages.json by
 * scripts/generate-static-pages.js, then /guides and every guide.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BLOG = join(ROOT, "blog");
const PUBLIC = join(ROOT, "public");
const DIST = join(ROOT, "dist");
const SITE = "https://www.brandmyprofile.com";
const OG_IMAGE = `${SITE}/brandmyprofile-og.png`;
const WHATSAPP = "https://wa.me/96541103254?text=" + encodeURIComponent("Hello BrandMyProfile, I'd like a free review of my CV.");
const GENERATOR_TAG = '<meta name="generator" content="tools/build-blog.ts" />';
const IMAGE_TYPES = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".avif"]);

/** Top-level paths the app already uses; a guide slug must not take one of them. */
const RESERVED = new Set([
  "kuwait", "uae", "saudi", "qatar", "india", "bahrain", "oman", "blog", "guides", "resources", "linkedin-workshop",
  "privacy", "terms", "pricing", "about", "contact", "jobs", "services", "schedule", "success-stories", "gcc-jobs",
  "europe-jobs", "fonts", "data", "assets", "api", "app-shell", "index", "404", "sitemap", "robots", "llms",
]);

type Group = { slug: string; title: string; description: string };
/** title: the browser tab, the page's h1 and the link preview; up to 60 characters, main search first.
 *  description: 120–155 characters, opening with the answer. tags: a few lowercase topics. */
type Guide = { slug: string; group: string; title: string; description: string; tags: string[] };
type Faq = { q: string; a: string };
type Doc = Guide & { date: string; html: string; faqs: Faq[]; images: string[] };

/** The company, shared with the app's own pages (src/lib/seo/organization.json): author and publisher of every guide. */
const ORGANIZATION = (JSON.parse(readFileSync(join(ROOT, "src", "lib", "seo", "organization.json"), "utf8")) as { organization: { "@id": string } }).organization;
const ORG_ID = ORGANIZATION["@id"];

const TITLE_MAX = 60;
const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 155;
const FAQ_MIN = 3;

// ---------- helpers ----------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const xml = (s: string) => esc(s).replace(/'/g, "&apos;");
const anchor = (s: string) => s.toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fail = (msg: string): never => {
  throw new Error(msg);
};

/** JSON for a <script type="application/ld+json"> block: `<` escaped so text can't close the tag. */
const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

function readList(): { groups: Group[]; guides: Guide[] } {
  const list = JSON.parse(readFileSync(join(BLOG, "guides.json"), "utf8")) as { groups: Group[]; guides: Guide[] };
  const groupSlugs = new Set(list.groups.map((g) => g.slug));
  const seen = new Set<string>();
  for (const g of list.guides) {
    for (const k of ["slug", "group", "title", "description"] as const) if (!g[k]?.trim()) fail(`guides.json: ${g.slug ?? "?"} has no ${k}`);
    if (g.title.length > TITLE_MAX) fail(`guides.json: ${g.slug} title is ${g.title.length} characters; keep it to ${TITLE_MAX}`);
    if (g.description.length < DESCRIPTION_MIN || g.description.length > DESCRIPTION_MAX)
      fail(`guides.json: ${g.slug} description is ${g.description.length} characters; it must be ${DESCRIPTION_MIN} to ${DESCRIPTION_MAX}`);
    if (!Array.isArray(g.tags) || !g.tags.length || g.tags.some((t) => typeof t !== "string" || !t.trim()))
      fail(`guides.json: ${g.slug} needs "tags", a list of one or more words`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(g.slug)) fail(`guides.json: "${g.slug}" is not a lowercase-hyphen slug`);
    if (RESERVED.has(g.slug)) fail(`guides.json: "${g.slug}" is a path the site already uses`);
    if (seen.has(g.slug)) fail(`guides.json: "${g.slug}" is listed twice`);
    if (!groupSlugs.has(g.group)) fail(`guides.json: ${g.slug} has unknown group "${g.group}"`);
    if (!existsSync(join(BLOG, g.slug, "index.md"))) fail(`blog/${g.slug}/index.md is missing`);
    seen.add(g.slug);
  }
  for (const dir of readdirSync(BLOG)) {
    if (statSync(join(BLOG, dir)).isDirectory() && !seen.has(dir)) fail(`blog/${dir}/ is not in guides.json`);
  }
  return list;
}

// ---------- Markdown ----------

/** Inline Markdown on raw text: images, links, **bold**, *italic*. Everything else is escaped. */
function inline(text: string, slug: string, images: string[]): string {
  const out: string[] = [];
  const re = /!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    out.push(esc(text.slice(last, m.index)));
    last = m.index! + m[0].length;
    if (m[2] !== undefined) out.push(`<img src="${esc(imageSrc(m[2], slug, images))}" alt="${esc(m[1])}" loading="lazy" />`);
    else if (m[4] !== undefined) out.push(`<a href="${esc(linkHref(m[4], slug))}">${inline(m[3], slug, images)}</a>`);
    else if (m[5] !== undefined) out.push(`<strong>${inline(m[5], slug, images)}</strong>`);
    else out.push(`<em>${inline(m[6], slug, images)}</em>`);
  }
  out.push(esc(text.slice(last)));
  return out.join("");
}

function linkHref(href: string, slug: string): string {
  if (/^(\/|#|https:\/\/|mailto:|tel:)/.test(href)) return href;
  return fail(`blog/${slug}/index.md: link "${href}" must start with /, #, https://, mailto: or tel:`);
}

function imageSrc(src: string, slug: string, images: string[]): string {
  if (/^(\/|https:\/\/)/.test(src)) return src;
  const file = src.replace(/^\.\//, "");
  if (file.includes("/") || !IMAGE_TYPES.has(extname(file).toLowerCase())) fail(`blog/${slug}/index.md: image "${src}" must be an image file in blog/${slug}/`);
  if (!existsSync(join(BLOG, slug, file))) fail(`blog/${slug}/index.md: image "${file}" is not in blog/${slug}/`);
  if (!images.includes(file)) images.push(file);
  return `/${slug}/${file}`;
}

/** Block Markdown: ## and ### headings, paragraphs, - and 1. lists, > quotes, image-only paragraphs as figures. */
function markdown(src: string, slug: string, images: string[]): string {
  const html: string[] = [];
  const blocks = src.replace(/\r\n/g, "\n").split(/\n\s*\n/);
  for (const raw of blocks) {
    const block = raw.trim();
    if (!block) continue;
    const lines = block.split("\n");
    const h = block.match(/^(#{2,4})\s+(.+)$/);
    if (h && lines.length === 1) {
      const level = h[1].length;
      const text = h[2].trim();
      const plain = text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*+/g, "");
      html.push(`<h${level} id="${anchor(plain)}">${inline(text, slug, images)}</h${level}>`);
    } else if (/^#\s/.test(block)) {
      fail(`blog/${slug}/index.md: the page heading is the title in guides.json; start sections at ##`);
    } else if (lines.every((l) => /^[-*]\s+/.test(l))) {
      html.push(`<ul>\n${lines.map((l) => `  <li>${inline(l.replace(/^[-*]\s+/, ""), slug, images)}</li>`).join("\n")}\n</ul>`);
    } else if (lines.every((l) => /^\d+\.\s+/.test(l))) {
      html.push(`<ol>\n${lines.map((l) => `  <li>${inline(l.replace(/^\d+\.\s+/, ""), slug, images)}</li>`).join("\n")}\n</ol>`);
    } else if (lines.every((l) => l.startsWith(">"))) {
      html.push(`<blockquote><p>${inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "), slug, images)}</p></blockquote>`);
    } else if (/^!\[[^\]]*\]\([^)\s]+\)$/.test(block)) {
      const alt = block.match(/^!\[([^\]]*)\]/)![1];
      html.push(`<figure>${inline(block, slug, images)}${alt ? `<figcaption>${esc(alt)}</figcaption>` : ""}</figure>`);
    } else {
      html.push(`<p>${inline(lines.join(" "), slug, images)}</p>`);
    }
  }
  return html.join("\n");
}

const plainText = (md: string) => md.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*+/g, "");

/**
 * Splits the body around its one "## FAQ" section (which runs to the next ## heading or the end).
 * Each ### in it is a question, written the way people search, and the paragraphs below it are its answer.
 */
function splitFaq(src: string, slug: string): { before: string; faq: string; after: string; faqs: Faq[] } {
  const blocks = src.replace(/\r\n/g, "\n").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const starts = blocks.flatMap((b, i) => (/^##\s+FAQ$/.test(b) ? [i] : []));
  if (starts.length !== 1) fail(`blog/${slug}/index.md: needs exactly one "## FAQ" section (found ${starts.length})`);
  const start = starts[0];
  let end = start + 1;
  while (end < blocks.length && !/^##\s/.test(blocks[end])) end++;
  const faqs: Faq[] = [];
  for (let i = start + 1; i < end; i++) {
    const q = blocks[i].match(/^###\s+(.+)$/);
    if (q) {
      if (!q[1].trim().endsWith("?")) fail(`blog/${slug}/index.md: FAQ question "${q[1]}" must end with "?"`);
      faqs.push({ q: q[1].trim(), a: "" });
    } else if (faqs.length) {
      faqs[faqs.length - 1].a += (faqs[faqs.length - 1].a ? "\n\n" : "") + blocks[i];
    } else fail(`blog/${slug}/index.md: the FAQ must start with a ### question`);
  }
  if (faqs.length < FAQ_MIN) fail(`blog/${slug}/index.md: the FAQ has ${faqs.length} questions; give it at least ${FAQ_MIN}`);
  for (const f of faqs) if (!f.a) fail(`blog/${slug}/index.md: FAQ question "${f.q}" has no answer`);
  const text = (from: number, to: number) => blocks.slice(from, to).join("\n\n");
  return { before: text(0, start), faq: text(start + 1, end), after: text(end, blocks.length), faqs };
}

/** The FAQ as its own block on the page: each question a heading, its answer below. */
function faqHtml(faqs: Faq[], slug: string, images: string[]): string {
  return `<section class="faq" id="faq" aria-labelledby="faq-heading">
  <h2 id="faq-heading">FAQ</h2>
${faqs.map((f) => `  <div class="faq-item">
    <h3 id="${anchor(plainText(f.q))}">${inline(f.q, slug, images)}</h3>
${markdown(f.a, slug, images).replace(/^/gm, "    ")}
  </div>`).join("\n")}
</section>`;
}

function readDoc(g: Guide): Doc {
  const file = readFileSync(join(BLOG, g.slug, "index.md"), "utf8").replace(/^﻿/, "");
  const fm = file.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  const meta: Record<string, string> = {};
  for (const line of fm?.[1].split(/\r?\n/) ?? []) {
    const m = line.match(/^([a-z]+):\s*(.*)$/i);
    if (m) meta[m[1].toLowerCase()] = m[2].trim();
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date ?? "")) fail(`blog/${g.slug}/index.md: front matter needs "date: YYYY-MM-DD"`);
  const body = fm ? file.slice(fm[0].length) : file;
  const images: string[] = [];
  const parts = splitFaq(body, g.slug);
  const html = [markdown(parts.before, g.slug, images), faqHtml(parts.faqs, g.slug, images), markdown(parts.after, g.slug, images)].filter(Boolean).join("\n");
  const faqs = parts.faqs.map((f) => ({ q: plainText(f.q), a: plainText(f.a).replace(/\n\n/g, " ") }));
  return { ...g, date: meta.date, html, faqs, images };
}

// ---------- pages ----------

const template = readFileSync(join(ROOT, "tools", "guide-template.html"), "utf8");

function page(p: { title: string; description: string; path: string; ogType: string; image?: string; head?: string; jsonLd: unknown[]; main: string; isGuides?: boolean }) {
  const values: Record<string, string> = {
    title: esc(p.title),
    description: esc(p.description),
    canonical: SITE + p.path,
    og_type: p.ogType,
    head: p.head ?? "",
    image: p.image ?? OG_IMAGE,
    json_ld: jsonLd(p.jsonLd.length === 1 ? p.jsonLd[0] : { "@context": "https://schema.org", "@graph": p.jsonLd }),
    guides_current: p.isGuides ? ' aria-current="page"' : "",
    main: p.main,
  };
  return template.replace(/\{\{(\w+)\}\}/g, (m, key: string) => (key in values ? values[key] : fail(`template: unknown placeholder ${m}`)));
}

const dateLabel = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function guidePage(d: Doc, group: Group, siblings: Guide[]): string {
  const url = `${SITE}/${d.slug}`;
  const image = d.images[0] ? `${SITE}/${d.slug}/${d.images[0]}` : undefined;
  const related = siblings.filter((s) => s.slug !== d.slug).slice(0, 6);
  const main = `      <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/guides">Guides</a> › <span aria-current="page">${esc(d.title)}</span></nav>
      <article>
        <h1>${esc(d.title)}</h1>
        <p class="meta">By BrandMyProfile · <a href="/guides#${group.slug}">${esc(group.title)}</a> · <time datetime="${d.date}">${dateLabel(d.date)}</time></p>
        <ul class="tags" aria-label="Topics">${d.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
${d.html.replace(/^/gm, "        ")}
      </article>
      <aside class="cta">
        <h2>Want a second pair of eyes on your CV?</h2>
        <p>Send your CV on WhatsApp for a free review, or see what a human-written CV costs in your country.</p>
        <a class="button" href="${esc(WHATSAPP)}">Free CV review on WhatsApp</a>
        <a class="button secondary" href="/kuwait/pricing">See prices</a>
      </aside>${related.length ? `
      <section class="related">
        <h2>More in ${esc(group.title)}</h2>
        <ul class="cards">
${related.map((s) => `          <li><a href="/${s.slug}">${esc(s.title)}</a><p>${esc(s.description)}</p></li>`).join("\n")}
        </ul>
        <p><a href="/guides">All guides</a></p>
      </section>` : ""}`;
  // One graph: the company (same @id as the app's pages, so search engines see one entity),
  // the article it wrote and published, the breadcrumb trail shown on the page, and the FAQ.
  const ld: unknown[] = [
    ORGANIZATION,
    {
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: d.title,
      description: d.description,
      datePublished: d.date,
      dateModified: d.date,
      inLanguage: "en",
      keywords: d.tags,
      articleSection: group.title,
      author: { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      image: image ?? OG_IMAGE,
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE}/guides` },
        { "@type": "ListItem", position: 3, name: d.title, item: url },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: d.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
  const head = [`<meta property="article:published_time" content="${d.date}" />`, ...d.tags.map((t) => `<meta property="article:tag" content="${esc(t)}" />`)].join("\n  ");
  return page({ title: d.title, description: d.description, path: `/${d.slug}`, ogType: "article", image, head, jsonLd: ld, main });
}

function guidesPage(groups: Group[], byGroup: Map<string, Guide[]>): string {
  const sections = groups
    .filter((g) => byGroup.get(g.slug)?.length)
    .map((g) => `      <section class="group" id="${g.slug}">
        <h2>${esc(g.title)}</h2>
        <p>${esc(g.description)}</p>
        <ul class="cards">
${byGroup.get(g.slug)!.map((s) => `          <li><a href="/${s.slug}">${esc(s.title)}</a><p>${esc(s.description)}</p></li>`).join("\n")}
        </ul>
      </section>`)
    .join("\n");
  const main = `      <h1>Career guides</h1>
      <p class="lede">Practical guides to CVs, ATS, LinkedIn and job hunting in Kuwait, the Gulf and India, grouped by topic.</p>
      <nav aria-label="Topics"><p>${groups.filter((g) => byGroup.get(g.slug)?.length).map((g) => `<a href="#${g.slug}">${esc(g.title)}</a>`).join(" · ")}</p></nav>
${sections}`;
  const all = groups.flatMap((g) => byGroup.get(g.slug) ?? []);
  return page({
    title: "Career Guides for Kuwait, GCC & India Job Seekers | BrandMyProfile",
    description: "Free guides to CV format, ATS, LinkedIn, interviews and job hunting in Kuwait, the UAE, Saudi Arabia, Qatar, Bahrain, Oman and India.",
    path: "/guides",
    ogType: "website",
    isGuides: true,
    jsonLd: [{
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Career guides",
      url: `${SITE}/guides`,
      mainEntity: { "@type": "ItemList", itemListElement: all.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/${s.slug}`, name: s.title })) },
    }],
    main,
  });
}

// ---------- robots, llms, sitemap ----------

/** AI crawlers and assistants named in robots.txt, each allowed in: training and search crawlers, and the agents that fetch a page when a user asks. */
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"];

// A crawler follows only the most specific group that names it, so each named bot gets the same rules as everyone else.
const robots = `# Every crawler, search engine and AI assistant may read the whole site.
# The AI bots are named so it is explicit that they are welcome too.

User-agent: *
Allow: /
Disallow: /admin/

${AI_BOTS.map((bot) => `User-agent: ${bot}\nAllow: /\nDisallow: /admin/`).join("\n\n")}

Sitemap: ${SITE}/sitemap.xml
`;

function priceLines(): string[] {
  const regions: Array<[string, string]> = [["kuwait", "Kuwait"], ["uae", "United Arab Emirates"], ["saudi", "Saudi Arabia"], ["qatar", "Qatar"], ["india", "India"]];
  const tiers: Array<[string, string]> = [["basic", "Essential"], ["pro", "Professional"], ["elite", "Executive"]];
  return regions.flatMap(([code, name]) => {
    const file = join(ROOT, "src", "lib", "data", code, "pricing.json");
    if (!existsSync(file)) return [];
    const cv = JSON.parse(readFileSync(file, "utf8"))["cv-writing"] as Record<string, { price: number; currency: string }> | undefined;
    if (!cv) return [];
    const fmt = (t: { price: number; currency: string }) => (t.currency === "INR" ? `INR ${t.price.toLocaleString("en-US")}` : `${t.price} ${t.currency}`);
    return [`- ${name}: ${tiers.filter(([k]) => cv[k]).map(([k, n]) => `${n} ${fmt(cv[k])}`).join(", ")} (${SITE}/${code}/pricing)`];
  });
}

type SitemapEntry = { loc: string; lastmod?: string; changefreq?: string; priority?: string };
type AppPage = SitemapEntry & { title: string; description: string };

const REGION_SECTIONS: Array<[string, string]> = [
  ["kuwait", "Kuwait"], ["uae", "United Arab Emirates"], ["saudi", "Saudi Arabia"], ["qatar", "Qatar"],
  ["india", "India"], ["bahrain", "Bahrain"], ["oman", "Oman"],
];

/** "About BrandMyProfile: Human CV Support | Kuwait" → "About BrandMyProfile: Human CV Support"; a title that starts with the brand stays whole. */
const pageName = (title: string) => (title.startsWith("BrandMyProfile") ? title : title.split(" | ")[0]);

/**
 * llms.txt: the hand-written summary of the business, live prices, then every page in the
 * sitemap by name (app pages by region, then the guides by topic), so an AI assistant can
 * find the right page without crawling.
 */
function llms(groups: Group[], byGroup: Map<string, Guide[]>, app: AppPage[]): string {
  const intro = readFileSync(join(ROOT, "tools", "llms-intro.md"), "utf8").trimEnd();
  const link = (name: string, url: string, description: string) => `- [${name}](${url}): ${description}`;
  const regionOf = (p: AppPage) => new URL(p.loc).pathname.split("/")[1];
  const known = new Set(REGION_SECTIONS.map(([code]) => code));
  const appSections = [
    ...REGION_SECTIONS.map(([code, name]): [string, AppPage[]] => [name, app.filter((p) => regionOf(p) === code)]),
    ["Other pages", app.filter((p) => !known.has(regionOf(p)))] as [string, AppPage[]],
  ]
    .filter(([, pages]) => pages.length)
    .map(([name, pages]) => `### ${name}\n\n${pages.map((p) => link(pageName(p.title), p.loc, p.description)).join("\n")}`)
    .join("\n\n");
  const guideSections = groups
    .filter((g) => byGroup.get(g.slug)?.length)
    .map((g) => `### ${g.title}\n\n${byGroup.get(g.slug)!.map((s) => link(s.title, `${SITE}/${s.slug}`, s.description)).join("\n")}`)
    .join("\n\n");
  return `${intro}

## CV writing package prices (generated from the live pricing data)

${priceLines().join("\n")}
- Bahrain and Oman: pricing confirmed after a free CV review (${SITE}/bahrain/contact, ${SITE}/oman/contact)

## Pages

${appSections}

## Career guides

${link("All career guides", `${SITE}/guides`, "Every guide below, grouped by topic.")}

${guideSections}
`;
}

function sitemap(entries: SitemapEntry[]): string {
  const body = entries
    .map((e) => ["  <url>", `    <loc>${xml(e.loc)}</loc>`, e.lastmod && `    <lastmod>${xml(e.lastmod)}</lastmod>`, e.changefreq && `    <changefreq>${xml(e.changefreq)}</changefreq>`, e.priority && `    <priority>${xml(e.priority)}</priority>`, "  </url>"].filter(Boolean).join("\n"))
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

// ---------- main ----------

function main() {
  const { groups, guides } = readList();
  const groupOf = new Map(groups.map((g) => [g.slug, g]));
  const byGroup = new Map<string, Guide[]>();
  for (const g of guides) byGroup.set(g.group, [...(byGroup.get(g.group) ?? []), g]);
  const docs = guides.map(readDoc);

  // Guide pages an earlier run wrote (they carry the template's generator tag) for guides that
  // are gone or renamed: remove them and their images.
  const current = new Set(guides.map((g) => g.slug));
  const previous = readdirSync(PUBLIC)
    .filter((f) => f.endsWith(".html") && f !== "guides.html" && readFileSync(join(PUBLIC, f), "utf8").includes(GENERATOR_TAG))
    .map((f) => f.slice(0, -5));
  for (const slug of previous.filter((s) => !current.has(s))) {
    rmSync(join(PUBLIC, `${slug}.html`), { force: true });
    rmSync(join(PUBLIC, slug), { recursive: true, force: true });
  }

  const written: string[] = [];
  const write = (rel: string, content: string) => {
    writeFileSync(join(PUBLIC, rel), content, "utf8");
    written.push(rel);
  };
  for (const d of docs) {
    write(`${d.slug}.html`, guidePage(d, groupOf.get(d.group)!, byGroup.get(d.group)!));
    rmSync(join(PUBLIC, d.slug), { recursive: true, force: true });
    for (const img of d.images) {
      mkdirSync(join(PUBLIC, d.slug), { recursive: true });
      copyFileSync(join(BLOG, d.slug, img), join(PUBLIC, d.slug, img));
      written.push(`${d.slug}/${img}`);
    }
  }
  write("guides.html", guidesPage(groups, byGroup));
  write("robots.txt", robots);
  // llms.txt lists every page, so it needs the app pages: it is written to dist/ only, below.
  rmSync(join(PUBLIC, "llms.txt"), { force: true });
  console.log(`public/: ${docs.length} guides, ${docs.reduce((n, d) => n + d.images.length, 0)} images, guides.html, robots.txt`);

  // After `vite build` + generate-static-pages: put the same files in dist and write the full sitemap.
  const appPages = join(DIST, "app-pages.json");
  if (!existsSync(appPages)) {
    console.log("dist/app-pages.json not found: sitemap.xml and llms.txt not written (they are written during `npm run build`)");
    return;
  }
  for (const slug of previous.filter((s) => !current.has(s))) {
    rmSync(join(DIST, `${slug}.html`), { force: true });
    rmSync(join(DIST, slug), { recursive: true, force: true });
  }
  for (const rel of written) {
    mkdirSync(dirname(join(DIST, rel)), { recursive: true });
    copyFileSync(join(PUBLIC, rel), join(DIST, rel));
  }
  const app = (JSON.parse(readFileSync(appPages, "utf8")) as AppPage[]).filter((e) => !/\/blog(\/|$)/.test(new URL(e.loc).pathname));
  const newest = docs.map((d) => d.date).sort().at(-1);
  const entries: SitemapEntry[] = [
    ...app,
    { loc: `${SITE}/guides`, lastmod: newest, changefreq: "weekly", priority: "0.9" },
    ...docs.map((d) => ({ loc: `${SITE}/${d.slug}`, lastmod: d.date, changefreq: "monthly", priority: "0.7" })),
  ];
  const locs = entries.map((e) => e.loc);
  if (new Set(locs).size !== locs.length) fail("sitemap: a URL is listed twice");
  writeFileSync(join(DIST, "sitemap.xml"), sitemap(entries), "utf8");
  writeFileSync(join(DIST, "llms.txt"), llms(groups, byGroup, app), "utf8");
  rmSync(appPages);
  console.log(`dist/: copied ${written.length} files, sitemap.xml with ${entries.length} URLs and llms.txt (${app.length} app pages, ${docs.length + 1} guide pages)`);
}

try {
  main();
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
