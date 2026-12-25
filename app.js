/* ============================================================
   Double A Care Activ Cooling Wipes — Interactive Logic
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Sticky Header shadow & Sticky bottom CTA
  const header = document.getElementById('siteHeader');
  const stickyCta = document.getElementById('stickyCta');
  const heroSection = document.getElementById('hero');

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('scrolled', y > 16);
    if (stickyCta && heroSection) {
      const triggerY = heroSection.offsetHeight * 0.72;
      const show = y > triggerY;
      stickyCta.classList.toggle('show', show);
      stickyCta.setAttribute('aria-hidden', String(!show));
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileNav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Mouse Parallax on Hero Product Stage
  const heroVisual = document.getElementById('heroVisual');
  const parallaxItems = document.querySelectorAll('.parallax-item');
  if (heroVisual && parallaxItems.length && window.matchMedia('(pointer: fine)').matches) {
    heroVisual.addEventListener('mousemove', (e) => {
      const rect = heroVisual.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      parallaxItems.forEach((item) => {
        const depth = Number(item.dataset.depth || 10);
        const tx = nx * depth;
        const ty = ny * depth;
        item.style.marginLeft = `${tx.toFixed(1)}px`;
        item.style.marginTop = `${ty.toFixed(1)}px`;
      });
    });
    heroVisual.addEventListener('mouseleave', () => {
      parallaxItems.forEach((item) => {
        item.style.marginLeft = '0px';
        item.style.marginTop = '0px';
      });
    });
  }

  // 4. Scroll Reveal & Count-Up KPIs
  const revealEls = document.querySelectorAll('.reveal');
  const countEls = document.querySelectorAll('.count-up');
  const counted = new Set();

  const animateCount = (el) => {
    if (counted.has(el)) return;
    counted.add(el);
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const dur = 1200;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const revObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          entry.target.querySelectorAll('.count-up').forEach(animateCount);
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    revealEls.forEach((el) => revObs.observe(el));

    const cntObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) animateCount(entry.target);
      });
    }, { threshold: 0.5 });
    countEls.forEach((el) => cntObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
    countEls.forEach(animateCount);
  }

  // 5. Interactive Thermal Camera Before/After Slider
  const slider = document.getElementById('thermalSlider');
  const beforeWrap = document.getElementById('thermalBeforeWrap');
  const handle = document.getElementById('thermalHandle');
  const statusText = document.getElementById('thermalStatusText');
  const tToggles = document.querySelectorAll('.t-toggle');

  const setThermal = (pct) => {
    const clamped = Math.max(0, Math.min(100, pct));
    if (beforeWrap) beforeWrap.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    if (handle) handle.style.left = `${clamped}%`;
    if (statusText) {
      if (clamped >= 90) statusText.textContent = 'ก่อนเช็ด: อุณหภูมิผิว 41.4°C (ความร้อนสะสม)';
      else if (clamped <= 10) statusText.textContent = 'หลังเช็ด: อุณหภูมิผิวลดเหลือ 37.6°C (-3.8°C)';
      else statusText.textContent = `เทียบก่อน/หลัง (${Math.round(clamped)}% BEFORE)`;
    }
    tToggles.forEach((btn) => {
      const target = Number(btn.dataset.thermal);
      btn.classList.toggle('active', Math.abs(target - clamped) < 8);
    });
  };

  if (slider) {
    let dragging = false;
    const updateFromPointer = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setThermal(pct);
    };
    slider.addEventListener('pointerdown', (e) => {
      dragging = true;
      slider.setPointerCapture(e.pointerId);
      updateFromPointer(e.clientX);
    });
    slider.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromPointer(e.clientX);
    });
    slider.addEventListener('pointerup', () => { dragging = false; });
    slider.addEventListener('pointercancel', () => { dragging = false; });
    slider.addEventListener('keydown', (e) => {
      const cur = parseFloat(handle.style.left) || 50;
      if (e.key === 'ArrowLeft') setThermal(cur - 10);
      if (e.key === 'ArrowRight') setThermal(cur + 10);
    });
    tToggles.forEach((btn) => {
      btn.addEventListener('click', () => setThermal(Number(btn.dataset.thermal)));
    });
    setThermal(50);
  }

  // 6. Interactive 68 cm Size Comparator
  const sizeData = {
    20: {
      pct: (20 / 68) * 100,
      text: 'ทิชชูทั่วไป 20 cm',
      short: '20 cm',
      dim: 'ประมาณ 150 × 200 mm',
      use: 'เช็ดหน้า / เช็ดมือเท่านั้น (คล้องคอไม่ได้)',
      mat: 'ผ้าทั่วไป / บางแบรนด์มีโพลีเอสเตอร์',
      cls: 'is-small',
    },
    60: {
      pct: (60 / 68) * 100,
      text: 'ทิชชูเย็นทั่วไป 60 cm (ค่าเฉลี่ยตลาด)',
      short: '60 cm',
      dim: 'ประมาณ 200 × 600 mm',
      use: 'คล้องคอได้สั้นกว่า / ปลายสั้นกว่า 8 cm',
      mat: 'Blended Polyester (ส่วนใหญ่ไม่ย่อยสลาย)',
      cls: 'is-mid',
    },
    68: {
      pct: 100,
      text: 'Double A Care Activ Cooling Wipes — 23 × 68 cm (ยาวกว่าทั่วไป 3.4 เท่า)',
      short: '68 cm',
      dim: '230 × 680 mm',
      use: 'คล้องคอ + เช็ดตัว + พันข้อมือ ครบจบในแผ่นเดียว',
      mat: '100% Viscose ย่อยสลายได้เอง (TÜV)',
      cls: '',
    },
  };
  const sizeTabs = document.querySelectorAll('.size-tab');
  const rulerFill = document.getElementById('rulerFill');
  const rulerText = document.getElementById('rulerText');
  const rulerTextShort = document.getElementById('rulerTextShort');
  const rulerCaptionMobile = document.getElementById('rulerCaptionMobile');
  const rsDim = document.getElementById('rsDim');
  const rsUse = document.getElementById('rsUse');
  const rsMat = document.getElementById('rsMat');

  sizeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const sz = tab.dataset.size;
      const d = sizeData[sz];
      if (!d) return;
      sizeTabs.forEach((t) => {
        t.classList.toggle('active', t === tab);
        t.setAttribute('aria-selected', String(t === tab));
      });
      rulerFill.style.width = `${d.pct}%`;
      rulerFill.classList.remove('is-small', 'is-mid');
      if (d.cls) rulerFill.classList.add(d.cls);
      rulerText.textContent = d.text;
      if (rulerTextShort) rulerTextShort.textContent = d.short;
      if (rulerCaptionMobile) rulerCaptionMobile.textContent = d.text;
      rsDim.textContent = d.dim;
      rsUse.textContent = d.use;
      rsMat.textContent = d.mat;
    });
  });

  // 7. Ingredient Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const ingCards = document.querySelectorAll('.ing-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      ingCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  // 8. Bundle & Savings Calculator (Exact math: Sachet 39.- | Box 5 packs 150.- | 12 boxes/carton)
  const calcBtns = document.querySelectorAll('.calc-btn');
  const calcSheets = document.getElementById('calcSheets');
  const calcFit = document.getElementById('calcFit');
  const calcTotal = document.getElementById('calcTotal');
  const calcSave = document.getElementById('calcSave');
  const calcPct = document.getElementById('calcPct');

  const fitCopy = {
    1: 'เหมาะสำหรับพกออกกำลังกาย 1 สัปดาห์',
    3: 'เหมาะสำหรับนักวิ่ง / ฟิตเนส 1 เดือน',
    5: 'คุ้มสุดสำหรับก๊วนวิ่งหรือออกทริปกลางแจ้ง',
    12: 'ขนาดยกลัง (12 กล่อง = 60 ซอง) เหมาะสำหรับทีมกีฬา/อีเวนต์',
  };

  calcBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const boxes = parseInt(btn.dataset.boxes || '1', 10);
      const sheets = boxes * 5;
      const boxTotal = boxes * 150;
      const singleTotal = sheets * 39;
      const save = singleTotal - boxTotal;
      const pct = Math.round((save / singleTotal) * 100);
      calcBtns.forEach((b) => b.classList.toggle('active', b === btn));
      calcSheets.textContent = `${sheets} แผ่น`;
      calcFit.textContent = fitCopy[boxes] || '';
      calcTotal.textContent = `${boxTotal.toLocaleString('th-TH')}.-`;
      calcSave.textContent = `${save.toLocaleString('th-TH')}.-`;
      calcPct.textContent = `ลดทันที ${pct}% จากราคาซื้อแยกซอง ${singleTotal.toLocaleString('th-TH')}.-`;
    });
  });

  // 9. Certificate Vault Tabs
  const certData = {
    fda: {
      tag: 'ใบรับจดแจ้งนำเข้าเครื่องสำอาง (แบบ จ.น.๑)',
      title: 'เลขที่ใบรับแจ้ง อย. 25-2-6900041672',
      desc: 'ออกโดยสำนักงานสาธารณสุขจังหวัดปราจีนบุรี กระทรวงสาธารณสุข ประเภท: ทำความสะอาดผิวหน้า, ผิวกาย / ไม่ล้างออก นำเข้าโดย บริษัท ดั๊บเบิ้ล เอ (1991) จำกัด (มหาชน) ถูกต้องตามกฎหมาย',
      metaLabel: 'สถานะจดแจ้ง',
      metaVal: 'VALID · 2569–2572',
    },
    gttc: {
      tag: 'รายงานผลการทดสอบประสิทธิภาพความเย็น',
      title: 'GTTC Report #260054921 & #26Z001506',
      desc: 'ทดสอบโดย GTTC (แปลรับรองโดยศูนย์การแปลฯ มหาวิทยาลัยมหิดล): เช็ด 6 ครั้งใน 3 วินาที ลดอุณหภูมิผิวเฉลี่ย 4.0°C (ผ่านเกณฑ์ ≥ 3°C) | การศึกษา 3 ชั่วโมง (n=30) พบ 93.3% เย็นทันที และ 83.3% เย็นนาน 3 ชม.',
      metaLabel: 'ผลทดสอบ',
      metaVal: 'PASS · 0 Adverse',
    },
    derm: {
      tag: 'การทดสอบการระคายเคืองผิวทางคลินิก',
      title: 'Dermscan Asia Study #DA26A406',
      desc: 'Single Patch Test (48 ชม.) บนผิวหนังอาสาสมัครผู้ใหญ่ 22 ราย (อายุ 27–57 ปี) ภายใต้สภาวะอากาศประเทศไทย ได้ค่า M.C.I.I. = 0.05 สรุปผล Non-irritating (ไม่ก่อให้เกิดการระคายเคือง)',
      metaLabel: 'M.C.I.I. Score',
      metaVal: '0.05 · Non-irritating',
    },
    tuv: {
      tag: 'มาตรฐานวัสดุเส้นใยรักษ์โลกสากล',
      title: 'TÜV AUSTRIA · OK compost HOME & SOIL',
      desc: 'วัตถุดิบผ้า Non-woven เส้นใยธรรมชาติ 100% Viscose (สูงสุด 56 gsm) ได้รับการรับรองทั้ง OK compost HOME (TA8022206870) และ OK biodegradable SOIL (TA8032206873)',
      metaLabel: 'มาตรฐานสากล',
      metaVal: '100% Biodegradable',
    },
  };
  const certTabs = document.querySelectorAll('.cert-tab');
  const certTag = document.getElementById('certTag');
  const certTitle = document.getElementById('certTitle');
  const certDesc = document.getElementById('certDesc');
  const certMeta = document.getElementById('certMeta');

  certTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const d = certData[tab.dataset.cert];
      if (!d) return;
      certTabs.forEach((t) => t.classList.toggle('active', t === tab));
      certTag.textContent = d.tag;
      certTitle.textContent = d.title;
      certDesc.textContent = d.desc;
      certMeta.innerHTML = `<span>${d.metaLabel}</span><strong>${d.metaVal}</strong>`;
    });
  });

  // 10. FAQ Accordion
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // 11. Order / Channel Modal
  const orderModal = document.getElementById('orderModal');
  const modalClose = document.getElementById('modalClose');
  const modalImg = document.getElementById('modalImg');
  const modalSkuName = document.getElementById('modalSkuName');
  const modalSkuMeta = document.getElementById('modalSkuMeta');
  const modalPrice = document.getElementById('modalPrice');
  const mSkuBtns = document.querySelectorAll('.m-sku-btn');

  const skuInfo = {
    sachet: {
      img: 'assets/sachet-3d.webp',
      name: 'Double A Care Activ Cooling Wipes — ซองเดี่ยว (1 แผ่น)',
      meta: 'รหัส 2CAD-WI-CW-CN-001 · Barcode: 8858741768596 · 230 × 680 mm',
      price: '39.- บาท',
    },
    box: {
      img: 'assets/box-3d.webp',
      name: 'Double A Care Activ Cooling Wipes — กล่อง 5 แพ็ก (5 แผ่น)',
      meta: 'Barcode: 8858741768602 · 5 ซอง/กล่อง · 12 กล่อง/ลัง (เฉลี่ย 30.-/ซอง)',
      price: '150.- บาท',
    },
  };

  const setModalSku = (key) => {
    const info = skuInfo[key] || skuInfo.box;
    mSkuBtns.forEach((b) => b.classList.toggle('active', b.dataset.msku === key));
    modalImg.src = info.img;
    modalSkuName.textContent = info.name;
    modalSkuMeta.textContent = info.meta;
    modalPrice.textContent = info.price;
  };

  document.querySelectorAll('[data-open-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setModalSku(btn.dataset.openOrder || 'box');
      orderModal.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  mSkuBtns.forEach((btn) => {
    btn.addEventListener('click', () => setModalSku(btn.dataset.msku));
  });

  const closeModal = () => {
    orderModal.hidden = true;
    document.body.style.overflow = '';
  };
  modalClose?.addEventListener('click', closeModal);
  orderModal?.addEventListener('click', (e) => {
    if (e.target === orderModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !orderModal.hidden) closeModal();
  });
});
