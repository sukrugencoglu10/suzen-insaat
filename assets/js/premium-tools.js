/* ===================================================================
   SÜZEN İNŞAAT — Premium İnteraktif Modüller
   1) İzometrik Çatı & Yalıtım Katman Görselleştirici
   2) 3 Adımlı Yalıtım & Teklif Hesaplayıcı
   3) Termal Öncesi / Sonrası Slider
   =================================================================== */
(function () {
  "use strict";

  const WHATSAPP_NO = "905324052877"; // Süzen İnşaat WhatsApp

  /* ============================================================
     1) İZOMETRİK KATMAN GÖRSELLEŞTİRİCİ
     ============================================================ */
  const LAYERS = [
    { no: 1, name: "Kaplama (Kiremit / Metal Panel)", color: "#b23b3b",
      desc: "Çatının en dış katmanı; yağmur, kar, rüzgâr ve UV'ye karşı ilk bariyer. Binanın estetik görünümünü de bu katman belirler." },
    { no: 2, name: "Su Yalıtım Membranı", color: "#3a4657",
      desc: "Kaplamanın altından sızabilecek suyu durduran, buhar geçirgen (nefes alan) su geçirmez örtü. Çatıyı sızıntıya karşı güvence altına alır." },
    { no: 3, name: "Havalandırmalı Çıta (Kontrlata)", color: "#b8894e",
      desc: "Kaplama ile yalıtım arasında hava boşluğu bırakır. Bu boşluk nemi tahliye ederek yoğuşmayı ve küflenmeyi önler." },
    { no: 4, name: "Isı Yalıtım Levhası (XPS / Taşyünü)", color: "#e6c15a",
      desc: "Sistemin kalbi: ısı kaybını ve kazancını en aza indirir. Kışın sıcak, yazın serin bir iç mekân sağlayıp enerji faturasını düşürür." },
    { no: 5, name: "Buhar Dengeleyici", color: "#4a7fb0",
      desc: "İç mekândan gelen su buharını kontrol eder; yalıtım levhasının ıslanıp performans kaybetmesini engeller." },
    { no: 6, name: "Taşıyıcı Konstrüksiyon (OSB / Beton)", color: "#8a9099",
      desc: "Tüm sistemi taşıyan yapısal zemin. Ahşap makas + OSB ya da betonarme döşeme olarak uygulanabilir." }
  ];

  const isoStack = document.getElementById("isoStack");
  const layerList = document.getElementById("layerList");

  function zFor(no, exploded) {
    // Katmanları merkez etrafında simetrik aç: üst katmanlar yukarı, alt
    // katmanlar aşağı kayar. Böylece açıldığında yukarı taşıp toolbar'ı örtmez.
    const gap = exploded ? 42 : 13;
    const mid = (LAYERS.length + 1) / 2; // 3.5
    return (mid - no) * gap;
  }

  function buildLayers() {
    if (!isoStack || !layerList) return;
    LAYERS.forEach((L) => {
      const el = document.createElement("div");
      el.className = "iso-layer";
      el.dataset.no = L.no;
      el.style.background = L.color;
      el.style.setProperty("--z", zFor(L.no, false) + "px");
      el.addEventListener("click", () => selectLayer(L.no));
      isoStack.appendChild(el);

      const li = document.createElement("li");
      li.dataset.no = L.no;
      li.innerHTML =
        '<span class="ll-no">' + L.no + '</span>' +
        '<span class="layer-swatch" style="background:' + L.color + '"></span>' +
        '<span class="ll-name">' + L.name + '</span>';
      li.addEventListener("click", () => selectLayer(L.no));
      li.addEventListener("mouseenter", () => selectLayer(L.no));
      layerList.appendChild(li);
    });
  }

  function selectLayer(no) {
    const L = LAYERS.find((x) => x.no === no);
    if (!L) return;
    isoStack.classList.add("dim");
    isoStack.querySelectorAll(".iso-layer").forEach((el) =>
      el.classList.toggle("active", +el.dataset.no === no));
    layerList.querySelectorAll("li").forEach((li) =>
      li.classList.toggle("active", +li.dataset.no === no));
    setText("layerDetailNo", L.no);
    setText("layerDetailTitle", L.name);
    setText("layerDetailDesc", L.desc);
  }

  let exploded = false;
  function applyExplode() {
    isoStack.querySelectorAll(".iso-layer").forEach((el) =>
      el.style.setProperty("--z", zFor(+el.dataset.no, exploded) + "px"));
  }

  const isoExplode = document.getElementById("isoExplode");
  const isoReset = document.getElementById("isoReset");
  if (isoExplode) isoExplode.addEventListener("click", () => {
    exploded = !exploded;
    applyExplode();
    isoExplode.textContent = exploded ? "Katmanları Birleştir" : "Katmanları Ayır";
  });
  if (isoReset) isoReset.addEventListener("click", () => {
    exploded = false;
    applyExplode();
    if (isoExplode) isoExplode.textContent = "Katmanları Ayır";
    isoStack.classList.remove("dim");
    isoStack.querySelectorAll(".iso-layer").forEach((el) => el.classList.remove("active"));
    layerList.querySelectorAll("li").forEach((li) => li.classList.remove("active"));
    setText("layerDetailNo", "1");
    setText("layerDetailTitle", "Bir katman seçin");
    setText("layerDetailDesc", "Soldaki görselden ya da listeden bir katmana tıklayarak teknik görevini görün.");
  });

  /* ============================================================
     2) 3 ADIMLI YALITIM & TEKLİF HESAPLAYICI
     ============================================================ */
  // Tahmini kurulu birim fiyatlar (TL/m²) — ÖRNEK/GÖSTERİM amaçlı, kolayca güncellenebilir.
  const SEG_PRICE = { ekonomik: 850, standart: 1300, premium: 1950 };
  const ROOF_FACTOR = { egimli: 1.0, teras: 1.15, panel: 0.85 };
  const ROOF_LABEL = { egimli: "Eğimli Çatı", teras: "Teras (Düz) Çatı", panel: "Panel / Sandviç Çatı" };
  const SEG_LABEL = { ekonomik: "Ekonomik", standart: "Standart", premium: "Premium" };
  const SEG_INSULATION = {
    ekonomik: "EPS ısı yalıtım levhası (uygun kalınlık)",
    standart: "XPS / Taşyünü ısı yalıtım levhası",
    premium: "PIR / yüksek yoğunluklu Taşyünü (üstün performans)"
  };

  function specFor(roof, seg) {
    const ins = SEG_INSULATION[seg];
    if (roof === "teras") {
      return [
        "Koruma katmanı (çakıl / karo / koruma betonu)",
        "Çift kat su yalıtım membranı",
        ins,
        "Buhar dengeleyici tabaka",
        "Eğim betonu / şap ile su tahliyesi"
      ];
    }
    if (roof === "panel") {
      return [
        "Yalıtımlı sandviç panel (segmente göre kalınlık)",
        "Yoğuşma önleyici alt film",
        ins + " (takviye gerekiyorsa)",
        "Taşıyıcı aşık & bağlantı elemanları",
        "Fitil bantları ile sızdırmazlık"
      ];
    }
    // egimli (varsayılan)
    return [
      "Kiremit / metal kaplama",
      "Buhar geçirgen su yalıtım membranı",
      "Havalandırmalı kontrlata (çıta)",
      ins,
      "Buhar dengeleyici tabaka",
      "Taşıyıcı ahşap / OSB konstrüksiyon"
    ];
  }

  const fmt = (n) => Math.round(n).toLocaleString("tr-TR");
  const q = { roof: "egimli", seg: "standart", area: 0 };

  function goStep(step) {
    document.querySelectorAll(".quote-panel").forEach((p) =>
      p.classList.toggle("active", +p.dataset.panel === step));
    document.querySelectorAll(".quote-step").forEach((s) => {
      const n = +s.dataset.step;
      s.classList.toggle("active", n === step);
      s.classList.toggle("done", n < step);
    });
  }

  function bindOptionGroup(containerId, key) {
    const c = document.getElementById(containerId);
    if (!c) return;
    c.querySelectorAll(".quote-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        c.querySelectorAll(".quote-opt").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        q[key] = btn.dataset.roof || btn.dataset.seg;
      });
    });
  }
  bindOptionGroup("roofTypes", "roof");
  bindOptionGroup("segTypes", "seg");

  const areaInput = document.getElementById("quoteArea");

  function computeQuote() {
    const area = Math.max(0, parseFloat(areaInput && areaInput.value) || 0);
    q.area = area;
    if (area <= 0) {
      areaInput && areaInput.focus();
      return false;
    }
    const unit = SEG_PRICE[q.seg] * ROOF_FACTOR[q.roof];
    const total = area * unit;
    const lo = total * 0.88, hi = total * 1.12;
    setText("qrBudget", "₺" + fmt(lo) + " – ₺" + fmt(hi));
    setText("qrBudgetSub",
      ROOF_LABEL[q.roof] + " · " + SEG_LABEL[q.seg] + " segment · " + fmt(area) + " m²");
    const specUl = document.getElementById("qrSpec");
    if (specUl) {
      specUl.innerHTML = "";
      specFor(q.roof, q.seg).forEach((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        specUl.appendChild(li);
      });
    }
    const wa = document.getElementById("quoteWA");
    if (wa) {
      const msg =
        "Merhaba, web sitesindeki hesaplayıcıdan ön teklif istiyorum.\n" +
        "• Çatı tipi: " + ROOF_LABEL[q.roof] + "\n" +
        "• Alan: " + fmt(area) + " m²\n" +
        "• Segment: " + SEG_LABEL[q.seg] + "\n" +
        "• Tahmini bütçe: ₺" + fmt(lo) + " – ₺" + fmt(hi);
      wa.href = "https://wa.me/" + WHATSAPP_NO + "?text=" + encodeURIComponent(msg);
    }
    return true;
  }

  document.querySelectorAll(".quote-next").forEach((btn) => {
    btn.addEventListener("click", () => {
      const goto = +btn.dataset.goto;
      if (goto === 3 && !computeQuote()) return; // alan zorunlu
      goStep(goto);
    });
  });
  document.querySelectorAll(".quote-prev").forEach((btn) => {
    btn.addEventListener("click", () => goStep(+btn.dataset.goto));
  });

  /* ============================================================
     3) TERMAL ÖNCESİ / SONRASI SLIDER
     ============================================================ */
  // Termal görüntüler CSS radial-gradient ile üretilir (gerçek kızılötesi
  // fotoğraflarınızla değiştirmek için background-image'i güncellemeniz yeterli).
  const THERMAL_BEFORE =
    "radial-gradient(circle at 50% 20%, rgba(229,62,62,.95), transparent 24%)," +
    "radial-gradient(ellipse 45% 10% at 50% 34%, rgba(246,173,85,.9), transparent 65%)," +
    "radial-gradient(circle at 28% 62%, rgba(230,90,60,.85), transparent 30%)," +
    "radial-gradient(circle at 72% 62%, rgba(230,90,60,.85), transparent 30%)," +
    "radial-gradient(circle at 38% 60%, rgba(255,240,150,.98), transparent 11%)," +
    "radial-gradient(circle at 62% 60%, rgba(255,240,150,.98), transparent 11%)," +
    "radial-gradient(circle at 50% 78%, rgba(246,120,80,.8), transparent 22%)," +
    "linear-gradient(180deg,#0a1c46,#08122e)";
  const THERMAL_AFTER =
    "radial-gradient(circle at 50% 28%, rgba(38,194,129,.7), transparent 42%)," +
    "radial-gradient(circle at 30% 60%, rgba(30,136,229,.65), transparent 40%)," +
    "radial-gradient(circle at 70% 60%, rgba(30,136,229,.65), transparent 40%)," +
    "radial-gradient(circle at 38% 60%, rgba(246,173,85,.6), transparent 12%)," +
    "radial-gradient(circle at 62% 60%, rgba(246,173,85,.6), transparent 12%)," +
    "linear-gradient(180deg,#0a1c46,#08122e)";

  const tBefore = document.getElementById("thermalBefore");
  const tAfter = document.getElementById("thermalAfter");
  const tHandle = document.getElementById("thermalHandle");
  const tRange = document.getElementById("thermalRange");

  if (tBefore && tAfter && tRange) {
    tBefore.style.backgroundImage = THERMAL_BEFORE;
    tAfter.style.backgroundImage = THERMAL_AFTER;
    const updateThermal = (v) => {
      tBefore.style.clipPath = "inset(0 " + (100 - v) + "% 0 0)";
      if (tHandle) tHandle.style.left = v + "%";
    };
    tRange.addEventListener("input", (e) => updateThermal(+e.target.value));
    updateThermal(+tRange.value);
  }

  /* ---- yardımcı ---- */
  function setText(id, txt) {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  }

  /* ---- başlat ---- */
  buildLayers();
})();
