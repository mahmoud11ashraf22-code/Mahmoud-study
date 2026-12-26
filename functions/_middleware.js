// MAHMOUD STUDY — edge SEO layer.
// Adds the meta that static exam pages are missing (Open Graph, Twitter card,
// canonical, schema.org structured data) without touching the page bodies.
// Everything is additive: existing tags win, and any failure falls back to the
// original response untouched.

const ORIGIN = "https://mahmoud-study.pages.dev";
const SITE = "MAHMOUD STUDY";
const LOGO = ORIGIN + "/icon-512.png";

const NOINDEX = [/^\/preview\//, /^\/sbtest\//, /^\/(?:[0-9]+-zz-test|11-tofas-arabic-js|5-zz-test|google[0-9a-f]+)/i];

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function strip(s) {
  return String(s).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
function has(head, needle) {
  return head.indexOf(needle) !== -1;
}
function one(html, re) {
  const m = html.match(re);
  return m ? strip(m[1]) : "";
}
function clip(s, n) {
  s = strip(s);
  if (s.length <= n) return s;
  const cut = s.slice(0, n);
  const sp = cut.lastIndexOf(" ");
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).trim();
}

export function enhance(html, pathname) {
  const headEnd = html.search(/<\/head>/i);
  if (headEnd === -1) return html;

  let head = html.slice(0, headEnd);
  const rest = html.slice(headEnd);

  // stale github.io origin inside the head (og:url / og:image / canonical)
  head = head.replace(/https:\/\/mahmoud11ashraf22-code\.github\.io\/Mahmoud-study/gi, ORIGIN);

  const slug = pathname.replace(/^\/+/, "").replace(/\.html$/i, "");
  const canonical = ORIGIN + "/" + slug;

  const title = one(head, /<title>([\s\S]*?)<\/title>/i) || SITE;
  let desc = one(head, /<meta[^>]+name=["']description["'][^>]*content=["']([\s\S]*?)["']/i);
  const h1 = one(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const sub = one(html, /<p[^>]+class=["']sub["'][^>]*>([\s\S]*?)<\/p>/i);
  const qCount = (html.match(/"q"\s*:/g) || []).length;

  if (!desc) {
    let base = h1 || title;
    if (sub && sub !== base) base = base + " - " + sub;
    base = base.replace(/[\s|·\-—]+$/, "");
    if (base.length > 96) {
      let cut = -1;
      [" | ", " - ", " · "].forEach(function (sep) {
        const i = base.indexOf(sep);
        if (i > 40 && i < 96 && i > cut) cut = i;
      });
      base = cut > 0 ? base.slice(0, cut) : clip(base, 96);
    }
    desc = clip(base + ". امتحان تفاعلي بتصحيح فوري وشرح لكل سؤال على منصة " + SITE + ".", 158);
  }

  const isExam = qCount > 0;
  const noindex = NOINDEX.some(function (re) { return re.test(pathname); });
  const isHome = slug === "" || slug === "index";

  const add = [];

  if (!noindex) {
    if (!has(head, 'rel="canonical"') && !has(head, "rel='canonical'")) {
      add.push('<link rel="canonical" href="' + canonical + '">');
    }
    add.push('<link rel="alternate" hreflang="ar" href="' + canonical + '">');
    if (!has(head, 'name="robots"')) {
      add.push('<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">');
    }
    if (!has(head, 'name="description"') && !has(head, "name='description'")) {
      add.push('<meta name="description" content="' + esc(desc) + '">');
    }
    if (!has(head, 'property="og:title"') && !has(head, "property='og:title'")) {
      add.push('<meta property="og:title" content="' + esc(title) + '">');
    }
    if (!has(head, 'property="og:description"') && !has(head, "property='og:description'")) {
      add.push('<meta property="og:description" content="' + esc(desc) + '">');
    }
    if (!has(head, 'property="og:url"') && !has(head, "property='og:url'")) {
      add.push('<meta property="og:url" content="' + canonical + '">');
    }
    if (!has(head, 'property="og:image"') && !has(head, "property='og:image'")) {
      add.push('<meta property="og:image" content="' + LOGO + '">');
      add.push('<meta property="og:image:width" content="512">');
      add.push('<meta property="og:image:height" content="512">');
      add.push('<meta property="og:image:alt" content="' + SITE + '">');
    }
    if (!has(head, 'property="og:site_name"') && !has(head, "property='og:site_name'")) {
      add.push('<meta property="og:site_name" content="' + SITE + '">');
    }
    if (!has(head, 'property="og:locale"') && !has(head, "property='og:locale'")) {
      add.push('<meta property="og:locale" content="ar_AR">');
    }
    if (!has(head, 'property="og:type"') && !has(head, "property='og:type'")) {
      add.push('<meta property="og:type" content="' + (isExam ? "article" : "website") + '">');
    }
    if (!has(head, 'name="twitter:card"') && !has(head, "name='twitter:card'")) {
      add.push('<meta name="twitter:card" content="summary_large_image">');
      add.push('<meta name="twitter:title" content="' + esc(title) + '">');
      add.push('<meta name="twitter:description" content="' + esc(desc) + '">');
      add.push('<meta name="twitter:image" content="' + LOGO + '">');
    }

    const org = {
      "@type": "EducationalOrganization",
      "@id": ORIGIN + "/#org",
      name: SITE,
      url: ORIGIN + "/",
      logo: LOGO
    };
    const graph = [];
    if (isHome) {
      graph.push(org);
      graph.push({
        "@type": "WebSite",
        "@id": ORIGIN + "/#website",
        name: SITE,
        url: ORIGIN + "/",
        inLanguage: "ar",
        publisher: { "@id": ORIGIN + "/#org" }
      });
    }
    if (isExam) {
      graph.push({
        "@type": "Quiz",
        name: title,
        description: desc,
        url: canonical,
        inLanguage: "ar",
        isAccessibleForFree: true,
        numberOfQuestions: qCount,
        educationalLevel: "ثانوية عامة / بكالوريا",
        provider: org
      });
      graph.push({
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: ORIGIN + "/" },
          { "@type": "ListItem", position: 2, name: title, item: canonical }
        ]
      });
    }
    if (graph.length) {
      add.push('<script type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) + "</script>");
    }
  } else if (!has(head, 'name="robots"')) {
    add.push('<meta name="robots" content="noindex,follow">');
  }

  return head + (add.length ? "\n" + add.join("\n") + "\n" : "") + rest;
}

const SHELL_MARK = 'content="#0a0b1e"'; // index.html only: the app shell

const NOT_FOUND = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>الصفحة غير موجودة - MAHMOUD STUDY</title>
<meta name="robots" content="noindex,follow">
<meta name="theme-color" content="#0a0b1e">
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#080a09;color:#f4f7f4;font-family:system-ui,Tahoma,Arial,sans-serif;text-align:center;padding:24px}
.box{max-width:420px}h1{font-size:26px;margin:0 0 10px;color:#f0c45c}p{color:#929d95;line-height:1.9;margin:0 0 22px}
a{display:inline-block;background:#22c879;color:#06120c;text-decoration:none;font-weight:800;padding:12px 26px;border-radius:12px}</style>
</head><body><div class="box"><h1>الصفحة غير موجودة</h1>
<p>الرابط اللي فتحته مش موجود على المنصة. يمكن الرابط اتغيّر أو فيه غلطة في الكتابة.</p>
<a href="/">رجوع للرئيسية</a></div></body></html>`;

export async function onRequest(context) {
  const res = await context.next();
  const ct = res.headers.get("content-type") || "";
  if (context.request.method !== "GET" || ct.indexOf("text/html") === -1) return res;
  let html;
  try {
    html = await res.text();
  } catch (e) {
    return res;
  }
  const path = new URL(context.request.url).pathname;
  // unknown paths were answered with the app shell (soft 404); make them real 404s
  if (path !== "/" && path !== "/index" && path !== "/index.html" && html.indexOf(SHELL_MARK) !== -1) {
    const h404 = new Headers();
    h404.set("content-type", "text/html;charset=UTF-8");
    h404.set("cache-control", "public, max-age=60");
    return new Response(NOT_FOUND, { status: 404, headers: h404 });
  }
  try {
    html = enhance(html, path);
  } catch (e) {
    return new Response(html, { status: res.status, headers: res.headers });
  }
  const h = new Headers(res.headers);
  h.delete("last-modified");
  h.delete("content-length");
  // Bump SEO_TAG whenever this file changes, so browsers revalidate instead of
  // serving HTML injected by an older version of the layer.
  const SEO_TAG = "seo3";
  const base = (res.headers.get("etag") || "").replace(/^W\//, "").replace(/"/g, "");
  const etag = base ? 'W/"' + base + "-" + SEO_TAG + '"' : null;
  h.set("cache-control", "public, max-age=600, stale-while-revalidate=86400");
  if (etag) {
    h.set("etag", etag);
    const inm = context.request.headers.get("if-none-match");
    if (inm && inm === etag) {
      const h304 = new Headers();
      h304.set("etag", etag);
      h304.set("cache-control", "public, max-age=600, stale-while-revalidate=86400");
      return new Response(null, { status: 304, headers: h304 });
    }
  }
  return new Response(html, { status: res.status, headers: h });
}
