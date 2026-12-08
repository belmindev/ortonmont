(function () {
  "use strict";

  // #region Header state and mobile navigation
  const header = document.querySelector("#header");

  function toggleScrolled() {

    if (!header) return;

    if (
      !header.classList.contains("fixed-top") &&
      !header.classList.contains("sticky-top") &&
      !header.classList.contains("scroll-up-sticky")
    ) {
      return;
    }

    document.body.classList.toggle("scrolled", window.scrollY > 100);

  }

  window.addEventListener("load", toggleScrolled);
  document.addEventListener("scroll", toggleScrolled);


  const hamburger = document.querySelector(".hamburger");
  const navMenu = document.querySelector(".navmenu ul");

  if (hamburger && navMenu) {

    function setMobileNavOpen(isOpen) {

      hamburger.classList.toggle("active", isOpen);
      navMenu.classList.toggle("active", isOpen);
      document.body.classList.toggle("mobile-nav-active", isOpen);
      hamburger.setAttribute("aria-expanded", String(isOpen));
      hamburger.setAttribute(
        "aria-label",
        isOpen ? "Zatvori navigaciju" : "Otvori navigaciju"
      );

    }

    hamburger.addEventListener("click", () => {

      setMobileNavOpen(!hamburger.classList.contains("active"));

    });

    document.addEventListener("click", event => {

      if (
        hamburger.classList.contains("active") &&
        event.target instanceof Node &&
        !hamburger.contains(event.target) &&
        !navMenu.contains(event.target)
      ) {
        setMobileNavOpen(false);
      }

    });

    document.querySelectorAll(".navmenu a").forEach(link => {

      link.addEventListener("click", () => {

        setMobileNavOpen(false);

      });

    });

    document.addEventListener("keydown", event => {

      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }

    });

    window.addEventListener("resize", () => {

      if (window.innerWidth >= 1200) {

        setMobileNavOpen(false);

      }

    });

  }

  // #endregion Header state and mobile navigation

  // #region Preloader and scroll-to-top
  window.addEventListener("load", () => {

    document.querySelector("#preloader")?.remove();

  });


  const scrollTop = document.querySelector(".scroll-top");

  function toggleScrollTop() {

    if (!scrollTop) return;

    scrollTop.classList.toggle("active", window.scrollY > 100);

  }

  window.addEventListener("load", toggleScrollTop);
  document.addEventListener("scroll", toggleScrollTop);

  scrollTop?.addEventListener("click", e => {

    e.preventDefault();

    window.scrollTo({

      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth"

    });

  });

  // #endregion Preloader and scroll-to-top

  // #region Scroll animations and sliders
  window.addEventListener("load", () => {

    if (typeof AOS !== "undefined") {

      AOS.init({

        duration: 700,
        easing: "ease-in-out",
        once: true,
        mirror: false

      });

    }

  });


  let servicesSwiper = null;

  function initSwiper() {

    document.querySelectorAll(".init-swiper").forEach(swiperElement => {

      const isGallery = swiperElement.classList.contains("project-gallery__swiper");
      const gallerySlides = isGallery
        ? swiperElement.querySelectorAll(".swiper-slide").length
        : 0;
      const prefersReducedMotion = gallerySlides &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const config = isGallery
        ? {
          loop: true,
          speed: prefersReducedMotion ? 0 : 900,
          effect: "coverflow",
          centeredSlides: true,
          slidesPerView: "auto",
          grabCursor: true,
          watchSlidesProgress: true,
          touchRatio: 1.05,
          touchAngle: 35,
          threshold: 8,
          longSwipesRatio: 0.22,
          longSwipesMs: 200,
          resistanceRatio: 0.75,
          freeMode: {
            enabled: !prefersReducedMotion,
            momentum: true,
            momentumRatio: 0.85,
            momentumVelocityRatio: 0.8,
            sticky: true
          },
          coverflowEffect: {
            rotate: 0,
            stretch: -38,
            depth: 170,
            modifier: 1.15,
            slideShadows: false
          },
          navigation: {
            nextEl: ".project-gallery__next",
            prevEl: ".project-gallery__prev"
          },
          keyboard: {
            enabled: true
          }
        }
        : {
          loop: true,
          speed: 900,
          slidesPerView: 1,
          spaceBetween: 30,
          grabCursor: true,
          pagination: {
            el: ".swiper-pagination",
            clickable: true
          },
          navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev"
          },
          keyboard: {
            enabled: true
          }
        };

      const swiper = new Swiper(swiperElement, config);

      if (swiperElement.classList.contains("services-swiper")) {

        servicesSwiper = swiper;

      }

      if (gallerySlides) {

        const current = swiperElement.querySelector("[data-gallery-current]");
        const total = swiperElement.querySelector("[data-gallery-total]");
        const progress = swiperElement.querySelector("[data-gallery-progress]");
        const progressBar = swiperElement.querySelector(".project-gallery__progress");

        if (total) {
          total.textContent = String(gallerySlides).padStart(2, "0");
        }

        function updateGalleryStatus() {
          const currentSlide = swiper.realIndex + 1;

          if (current) {
            current.textContent = String(currentSlide).padStart(2, "0");
          }

          if (progress) {
            progress.style.width = `${(currentSlide / gallerySlides) * 100}%`;
          }

          if (progressBar) {
            progressBar.setAttribute("aria-valuemax", String(gallerySlides));
            progressBar.setAttribute("aria-valuenow", String(currentSlide));
          }
        }

        swiper.on("realIndexChange", updateGalleryStatus);
        updateGalleryStatus();

      }

    });

  }

  window.addEventListener("load", initSwiper);

  // #endregion Scroll animations and sliders

  // #region Footer service shortcuts
  window.addEventListener("load", () => {

    document
      .querySelectorAll(".footer-links a[data-slide]")
      .forEach(link => {

        link.addEventListener("click", function (e) {

          e.preventDefault();

          const services = document.querySelector("#services");

          if (services) {

            services.scrollIntoView({
              behavior: "smooth",
              block: "start"
            });

          }

          if (!servicesSwiper) return;

          setTimeout(() => {

            servicesSwiper.slideToLoop(
              Number(this.dataset.slide),
              700
            );

          }, 450);

        });

      });

  });

  // #endregion Footer service shortcuts

  // #region Navigation scrollspy
  const navLinks = document.querySelectorAll(".navmenu a");

  function navmenuScrollspy() {

    if (!document.querySelector("#lokacije")) return;

    const position = window.scrollY + 180;

    navLinks.forEach(link => {

      if (!link.hash) return;

      const section = document.querySelector(link.hash);

      if (!section) return;

      if (

        position >= section.offsetTop &&
        position < section.offsetTop + section.offsetHeight

      ) {

        navLinks.forEach(item => {
          item.classList.remove("active");
          item.removeAttribute("aria-current");
        });

        link.classList.add("active");
        link.setAttribute("aria-current", "location");

      }

    });

  }

  window.addEventListener("load", navmenuScrollspy);
  document.addEventListener("scroll", navmenuScrollspy);

  // #endregion Navigation scrollspy

})();

// #region Location page: city SEO and content
function initializeLocationPage() {

  const heading = document.querySelector("#glavni-naslov");

  if (!heading) return;

  const rawSlug = new URLSearchParams(window.location.search).get("grad") || "";
  const citySlug = rawSlug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  const cityName = citySlug
    ? citySlug
      .split("-")
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ")
    : "Bosna i Hercegovina";
  const pageTitle = citySlug
    ? `Montaža čeličnih konstrukcija - ${cityName} | Orton Mont`
    : "Montaža čeličnih konstrukcija širom Bosne i Hercegovine | Orton Mont";
  const locationDescription = citySlug
    ? `u regiji ${cityName} i okolini`
    : "širom Bosne i Hercegovine";
  const description = `Orton Mont izvodi montažu čeličnih konstrukcija, sendvič panela, krovopokrivačke i limarske radove ${locationDescription}. Zatražite besplatnu ponudu.`;
  const canonicalUrl = new URL("https://orton.ba/lokacije.html");

  if (citySlug) {
    canonicalUrl.searchParams.set("grad", citySlug);
  }

  document.title = pageTitle;
  heading.textContent = `Izvođenje radova - ${cityName}`;

  [
    "#malo-ime-grada",
    "#ime-grada-tekst",
    "#ime-grada-lokal",
    "#ime-grada-info",
    "#ime-grada-desno"
  ].forEach(selector => {

    const element = document.querySelector(selector);

    if (element) {
      element.textContent = cityName;
    }

  });

  const descriptionMeta = document.querySelector('meta[name="description"]');

  if (descriptionMeta) {
    descriptionMeta.content = description;
  }

  [
    'meta[property="og:title"]',
    'meta[name="twitter:title"]'
  ].forEach(selector => {

    const meta = document.querySelector(selector);

    if (meta) {
      meta.content = pageTitle;
    }

  });

  [
    'meta[property="og:description"]',
    'meta[name="twitter:description"]'
  ].forEach(selector => {

    const meta = document.querySelector(selector);

    if (meta) {
      meta.content = description;
    }

  });

  [
    'meta[property="og:url"]',
    'meta[name="twitter:url"]'
  ].forEach(selector => {

    const meta = document.querySelector(selector);

    if (meta) {
      meta.content = canonicalUrl.href;
    }

  });

  const canonicalLink = document.querySelector('link[rel="canonical"]');

  if (canonicalLink) {
    canonicalLink.href = canonicalUrl.href;
  }

}

initializeLocationPage();
// #endregion Location page: city SEO and content

// #region Location search
const searchInput = document.getElementById("searchGrad");

if (searchInput) {
  searchInput.addEventListener("input", function() {
    const filter = this.value.toLocaleLowerCase("bs").trim();
    const cards = document.querySelectorAll(".grad-kartica");

    cards.forEach(card => {
      const cityName = card.querySelector(".grad-naziv").textContent.toLocaleLowerCase("bs");
      const isFeatured = card.getAttribute("data-glavni") === "true";

      if (filter.length > 0) {
        if (cityName.includes(filter)) {
          card.classList.remove("grad-sakriven");
          card.style.removeProperty("display");
        } else {
          card.classList.add("grad-sakriven");
        }
      } else if (isFeatured) {
        card.classList.remove("grad-sakriven");
      } else {
        card.classList.add("grad-sakriven");
      }
    });
  });
}
// #endregion Location search