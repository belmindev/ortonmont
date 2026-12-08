"use strict";

const fs = require("fs");
const path = require("path");

const root = __dirname;
const cities = JSON.parse(fs.readFileSync(path.join(root, "data", "gradovi.json"), "utf8"));
const template = fs.readFileSync(
  path.join(root, "templates", "lokacija.template.html"),
  "utf8"
);
const featuredSlugs = new Set([
  "maglaj",
  "zenica",
  "doboj",
  "sarajevo",
  "tuzla",
  "banja-luka",
  "mostar",
  "brcko"
]);

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function assertCityData() {
  if (!Array.isArray(cities) || cities.length === 0) {
    throw new Error("data/gradovi.json mora sadržavati najmanje jednu lokaciju.");
  }

  const slugs = new Set();
  const descriptions = new Set();

  cities.forEach((city, index) => {
    if (
      !city ||
      typeof city.name !== "string" ||
      typeof city.region !== "string" ||
      typeof city.description !== "string" ||
      typeof city.slug !== "string" ||
      !city.name.trim() ||
      !city.region.trim() ||
      !city.description.trim() ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(city.slug)
    ) {
      throw new Error(`Neispravan zapis lokacije na poziciji ${index + 1}.`);
    }

    if (slugs.has(city.slug)) {
      throw new Error(`Dupli slug lokacije: ${city.slug}`);
    }

    if (descriptions.has(city.description)) {
      throw new Error(`Opis lokacije mora biti jedinstven: ${city.name}`);
    }

    slugs.add(city.slug);
    descriptions.add(city.description);
  });
}

function renderLocalContent(city) {
  const name = escapeHtml(city.name);
  const region = escapeHtml(city.region);
  const description = escapeHtml(city.description);

  return `        <!-- Section: Regional services and quote -->
        <section class="about section py-5" aria-labelledby="location-about-title">
            <div class="container">
                <div class="row align-items-center g-5">
                    <div class="col-lg-7" data-aos="fade-right">
                        <span class="section-badge">${region}</span>
                        <h2 id="location-about-title" class="about-title mb-4">Montaža hala i čeličnih konstrukcija — ${name}</h2>
                        <p class="about-text">${description}</p>
                        <p class="about-text mb-0">Orton Mont pruža stručnu podršku za projekte u ovoj regiji te montažu čeličnih konstrukcija, krovnih i zidnih sendvič panela i građevinsku limariju. Radove usklađujemo s namjenom objekta i tehničkom dokumentacijom.</p>
                    </div>

                    <div class="col-lg-5" data-aos="fade-left">
                        <aside class="location-operations" aria-labelledby="location-operations-title">
                            <h3 id="location-operations-title" class="location-operations__title">Orton Mont Operativa</h3>
                            <div class="location-detail">
                                <span class="location-detail__icon" aria-hidden="true"><i class="bi bi-geo-alt-fill"></i></span>
                                <div><h4>Dostupnost</h4><p>${name} i okolna regija</p></div>
                            </div>
                            <div class="location-detail">
                                <span class="location-detail__icon" aria-hidden="true"><i class="bi bi-clock-history"></i></span>
                                <div><h4>Izlazak na teren</h4><p>Po dogovoru, u najkraćem mogućem roku.</p></div>
                            </div>
                            <div class="location-detail">
                                <span class="location-detail__icon" aria-hidden="true"><i class="bi bi-telephone-fill"></i></span>
                                <div><h4>Kontakt za upite</h4><p><a href="tel:+387644091533">+387 64 409 1533</a></p><p><a href="mailto:info@orton.ba">info@orton.ba</a></p></div>
                            </div>
                            <p class="location-operations__note"><i class="bi bi-shield-check" aria-hidden="true"></i> Sva oprema i materijali posjeduju potrebne ateste i certifikate kvaliteta.</p>
                        </aside>
                    </div>
                </div>
            </div>
        </section>`;
}

function renderLocationPage(city) {
  const title = `Montaža čeličnih konstrukcija | ${city.name} | Orton Mont`;
  const description = city.description;
  const canonical = `https://orton.ba/lokacije/${city.slug}/`;
  const intro = `Orton Mont izvodi montažu čeličnih konstrukcija, čeličnih hala i sendvič panela. Lokacija: ${city.name}, Regija: ${city.region}.`;
  const replacements = {
    "{{TITLE}}": escapeHtml(title),
    "{{DESCRIPTION}}": escapeHtml(description),
    "{{CANONICAL}}": canonical,
    "{{H1}}": escapeHtml(`Montaža čeličnih konstrukcija — ${city.name}`),
    "{{INTRO}}": escapeHtml(intro),
    "{{LOCAL_CONTENT}}": renderLocalContent(city)
  };
  let html = template;

  Object.keys(replacements).forEach(placeholder => {
    if (!html.includes(placeholder)) {
      throw new Error(`Nedostaje placeholder ${placeholder} u predlošku lokacije.`);
    }
    html = html.split(placeholder).join(replacements[placeholder]);
  });

  if (/\{\{[A-Z_]+\}\}/.test(html)) {
    throw new Error(`Predložak sadrži nerazriješen placeholder za ${city.name}.`);
  }

  return html;
}

function renderLocationCards() {
  return cities.map(city => {
    const featured = featuredSlugs.has(city.slug);
    const classes = `col-6 col-md-4 col-lg-3 grad-kartica${featured ? "" : " grad-sakriven"}`;
    const featuredAttribute = featured ? ' data-glavni="true"' : "";

    return `            <div class="${classes}"${featuredAttribute}>
                <a href="/lokacije/${city.slug}/" class="text-decoration-none">
                    <div class="lokacija-box"><span class="pin-icon" aria-hidden="true">📍</span><span class="grad-naziv">${escapeHtml(city.name)}</span></div>
                </a>
            </div>`;
  }).join("\n");
}

function updateHomePage() {
  const indexPath = path.join(root, "index.html");
  let html = fs.readFileSync(indexPath, "utf8");
  const startMarker = "<!-- LOCATION_CARDS_START -->";
  const endMarker = "<!-- LOCATION_CARDS_END -->";
  const gridIndex = html.indexOf('id="lokacijeGrid"');
  const startIndex = html.indexOf(startMarker);
  const endIndex = html.indexOf(endMarker);

  if (
    gridIndex === -1 ||
    startIndex === -1 ||
    endIndex === -1 ||
    startIndex >= endIndex ||
    gridIndex >= startIndex ||
    html.indexOf(startMarker, startIndex + startMarker.length) !== -1 ||
    html.indexOf(endMarker, endIndex + endMarker.length) !== -1
  ) {
    throw new Error("Nije pronađen jedinstveni blok kartica unutar #lokacijeGrid.");
  }

  html = `${html.slice(0, startIndex + startMarker.length)}\n${renderLocationCards()}\n            ${html.slice(endIndex)}`;
  fs.writeFileSync(indexPath, html, "utf8");
}

function writeSitemap() {
  const locations = [
    "https://orton.ba/",
    ...cities.map(city => `https://orton.ba/lokacije/${city.slug}/`)
  ];
  const entries = locations.map(url => `  <url>\n    <loc>${url}</loc>\n  </url>`).join("\n");
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

  fs.writeFileSync(path.join(root, "sitemap.xml"), sitemap, "utf8");
}

function build() {
  assertCityData();

  cities.forEach(city => {
    const outputDirectory = path.join(root, "lokacije", city.slug);
    fs.mkdirSync(outputDirectory, { recursive: true });
    fs.writeFileSync(
      path.join(outputDirectory, "index.html"),
      renderLocationPage(city),
      "utf8"
    );
  });

  updateHomePage();
  writeSitemap();
  console.log(`Generisano ${cities.length} stranica lokacija, kartice i sitemap.xml.`);
}

build();
