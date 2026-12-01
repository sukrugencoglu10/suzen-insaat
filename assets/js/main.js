// ===================================
// SÜZEN İNŞAAT - MAIN JAVASCRIPT
// ===================================



// === HERO ACCORDION PANELS ===
// Global olarak erişilebilir — dinamik içerik sonrası da çağrılabilir
window.initHeroAccordion = function () {
  const accordion = document.getElementById("heroAccordion");
  if (!accordion) return;

  const panels = accordion.querySelectorAll(".accordion-panel");
  if (!panels.length) return;

  // Önceki timer varsa temizle
  if (accordion._autoTimer) clearInterval(accordion._autoTimer);

  const isMobile = window.matchMedia("(max-width: 900px)").matches;

  // === MOBİL: yatay kaydırmalı (swipe) slider + nokta göstergesi ===
  if (isMobile) {
    let dots = accordion.parentElement.querySelector(".hero-slider-dots");
    if (!dots) {
      dots = document.createElement("div");
      dots.className = "hero-slider-dots";
      panels.forEach((_, i) => {
        const b = document.createElement("button");
        b.className = "dot" + (i === 0 ? " active" : "");
        b.type = "button";
        b.setAttribute("aria-label", "Slayt " + (i + 1));
        b.addEventListener("click", () => {
          accordion.scrollTo({ left: i * accordion.clientWidth, behavior: "smooth" });
        });
        dots.appendChild(b);
      });
      accordion.insertAdjacentElement("afterend", dots);
    }
    const dotEls = dots.querySelectorAll(".dot");

    let current = 0;
    let paused = false;
    let scrollRaf;

    accordion.addEventListener(
      "scroll",
      () => {
        if (scrollRaf) cancelAnimationFrame(scrollRaf);
        scrollRaf = requestAnimationFrame(() => {
          const idx = Math.round(accordion.scrollLeft / accordion.clientWidth);
          if (idx !== current) {
            current = idx;
            dotEls.forEach((d, i) => d.classList.toggle("active", i === current));
          }
        });
      },
      { passive: true }
    );

    // Kullanıcı dokununca otomatik geçişi kısa süre duraklat
    accordion.addEventListener(
      "touchstart",
      () => {
        paused = true;
        clearTimeout(accordion._resumeT);
        accordion._resumeT = setTimeout(() => { paused = false; }, 4000);
      },
      { passive: true }
    );

    accordion._autoTimer = setInterval(() => {
      if (paused) return;
      const next = (current + 1) % panels.length;
      accordion.scrollTo({ left: next * accordion.clientWidth, behavior: "smooth" });
    }, 3500);
    return;
  }

  // === MASAÜSTÜ: mevcut akordeon davranışı ===
  let currentIndex = 0;
  let isHovering = false;

  function activatePanel(index) {
    panels.forEach((p) => p.classList.remove("active"));
    panels[index].classList.add("active");
    currentIndex = index;
  }

  panels.forEach((panel, index) => {
    panel.addEventListener("mouseenter", function () {
      isHovering = true;
      clearInterval(accordion._autoTimer);
      activatePanel(index);
    });
  });

  accordion.addEventListener("mouseleave", function () {
    isHovering = false;
    startAuto();
  });

  function startAuto() {
    clearInterval(accordion._autoTimer);
    accordion._autoTimer = setInterval(() => {
      if (!isHovering) {
        currentIndex = (currentIndex + 1) % panels.length;
        activatePanel(currentIndex);
      }
    }, 3500);
  }

  setTimeout(startAuto, 6000);
};

document.addEventListener("DOMContentLoaded", function () {
  window.initHeroAccordion();
});

// === LOGO TOUCH HOVER AND DOUBLE CLICK ADMIN (mobile) ===
document.addEventListener("DOMContentLoaded", function () {
  const logoLink = document.querySelector(".logo-link");
  if (logoLink && window.matchMedia("(max-width: 1100px)").matches) {
    let timeout;
    let lastTap = 0;
    
    logoLink.addEventListener("touchstart", function (e) {
      // Touch hover logic
      logoLink.classList.add("touch-hover");
      clearTimeout(timeout);
      timeout = setTimeout(() => logoLink.classList.remove("touch-hover"), 2000);
    }, { passive: true });

    // Double tap admin login
    logoLink.addEventListener("touchend", function (e) {
      const currentTime = new Date().getTime();
      const tapLength = currentTime - lastTap;
      
      if (tapLength < 500 && tapLength > 0) {
        window.location.href = "admin.html";
      }
      lastTap = currentTime;
    });

    // Support double click as well (desktop testing in mobile mode etc.)
    logoLink.addEventListener("dblclick", function(e) {
      window.location.href = "admin.html";
    });
  }
});

// === MOBILE MENU TOGGLE ===
document.addEventListener("DOMContentLoaded", function () {
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector(".nav-menu");

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      this.classList.toggle("active");
      navMenu.classList.toggle("active");
    });
  }

  // Close mobile menu when clicking outside
  document.addEventListener("click", function (event) {
    if (
      !event.target.closest(".nav") &&
      navMenu &&
      navMenu.classList.contains("active")
    ) {
      menuToggle.classList.remove("active");
      navMenu.classList.remove("active");
    }
  });

  // Close mobile menu when clicking a link
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach((link) => {
    link.addEventListener("click", function () {
      if (navMenu.classList.contains("active")) {
        menuToggle.classList.remove("active");
        navMenu.classList.remove("active");
      }
    });
  });

});

// === STICKY HEADER ON SCROLL ===
(function () {
  const header = document.querySelector(".header");
  if (!header) return;
  let ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle("scrolled", window.scrollY > 50);
        ticking = false;
      });
    }
  }, { passive: true });
})();

// === SMOOTH SCROLL FOR ANCHOR LINKS ===
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const href = this.getAttribute("href");
    if (href !== "#") {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) {
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition =
          elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth",
        });
      }
    }
  });
});

// === INTERSECTION OBSERVER FOR ANIMATIONS ===
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver(function (entries) {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = "1";
      entry.target.style.transform = "translateY(0)";
    }
  });
}, observerOptions);

// Observe elements with fade-in animation (no forced reflow on load)

// === FORM VALIDATION ===
function validateForm(formId) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    let isValid = true;
    const requiredFields = form.querySelectorAll("[required]");

    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        isValid = false;
        field.style.borderColor = "var(--red-600)";

        // Remove error styling after user starts typing
        field.addEventListener("input", function () {
          this.style.borderColor = "";
        });
      }
    });

    // Email validation
    const emailField = form.querySelector('input[type="email"]');
    if (emailField && emailField.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailField.value)) {
        isValid = false;
        emailField.style.borderColor = "var(--red-600)";
      }
    }

    if (isValid) {
      // Form is valid, you can submit it
      alert("Form submitted successfully!");
      form.reset();
    } else {
      alert("Please fill in all required fields correctly.");
    }
  });
}

// Initialize form validation if contact form exists
document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("contact-form")) {
    validateForm("contact-form");
  }
});

// === LANGUAGE DETECTION & SWITCHING ===
function detectLanguage() {
  // Check if user has a saved language preference
  const savedLang = localStorage.getItem("preferredLanguage");
  if (savedLang) {
    return savedLang;
  }

  // Detect browser language
  const browserLang = navigator.language || navigator.userLanguage;

  // If browser language is English, return 'en', otherwise default to 'tr'
  if (browserLang.startsWith("en")) {
    return "en";
  }

  return "tr";
}

function switchLanguage(lang) {
  localStorage.setItem("preferredLanguage", lang);

  const currentPath = window.location.pathname;
  const currentPage = currentPath.split("/").pop() || "index.html";
  
  // File name mappings between TR and EN
  const trToEn = {
    "index.html": "index.html",
    "galeri.html": "gallery.html",
    "hakkimizda.html": "corporate.html",
    "kurumsal.html": "corporate.html",
    "iletisim.html": "contact.html"
  };
  
  const enToTr = {
    "index.html": "index.html",
    "gallery.html": "galeri.html",
    "corporate.html": "hakkimizda.html",
    "contact.html": "iletisim.html"
  };

  if (lang === "en") {
    if (!currentPath.includes("/en/")) {
      const enPage = trToEn[currentPage] || "index.html";
      window.location.href = "en/" + enPage;
    }
  } else {
    if (currentPath.includes("/en/")) {
      const trPage = enToTr[currentPage] || "index.html";
      const newPath = currentPath.replace("/en/" + currentPage, "/" + trPage);
      window.location.href = window.location.origin + "/" + trPage;
    }
  }
}

// Auto-redirect disabled to prevent navigation issues
/*
document.addEventListener("DOMContentLoaded", function () {
  const urlParams = new URLSearchParams(window.location.search);
  const langParam = urlParams.get("lang");

  if (!langParam && !localStorage.getItem("preferredLanguage")) {
    const detectedLang = detectLanguage();
    const currentPath = window.location.pathname;

    if (detectedLang === "en" && !currentPath.includes("/en/")) {
      const currentPage = currentPath.split("/").pop() || "index.html";
      window.location.href = "/en/" + currentPage;
    }
  }
});
*/

// === GALLERY LIGHTBOX ===
function initGallery() {
  const galleryImages = document.querySelectorAll(".gallery-item img");

  if (galleryImages.length === 0) return;

  // Create lightbox overlay
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <span class="lightbox-close">&times;</span>
    <img class="lightbox-image" src="" alt="">
    <button class="lightbox-prev">&#10094;</button>
    <button class="lightbox-next">&#10095;</button>
  `;
  document.body.appendChild(lightbox);

  // Add lightbox styles
  const style = document.createElement("style");
  style.textContent = `
    .lightbox {
      display: none;
      position: fixed;
      z-index: 9999;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.95);
      align-items: center;
      justify-content: center;
    }
    .lightbox.active { display: flex; }
    .lightbox-image {
      max-width: 90%;
      max-height: 90%;
      object-fit: contain;
    }
    .lightbox-close {
      position: absolute;
      top: 20px;
      right: 40px;
      font-size: 40px;
      color: white;
      cursor: pointer;
      z-index: 10000;
    }
    .lightbox-prev, .lightbox-next {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      font-size: 30px;
      color: white;
      background: rgba(255, 255, 255, 0.1);
      border: none;
      padding: 20px;
      cursor: pointer;
      transition: background 0.3s;
    }
    .lightbox-prev:hover, .lightbox-next:hover {
      background: rgba(255, 255, 255, 0.2);
    }
    .lightbox-prev { left: 20px; }
    .lightbox-next { right: 20px; }
  `;
  document.head.appendChild(style);

  let currentIndex = 0;
  const images = Array.from(galleryImages);

  function showImage(index) {
    const lightboxImage = lightbox.querySelector(".lightbox-image");
    lightboxImage.src = images[index].src;
    currentIndex = index;
  }

  // Click on gallery image
  galleryImages.forEach((img, index) => {
    img.style.cursor = "pointer";
    img.addEventListener("click", function () {
      lightbox.classList.add("active");
      showImage(index);
    });
  });

  // Close lightbox
  lightbox
    .querySelector(".lightbox-close")
    .addEventListener("click", function () {
      lightbox.classList.remove("active");
    });

  // Previous image
  lightbox
    .querySelector(".lightbox-prev")
    .addEventListener("click", function () {
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      showImage(currentIndex);
    });

  // Next image
  lightbox
    .querySelector(".lightbox-next")
    .addEventListener("click", function () {
      currentIndex = (currentIndex + 1) % images.length;
      showImage(currentIndex);
    });

  // Close on background click
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) {
      lightbox.classList.remove("active");
    }
  });

  // Keyboard navigation
  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("active")) return;

    if (e.key === "Escape") {
      lightbox.classList.remove("active");
    } else if (e.key === "ArrowLeft") {
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      showImage(currentIndex);
    } else if (e.key === "ArrowRight") {
      currentIndex = (currentIndex + 1) % images.length;
      showImage(currentIndex);
    }
  });
}

// Initialize gallery if gallery items exist
document.addEventListener("DOMContentLoaded", function () {
  if (document.querySelector(".gallery-item")) {
    initGallery();
  }
});

// === ACTIVE NAV LINK HIGHLIGHTING ===
// === ACTIVE NAV LINK HIGHLIGHTING ===
document.addEventListener("DOMContentLoaded", function () {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll(".nav-link");

  // Remove all active classes first
  navLinks.forEach((link) => link.classList.remove("active"));

  navLinks.forEach((link) => {
    // Get the path from the link href
    try {
      const linkUrl = new URL(link.href, window.location.origin);
      const linkPath = linkUrl.pathname;
      
      // Check for exact match or index.html match
      // Also ensure we don't accidentally highlight links with hashes as active page unless it's the exact page
      if (
        (currentPath === linkPath) ||
        (currentPath.endsWith("/") && linkPath.endsWith("index.html")) ||
        (currentPath.endsWith("index.html") && linkPath.endsWith("/"))
      ) {
        // Don't add active class to hash links on the same page unless we are strictly matching path
        if (!link.getAttribute('href').startsWith('#')) {
             link.classList.add("active");
        }
      }
    } catch (e) {
      console.error("Error parsing link URL:", e);
    }
  });
});

// === SCROLL SPY FOR SECTION HIGHLIGHTING ===
window.addEventListener('scroll', function() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const currentPath = window.location.pathname;
  const isHomePage = currentPath === '/' || currentPath.endsWith('index.html');
  
  let currentSection = '';
  const scrollPosition = window.scrollY + 150; // Offset for header
  
  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    
    if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
      currentSection = section.getAttribute('id');
    }
  });
  
  // If we found a section we're in, update nav links
  if (currentSection || scrollPosition < 200) {
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      const linkUrl = new URL(link.href, window.location.origin);
      const isInternalLink = href.startsWith('#');
      const isSamePageLink = linkUrl.pathname === currentPath;

      // Rule 1: Clear the link first unless it's a page link on a different page
      // But actually, we want to BE CAREFUL. 
      // Simplified approach:
      
      link.classList.remove('active');

      // Rule A: Current section match
      if (currentSection && href === '#' + currentSection) {
        link.classList.add('active');
      }
      // Rule B: HomePage at top
      else if (isHomePage && scrollPosition < 200 && (href === 'index.html' || href.endsWith('index.html') || href === '#')) {
        link.classList.add('active');
      }
      // Rule C: Page match (for standalone pages like iletisim.html)
      // Only do this if we AREN'T currently in a specific section that overlaps
      else if (!currentSection && isSamePageLink && !isInternalLink) {
          link.classList.add('active');
      }
    });
  }
});


// === COUNTER ANIMATION ===
function animateCounters() {
  const stats = document.querySelectorAll('.stat-number');
  const duration = 2000; // 2 seconds

  stats.forEach(counter => {
    const target = +counter.getAttribute('data-target');
    const start = 0;
    const startTime = performance.now();

    const updateCount = (currentTime) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      
      const currentCount = Math.floor(easeProgress * target);
      counter.innerText = currentCount + (counter.getAttribute('data-suffix') || "");
      
      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        counter.innerText = target + (counter.getAttribute('data-suffix') || "");
      }
    };
    requestAnimationFrame(updateCount);
  });
}

// Observe stats section
document.addEventListener('DOMContentLoaded', () => {
  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animateCounters();
        observer.disconnect();
      }
    }, { threshold: 0.2 });
    observer.observe(statsSection);

  }
});

// === APP-STYLE MOBILE BOTTOM NAVIGATION ===
// Alt sabit bar'ı, sitedeki tüm sayfalarda 4 sekmeli app-tarzı gezinmeye çevirir.
document.addEventListener("DOMContentLoaded", function () {
  const bar = document.querySelector(".mobile-bottom-bar");
  if (!bar) return;

  const icons = {
    home:
      '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    grid:
      '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    building:
      '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="10" height="18"/><path d="M14 8h6v13h-6"/><path d="M7 7h.01M7 11h.01M7 15h.01"/></svg>',
    pin:
      '<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-7.2-7-12a7 7 0 1114 0c0 4.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    whatsapp:
      '<svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
  };

  const pathname = window.location.pathname;
  const isEn = pathname.indexOf("/en/") !== -1;
  const file = pathname.split("/").filter(Boolean).pop() || "index.html";
  const inHizmetler =
    pathname.indexOf("/hizmetler/") !== -1 || file === "hizmetler.html";
  const mapsHref = "https://maps.app.goo.gl/f9twghMtnYGKgav76";
  const waHref =
    "https://wa.me/905324052877?text=" +
    encodeURIComponent("Merhaba, hizmetleriniz hakkında bilgi almak istiyorum.");

  const leftTabs = isEn
    ? [
        { href: "/en/index.html", label: "Home", icon: "home", active: file === "index.html" && isEn },
        { href: "/en/index.html#services", label: "Services", icon: "grid", active: false },
      ]
    : [
        { href: "/index.html", label: "Ana Sayfa", icon: "home", active: file === "index.html" && !isEn },
        { href: "/hizmetler.html", label: "Hizmetler", icon: "grid", active: inHizmetler },
      ];

  const rightTabs = isEn
    ? [
        { href: "/en/gallery.html", label: "Gallery", icon: "building", active: file === "gallery.html" },
        { href: mapsHref, label: "Directions", icon: "pin", active: false, external: true },
      ]
    : [
        { href: "/projeler.html", label: "Projeler", icon: "building", active: file === "projeler.html" },
        { href: mapsHref, label: "Yol Tarifi", icon: "pin", active: false, external: true },
      ];

  function renderTab(t) {
    const ext = t.external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return (
      '<a href="' + t.href + '" class="bottom-bar-btn' + (t.active ? " active" : "") + '"' + ext + ">" +
      icons[t.icon] +
      "<span>" + t.label + "</span></a>"
    );
  }

  bar.innerHTML =
    leftTabs.map(renderTab).join("") +
    '<a href="' + waHref + '" class="bottom-bar-center" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ile iletişime geç">' +
    icons.whatsapp +
    "</a>" +
    rightTabs.map(renderTab).join("");
});

// === LAZY GOOGLE MAPS FACADE ===
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.map-facade[data-src]').forEach(function (facade) {
    const btn = facade.querySelector('.map-load-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      const iframe = document.createElement('iframe');
      iframe.src = facade.dataset.src;
      iframe.width = '100%';
      iframe.height = facade.dataset.height || '400';
      iframe.style.border = '0';
      iframe.style.display = 'block';
      iframe.allowFullscreen = true;
      iframe.loading = 'lazy';
      iframe.title = facade.dataset.title || 'Süzen İnşaat Konum';
      facade.replaceWith(iframe);
    });
  });
});
