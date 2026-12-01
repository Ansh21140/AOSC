/**
 * GrowthPulse Performance Marketing Platform
 * Interactive UI & Marketing Calculator Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initStatsCounter();
  initRoiCalculator();
  initPortfolioFilter();
  initAuditTool();
  initPricingToggle();
  initFaqAccordion();
  initContactForm();
});

/* ==========================================================================
   1. Navigation & Mobile Drawer
   ========================================================================== */
function initNavigation() {
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-menu a');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const expanded = navMenu.classList.contains('open');
      hamburger.setAttribute('aria-expanded', expanded);
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });
  }

  // Navbar shadow on scroll
  window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 30) {
      navbar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.4)';
    } else {
      navbar.style.boxShadow = 'none';
    }
  });
}

/* ==========================================================================
   2. Number Counters with IntersectionObserver
   ========================================================================== */
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  const observerOptions = {
    threshold: 0.4,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateValue(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, observerOptions);

  statNumbers.forEach(stat => observer.observe(stat));

  function animateValue(element) {
    const target = parseFloat(element.dataset.target) || 0;
    const prefix = element.dataset.prefix || '';
    const suffix = element.dataset.suffix || '';
    const duration = 1800;
    const start = 0;
    const startTime = performance.now();

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (target - start) * easeProgress);

      element.textContent = `${prefix}${current.toLocaleString()}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
      }
    }

    requestAnimationFrame(update);
  }
}

/* ==========================================================================
   3. Interactive Digital Marketing ROI & ROAS Calculator
   ========================================================================== */
function initRoiCalculator() {
  // Slider Inputs
  const adSpendInput = document.getElementById('adSpend');
  const cpcInput = document.getElementById('cpc');
  const cvrInput = document.getElementById('cvr');
  const aovInput = document.getElementById('aov');
  const resetBtn = document.getElementById('resetCalcBtn');

  // Input Value Displays
  const adSpendDisplay = document.getElementById('adSpendDisplay');
  const cpcDisplay = document.getElementById('cpcDisplay');
  const cvrDisplay = document.getElementById('cvrDisplay');
  const aovDisplay = document.getElementById('aovDisplay');

  // Result Metrics Displays
  const resClicks = document.getElementById('resClicks');
  const resConversions = document.getElementById('resConversions');
  const resCac = document.getElementById('resCac');
  const resRevenue = document.getElementById('resRevenue');
  const resProfit = document.getElementById('resProfit');
  const resRoi = document.getElementById('resRoi');
  const resRoas = document.getElementById('resRoas');
  const roasBar = document.getElementById('roasBar');
  const roasStatusBadge = document.getElementById('roasStatusBadge');
  const resOpportunity = document.getElementById('resOpportunity');

  if (!adSpendInput) return;

  function recalculate() {
    const spend = parseFloat(adSpendInput.value) || 0;
    const cpc = parseFloat(cpcInput.value) || 0.1;
    const cvr = parseFloat(cvrInput.value) || 0.1;
    const aov = parseFloat(aovInput.value) || 0;

    // Update Slider Value Badges
    adSpendDisplay.textContent = `$${spend.toLocaleString()}`;
    cpcDisplay.textContent = `$${cpc.toFixed(2)}`;
    cvrDisplay.textContent = `${cvr.toFixed(1)}%`;
    aovDisplay.textContent = `$${aov.toLocaleString()}`;

    // Core Marketing Calculations
    const clicks = Math.round(spend / cpc);
    const conversions = Math.round(clicks * (cvr / 100));
    const grossRevenue = conversions * aov;
    const netProfit = grossRevenue - spend;
    const roas = spend > 0 ? (grossRevenue / spend) : 0;
    const cac = conversions > 0 ? (spend / conversions) : 0;
    const roi = spend > 0 ? ((netProfit / spend) * 100) : 0;

    // Conversion rate +1% bump opportunity
    const potentialConversions = Math.round(clicks * ((cvr + 1) / 100));
    const potentialRevenue = potentialConversions * aov;
    const incrementalRevenue = Math.max(0, potentialRevenue - grossRevenue);

    // Render Outputs
    resClicks.textContent = clicks.toLocaleString();
    resConversions.textContent = conversions.toLocaleString();
    resCac.textContent = `CAC: $${cac.toFixed(2)}`;
    resRevenue.textContent = `$${grossRevenue.toLocaleString()}`;
    resProfit.textContent = `${netProfit >= 0 ? '$' : '-$'}${Math.abs(netProfit).toLocaleString()}`;
    resRoi.textContent = `ROI: ${roi.toFixed(0)}%`;
    resRoas.textContent = `${roas.toFixed(2)}x`;
    resOpportunity.textContent = `+$${incrementalRevenue.toLocaleString()}/mo`;

    // Meter Bar (Max scaled to 6x ROAS)
    const meterPercentage = Math.min(Math.max((roas / 6) * 100, 5), 100);
    roasBar.style.width = `${meterPercentage}%`;

    // Health Status Badge Formatting
    if (roas >= 4.0) {
      roasStatusBadge.className = 'results-badge';
      roasStatusBadge.textContent = '🚀 Health: Hyper-Profitable Scale';
      roasBar.style.background = 'linear-gradient(90deg, #6366f1, #10b981)';
    } else if (roas >= 2.0) {
      roasStatusBadge.className = 'results-badge';
      roasStatusBadge.textContent = '✅ Health: Profitable Scaling';
      roasBar.style.background = 'linear-gradient(90deg, #6366f1, #06b6d4)';
    } else if (roas >= 1.0) {
      roasStatusBadge.className = 'results-badge warning';
      roasStatusBadge.textContent = '⚠️ Health: Break-Even / Needs Funnel Optimization';
      roasBar.style.background = 'linear-gradient(90deg, #f59e0b, #eab308)';
    } else {
      roasStatusBadge.className = 'results-badge danger';
      roasStatusBadge.textContent = '⛔ Health: Unprofitable / High CAC Risk';
      roasBar.style.background = 'linear-gradient(90deg, #ef4444, #f43f5e)';
    }
  }

  // Event Listeners for Sliders
  [adSpendInput, cpcInput, cvrInput, aovInput].forEach(slider => {
    slider.addEventListener('input', recalculate);
  });

  // Reset to industry baseline benchmarks
  resetBtn.addEventListener('click', () => {
    adSpendInput.value = 5000;
    cpcInput.value = 1.50;
    cvrInput.value = 3.0;
    aovInput.value = 150;
    recalculate();
  });

  // Initial Calculation Run
  recalculate();
}

/* ==========================================================================
   4. Portfolio & Case Studies Category Filter
   ========================================================================== */
function initPortfolioFilter() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const caseCards = document.querySelectorAll('.case-card');

  if (!filterButtons.length) return;

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active button style
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      caseCards.forEach(card => {
        const category = card.dataset.category;
        if (filter === 'all' || category === filter) {
          card.classList.remove('hide');
        } else {
          card.classList.add('hide');
        }
      });
    });
  });
}

/* ==========================================================================
   5. Interactive 60-Second Digital Marketing Health Diagnostic
   ========================================================================== */
function initAuditTool() {
  const form = document.getElementById('auditForm');
  const outputContainer = document.getElementById('auditResultOutput');
  const targetDomainSpan = document.getElementById('auditTargetDomain');
  const scoreNum = document.getElementById('auditScoreNum');
  const checklistGrid = document.getElementById('auditChecklist');
  const submitBtn = document.getElementById('auditSubmitBtn');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const rawUrl = document.getElementById('auditUrl').value.trim();
    const industry = document.getElementById('auditIndustry').value;
    const goal = document.getElementById('auditGoal').value;

    // Clean URL
    const cleanDomain = rawUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '') || 'yourdomain.com';

    // Button loading state simulation
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span>⚡ Running Multi-Channel Analysis...</span>';
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;

      // Populate Diagnostic Content
      targetDomainSpan.textContent = cleanDomain;

      // Generate dynamic diagnostic items based on selection
      const report = generateAuditChecklist(industry, goal);
      scoreNum.textContent = report.score;
      
      // Render Checklist
      checklistGrid.innerHTML = report.checks.map(item => `
        <div class="audit-check-item ${item.status}">
          <div class="audit-check-title">
            <span>${item.title}</span>
            <span>${item.badge}</span>
          </div>
          <p class="audit-check-desc">${item.desc}</p>
        </div>
      `).join('');

      outputContainer.classList.remove('hidden');
      outputContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 800);
  });

  function generateAuditChecklist(industry, goal) {
    let score = 72;
    let checks = [];

    if (goal === 'scale') {
      score = 68;
      checks = [
        {
          title: 'Meta & Google Conversions API (CAPI)',
          status: 'fail',
          badge: '⚠️ Critical Gap',
          desc: 'Browser cookie degradation is dropping attribution signal by ~30%. Server-side tracking setup required.'
        },
        {
          title: 'Ad Creative Fatigue & Refresh Rate',
          status: 'fail',
          badge: '⚠️ Attention Needed',
          desc: 'Ad accounts running fewer than 4 distinct video hook angles experience a 45% higher CAC after 21 days.'
        },
        {
          title: 'High-Intent Search Campaign Structure',
          status: 'pass',
          badge: '✅ Good Foundation',
          desc: 'Branded keywords and core high-intent queries are captured, though negative keyword filtering can save ad spend.'
        },
        {
          title: 'Average Order Value (AOV) Boosters',
          status: 'fail',
          badge: '💡 Opportunity',
          desc: 'Adding dynamic pre-purchase bundle bumps can elevate ROAS by 0.6x without increasing media costs.'
        }
      ];
    } else if (goal === 'seo') {
      score = 64;
      checks = [
        {
          title: 'Core Web Vitals & Mobile LCP',
          status: 'fail',
          badge: '⚠️ Poor Metric',
          desc: 'Largest Contentful Paint is exceeding 2.8s. Mobile bounce rate risk is currently elevated.'
        },
        {
          title: 'Semantic Topic Cluster Mapping',
          status: 'fail',
          badge: '⚠️ High Opportunity',
          desc: 'Site lacks deep thematic pillar pages. Search crawlers cannot identify authoritative domain clusters.'
        },
        {
          title: 'Backlink Diversity & Domain Rating',
          status: 'pass',
          badge: '✅ Steady Growth',
          desc: 'Domain has clean foundational links, but lacks tier-1 publication digital PR citations.'
        },
        {
          title: 'Schema & Structured Data',
          status: 'pass',
          badge: '✅ Active',
          desc: 'Basic Organization and Product schema detected. Can be upgraded with Review & FAQ rich snippets.'
        }
      ];
    } else {
      score = 75;
      checks = [
        {
          title: 'Mobile Form Friction & Field Count',
          status: 'fail',
          badge: '⚠️ Friction Found',
          desc: 'Current checkout/lead capture demands 7+ input fields. Reducing to 3 fields typically lifts submissions by 40%.'
        },
        {
          title: 'Hero Value Proposition Clarity',
          status: 'pass',
          badge: '✅ Clear Message',
          desc: 'The headline communicates the core benefit within 4 seconds of first page render.'
        },
        {
          title: 'Social Proof & Risk Reversals',
          status: 'fail',
          badge: '💡 Quick Win',
          desc: 'Customer testimonials and trust badges are placed too far below the fold, causing early scroll drop-off.'
        },
        {
          title: 'Exit-Intent Micro-Offer',
          status: 'fail',
          badge: '⚠️ Missing Hook',
          desc: 'No automated recovery mechanism exists for visitors abandoning cart or consultation booking pages.'
        }
      ];
    }

    return { score, checks };
  }
}

/* ==========================================================================
   6. Pricing Switcher (Monthly vs Quarterly 15% Savings)
   ========================================================================== */
function initPricingToggle() {
  const billingSwitch = document.getElementById('billingSwitch');
  const btnMonthly = document.getElementById('btnMonthly');
  const btnQuarterly = document.getElementById('btnQuarterly');
  const priceValues = document.querySelectorAll('.price-val');

  if (!billingSwitch) return;

  function setPricingMode(isQuarterly) {
    billingSwitch.checked = isQuarterly;
    if (isQuarterly) {
      btnQuarterly.classList.add('active');
      btnMonthly.classList.remove('active');
    } else {
      btnMonthly.classList.add('active');
      btnQuarterly.classList.remove('active');
    }

    priceValues.forEach(priceEl => {
      const targetVal = isQuarterly ? priceEl.dataset.quarterly : priceEl.dataset.monthly;
      if (targetVal) {
        priceEl.textContent = parseInt(targetVal).toLocaleString();
      }
    });
  }

  billingSwitch.addEventListener('change', (e) => {
    setPricingMode(e.target.checked);
  });

  btnMonthly.addEventListener('click', () => setPricingMode(false));
  btnQuarterly.addEventListener('click', () => setPricingMode(true));
}

/* ==========================================================================
   7. FAQ Accordion Interaction
   ========================================================================== */
function initFaqAccordion() {
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach(item => {
    const header = item.querySelector('.accordion-header');
    const content = item.querySelector('.accordion-content');

    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      // Close other accordion items
      accordionItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          const otherContent = otherItem.querySelector('.accordion-content');
          if (otherContent) otherContent.style.maxHeight = null;
        }
      });

      // Toggle current item
      if (!isOpen) {
        item.classList.add('active');
        content.style.maxHeight = content.scrollHeight + 'px';
      } else {
        item.classList.remove('active');
        content.style.maxHeight = null;
      }
    });
  });
}

/* ==========================================================================
   8. Lead Capture & Consultation Form Handler
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('leadForm');
  const feedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('leadSubmitBtn');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('leadName').value.trim();
    const email = document.getElementById('leadEmail').value.trim();
    const budget = document.getElementById('leadBudget').value;

    if (!name || !email || !budget) {
      showFeedback('Please fill out all required fields.', false);
      return;
    }

    // Submit Simulation
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span>⚡ Securing Your Consultation Slot...</span>';
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
      form.reset();

      showFeedback(`🎉 Thank you, ${name}! Your growth consultation has been booked. A calendar invite and prep materials have been sent to ${email}.`, true);
    }, 1000);
  });

  function showFeedback(message, isSuccess) {
    feedback.textContent = message;
    feedback.className = `form-feedback ${isSuccess ? 'success' : 'error'}`;
    feedback.classList.remove('hidden');

    setTimeout(() => {
      feedback.classList.add('hidden');
    }, 8000);
  }
}
