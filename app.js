/* ============================================================
   VentureCanvas – app.js
   AI Canvas Engine, Backlog Generator, Competitive Matrix,
   Financial Runway Calculator
   ============================================================ */

'use strict';

// =============================================
//  STATE
// =============================================
const state = {
  features: [],
  generated: false,
  analysisData: null,
  runwayChart: null,
  positioningCtx: null,
};

// =============================================
//  TAB NAVIGATION
// =============================================
function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `panel-${tabName}`);
  });
  if (tabName === 'runway') {
    setTimeout(() => drawRunwayChart(), 50);
  }
  if (tabName === 'competitive' && state.generated) {
    setTimeout(() => drawPositioningChart(state.analysisData), 80);
  }
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// =============================================
//  CHAR COUNTS
// =============================================
document.getElementById('product-concept').addEventListener('input', function () {
  document.getElementById('cc-concept').textContent = this.value.length;
  this.value = this.value.slice(0, 500);
});

document.getElementById('target-audience').addEventListener('input', function () {
  document.getElementById('cc-audience').textContent = this.value.length;
  this.value = this.value.slice(0, 300);
});

// =============================================
//  FEATURE TAGS
// =============================================
function addFeature() {
  const input = document.getElementById('feature-input');
  const val = input.value.trim();
  if (!val) return;
  if (state.features.includes(val)) {
    showToast('Feature already added', '⚠️', '#f5a623');
    return;
  }
  if (state.features.length >= 15) {
    showToast('Maximum 15 features', '⚠️', '#f5a623');
    return;
  }
  state.features.push(val);
  input.value = '';
  renderFeatureTags();
}

function handleFeatureKey(e) {
  if (e.key === 'Enter') addFeature();
}

function removeFeature(idx) {
  state.features.splice(idx, 1);
  renderFeatureTags();
}

function renderFeatureTags() {
  const container = document.getElementById('feature-tags');
  container.innerHTML = state.features.map((f, i) => `
    <span class="feature-tag">
      ${escapeHtml(f)}
      <button class="tag-remove" onclick="removeFeature(${i})" title="Remove">✕</button>
    </span>
  `).join('');
}

// =============================================
//  LOADING OVERLAY
// =============================================
const loadingSteps = [
  'Parsing product concept...',
  'Mapping value proposition...',
  'Identifying jobs-to-be-done...',
  'Analyzing risk vectors...',
  'Simulating competitive landscape...',
  'Generating user story backlog...',
  'Modeling financial projections...',
  'Building GTM strategy...',
];

function showLoading() {
  const overlay = document.getElementById('loading-overlay');
  overlay.classList.remove('hidden');
  const stepsEl = document.getElementById('loading-steps');
  stepsEl.innerHTML = loadingSteps.map((s, i) => `
    <div class="loading-step" id="lstep-${i}">
      <div class="step-icon"></div>
      <span>${s}</span>
    </div>
  `).join('');
  animateLoadingSteps();
}

function animateLoadingSteps() {
  let idx = 0;
  const interval = setInterval(() => {
    if (idx > 0) {
      const prev = document.getElementById(`lstep-${idx - 1}`);
      if (prev) {
        prev.classList.remove('active');
        prev.classList.add('done');
        prev.querySelector('.step-icon').textContent = '✓';
      }
    }
    const cur = document.getElementById(`lstep-${idx}`);
    if (cur) {
      cur.classList.add('active');
      document.getElementById('loading-text').textContent = loadingSteps[idx];
    }
    idx++;
    if (idx >= loadingSteps.length) clearInterval(interval);
  }, 340);
}

function hideLoading() {
  document.getElementById('loading-overlay').classList.add('hidden');
}

// =============================================
//  AI ANALYSIS ENGINE
// =============================================
function generateAll() {
  const concept = document.getElementById('product-concept').value.trim();
  const audience = document.getElementById('target-audience').value.trim();
  const features = [...state.features];
  const stage = document.getElementById('stage-select').value;
  const industry = document.getElementById('industry-select').value;
  const hypothesis = document.getElementById('pmf-hypothesis').value.trim();

  if (!concept) { highlightEmpty('product-concept', 'Enter a product concept'); return; }
  if (!audience) { highlightEmpty('target-audience', 'Describe your target audience'); return; }
  if (features.length < 2) { showToast('Add at least 2 core features', '⚠️', '#f5a623'); return; }

  showLoading();
  updateAiStatus('thinking');

  setTimeout(() => {
    const data = buildAnalysisData(concept, audience, features, stage, industry, hypothesis);
    state.analysisData = data;
    state.generated = true;

    renderCanvasOutput(data);
    renderBacklog(data);
    renderCompetitive(data);
    renderPmfScore(data);

    recalcRunway();
    hideLoading();
    updateAiStatus('ready');
    showToast('AI analysis complete! Explore all tabs.', '✓', '#34d399');
  }, loadingSteps.length * 340 + 400);
}

// =============================================
//  INTELLIGENT DATA BUILDER
// =============================================
function buildAnalysisData(concept, audience, features, stage, industry, hypothesis) {
  const conceptWords = concept.toLowerCase().split(/\s+/);

  // Detect domain signals
  const isB2B = /b2b|team|enterprise|business|company|saas|organization/i.test(concept + audience);
  const isConsumer = /consumer|user|people|personal|individual|lifestyle/i.test(concept + audience);
  const isAI = /ai|ml|machine learning|intelligence|automation|predict/i.test(concept);
  const isFinance = /finance|payment|invoice|billing|revenue|bank|fintech/i.test(concept + industry);
  const isHealth = /health|medical|patient|clinic|doctor|wellness/i.test(concept + industry);

  // Value Proposition
  const valueProps = generateValueProps(concept, audience, features, isB2B, isAI);

  // JTBD
  const jtbd = generateJTBD(concept, audience, isB2B, isConsumer, isAI);

  // Risks
  const risks = generateRisks(stage, features, isB2B, isFinance, isHealth);

  // GTM
  const gtmChannels = generateGTM(isB2B, isConsumer, isAI, stage, industry);

  // PMF Score
  const pmfScore = calcPmfScore(features, hypothesis, stage, concept, audience);

  // Backlog
  const backlog = generateBacklog(features, concept, audience, isB2B, isAI);

  // Competitors
  const competitors = generateCompetitors(industry, features, isAI, isB2B);

  // Insights
  const insights = generateInsights(concept, audience, features, industry);

  return { valueProps, jtbd, risks, gtmChannels, pmfScore, backlog, competitors, insights, concept, audience, features, stage, industry };
}

// =============================================
//  VALUE PROPOSITION GENERATOR
// =============================================
function generateValueProps(concept, audience, features, isB2B, isAI) {
  const pains = [
    `Time lost to manual processes that ${features[0] || 'your product'} automates`,
    `Fragmented data spread across disparate tools leading to poor decisions`,
    `High operational costs due to inefficient workflows and human error`,
    `Difficulty scaling processes without proportionally increasing headcount`,
    `Lack of real-time visibility into key performance metrics`,
  ];

  const gains = [
    `${isAI ? 'AI-driven' : 'Intelligent'} automation that frees ${isB2B ? 'teams' : 'users'} to focus on high-value work`,
    `Centralized platform with actionable insights and unified data layer`,
    `${Math.floor(30 + Math.random() * 50)}% reduction in operational overhead within 90 days`,
    `Scalable architecture that grows with the business without additional headcount`,
    `Real-time dashboards enabling data-driven decisions in seconds`,
  ];

  const jobs = [
    `Complete ${features[0] || 'core tasks'} faster and with fewer errors`,
    `Feel confident that the product is always performing optimally`,
    `Demonstrate operational sophistication to stakeholders & investors`,
    features[1] ? `Leverage ${features[1]} to achieve team-level goals` : `Reduce dependency on external consultants`,
    `Stay ahead of competitors by adopting cutting-edge tooling`,
  ];

  return pains.slice(0, 3).map((p, i) => ({
    pain: p,
    gain: gains[i],
    job: jobs[i],
  }));
}

// =============================================
//  JTBD GENERATOR
// =============================================
function generateJTBD(concept, audience, isB2B, isConsumer, isAI) {
  return [
    {
      type: 'functional',
      text: `When I need to ${isAI ? 'automate repetitive analysis' : 'manage complex workflows'}, I want ${isB2B ? 'a seamless team tool' : 'an intuitive interface'} so that I can focus on strategy instead of execution.`,
    },
    {
      type: 'functional',
      text: `When my ${isB2B ? 'team' : 'workflow'} is growing, I want scalable processes that don't break at volume, so that I can confidently onboard new users without degrading performance.`,
    },
    {
      type: 'emotional',
      text: `When I'm under pressure to deliver results, I want to feel in control of my data and processes, so that I can make decisions with confidence and without anxiety.`,
    },
    {
      type: 'emotional',
      text: `When evaluating new tools, I want to feel like I'm choosing the most intelligent and modern solution, so that I can be proud to present it to my ${isB2B ? 'leadership team' : 'peers'}.`,
    },
    {
      type: 'social',
      text: `When presenting to ${isB2B ? 'investors or executives' : 'friends or colleagues'}, I want to show measurable impact and sophisticated tooling, so that I'm seen as an innovator and a high-performer.`,
    },
  ];
}

// =============================================
//  RISK GENERATOR
// =============================================
function generateRisks(stage, features, isB2B, isFinance, isHealth) {
  const risks = [
    { title: 'Market Timing Risk', desc: 'The market may not be ready for adoption at the required velocity to hit break-even before runway expires.', severity: 'high' },
    { title: 'Distribution Risk', desc: 'Acquiring the first 100 paying customers may take 2-3× longer than projected without an existing network effect.', severity: 'high' },
    { title: 'Technical Execution Risk', desc: `Building ${features[0] || 'core features'} to production quality with current team capacity may cause sprint overruns.`, severity: 'medium' },
    { title: 'Competitive Response Risk', desc: 'Incumbents may accelerate feature parity once your traction signals market validation.', severity: 'medium' },
    { title: 'Retention & Churn Risk', desc: 'Without strong onboarding flows, early users may churn before experiencing core product value.', severity: 'medium' },
    { title: 'Regulatory Risk', desc: isHealth ? 'HIPAA / FDA clearance timelines could significantly delay go-to-market.' : isFinance ? 'PCI-DSS, SOC2, and financial licensing may require significant compliance overhead.' : 'Data privacy regulations (GDPR, CCPA) require investment before serving EU/California markets.', severity: isHealth || isFinance ? 'high' : 'low' },
    { title: 'Pricing Power Risk', desc: 'Customers may resist paying target ARPU if perceived value isn\'t clearly communicated in sales process.', severity: 'low' },
  ];

  return risks.sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.severity] - order[b.severity];
  });
}

// =============================================
//  GTM GENERATOR
// =============================================
function generateGTM(isB2B, isConsumer, isAI, stage, industry) {
  const channels = isB2B ? [
    { name: 'Product-Led Growth', pct: 35, color: '#5b8dff' },
    { name: 'Outbound Sales', pct: 25, color: '#9d7cff' },
    { name: 'Content & SEO', pct: 20, color: '#38d4c0' },
    { name: 'Partner Channel', pct: 12, color: '#f5a623' },
    { name: 'Paid Acquisition', pct: 8, color: '#f06292' },
  ] : [
    { name: 'Viral & Referral', pct: 40, color: '#5b8dff' },
    { name: 'Social & Influencer', pct: 28, color: '#9d7cff' },
    { name: 'App Store / SEO', pct: 18, color: '#38d4c0' },
    { name: 'Paid Acquisition', pct: 14, color: '#f5a623' },
  ];

  return channels;
}

// =============================================
//  PMF SCORE CALCULATOR
// =============================================
function calcPmfScore(features, hypothesis, stage, concept, audience) {
  let score = 0;
  const breakdown = [];

  const featureScore = Math.min(features.length * 6, 30);
  breakdown.push({ label: 'Feature Clarity', val: featureScore, max: 30 });
  score += featureScore;

  const hypothesisScore = hypothesis.length > 30 ? 20 : hypothesis.length > 10 ? 12 : 5;
  breakdown.push({ label: 'Hypothesis Specificity', val: hypothesisScore, max: 20 });
  score += hypothesisScore;

  const stageScore = { idea: 8, mvp: 14, pmf: 18, growth: 22, scale: 25 }[stage] || 10;
  breakdown.push({ label: 'Stage Signal', val: stageScore, max: 25 });
  score += stageScore;

  const conceptScore = concept.length > 100 ? 15 : concept.length > 50 ? 10 : 5;
  breakdown.push({ label: 'Concept Depth', val: conceptScore, max: 15 });
  score += conceptScore;

  const audienceScore = audience.length > 80 ? 10 : audience.length > 40 ? 6 : 3;
  breakdown.push({ label: 'Audience Definition', val: audienceScore, max: 10 });
  score += audienceScore;

  return { total: Math.min(score, 100), breakdown };
}

// =============================================
//  BACKLOG GENERATOR
// =============================================
function generateBacklog(features, concept, audience, isB2B, isAI) {
  const epics = [
    { name: 'Core Platform', color: '#5b8dff', bg: 'rgba(91,141,255,0.12)' },
    { name: 'Onboarding', color: '#34d399', bg: 'rgba(52,211,153,0.12)' },
    { name: 'Analytics', color: '#f5a623', bg: 'rgba(245,166,35,0.12)' },
    { name: 'Integrations', color: '#9d7cff', bg: 'rgba(157,124,255,0.12)' },
    { name: 'Admin & Settings', color: '#38d4c0', bg: 'rgba(56,212,192,0.12)' },
    { name: 'Billing & Plans', color: '#f06292', bg: 'rgba(240,98,146,0.12)' },
  ];

  const userRoles = isB2B ? ['Team Admin', 'Power User', 'Stakeholder', 'Developer', 'Guest'] : ['User', 'Premium Member', 'New User', 'Power User'];
  const stories = [];
  let idCounter = 1;

  // Feature-derived stories
  features.forEach((feature, fi) => {
    const epic = epics[fi % epics.length];
    const role = userRoles[fi % userRoles.length];
    stories.push({
      id: `US-${String(idCounter++).padStart(3, '0')}`,
      epic,
      asA: role,
      wantTo: `use ${feature} to complete my primary workflow efficiently`,
      soThat: `I can achieve my goal without switching between multiple tools`,
      priority: fi < 2 ? 'P0' : fi < 4 ? 'P1' : 'P2',
      moscow: fi < 2 ? 'must' : fi < 4 ? 'should' : 'could',
      effort: Math.min(fi + 2, 5),
      impact: fi < 2 ? 9 : fi < 4 ? 7 : 5,
      points: [1, 2, 3, 5, 8, 13][Math.floor(Math.random() * 4) + (fi < 2 ? 2 : 0)],
      sprint: fi < 3 ? 'Sprint 1' : fi < 6 ? 'Sprint 2' : 'Sprint 3',
    });
  });

  // Hardcoded system stories
  const systemStories = [
    { asA: userRoles[0], wantTo: 'sign up and complete onboarding in under 5 minutes', soThat: 'I can start using the product immediately without reading documentation', priority: 'P0', moscow: 'must', effort: 3, impact: 9, points: 5, sprint: 'Sprint 1', epicIdx: 1 },
    { asA: userRoles[1 % userRoles.length], wantTo: 'view a real-time dashboard of my key metrics', soThat: 'I can make data-driven decisions without exporting to spreadsheets', priority: 'P0', moscow: 'must', effort: 4, impact: 8, points: 8, sprint: 'Sprint 1', epicIdx: 2 },
    { asA: userRoles[0], wantTo: 'invite team members and assign role-based permissions', soThat: 'I can control access and maintain security across the organization', priority: 'P1', moscow: 'should', effort: 3, impact: 7, points: 5, sprint: 'Sprint 2', epicIdx: 4 },
    { asA: userRoles[1 % userRoles.length], wantTo: 'connect my existing tools via OAuth integration', soThat: 'I can sync data without manual import/export workflows', priority: 'P1', moscow: 'should', effort: 5, impact: 8, points: 8, sprint: 'Sprint 2', epicIdx: 3 },
    { asA: userRoles[0], wantTo: 'upgrade to a paid plan with one click', soThat: 'I can unlock premium features when my team is ready to scale', priority: 'P1', moscow: 'should', effort: 3, impact: 9, points: 5, sprint: 'Sprint 2', epicIdx: 5 },
    { asA: isB2B ? 'Enterprise Admin' : userRoles[0], wantTo: 'export all data as CSV/PDF reports', soThat: 'I can share progress with leadership without platform dependency', priority: 'P2', moscow: 'could', effort: 2, impact: 5, points: 3, sprint: 'Sprint 3', epicIdx: 2 },
    { asA: userRoles[1 % userRoles.length], wantTo: isAI ? 'receive AI-generated recommendations based on my usage patterns' : 'set up automated alerts and notifications', soThat: `I'm proactively informed of important changes without constant monitoring`, priority: 'P1', moscow: 'should', effort: 4, impact: 7, points: 8, sprint: 'Sprint 2', epicIdx: 0 },
    { asA: 'New User', wantTo: 'follow an interactive product tour on first login', soThat: 'I understand the value of the platform within the first session', priority: 'P0', moscow: 'must', effort: 2, impact: 9, points: 3, sprint: 'Sprint 1', epicIdx: 1 },
  ];

  systemStories.forEach(s => {
    stories.push({
      id: `US-${String(idCounter++).padStart(3, '0')}`,
      epic: epics[s.epicIdx],
      ...s,
    });
  });

  return stories.sort((a, b) => {
    const pOrder = { P0: 0, P1: 1, P2: 2, P3: 3 };
    return pOrder[a.priority] - pOrder[b.priority];
  });
}

// =============================================
//  COMPETITOR GENERATOR
// =============================================
function generateCompetitors(industry, features, isAI, isB2B) {
  const competitorSets = {
    saas: [
      { name: 'Notion', price: 'Mid', x: 30, y: 65 },
      { name: 'Monday.com', price: 'Mid-High', x: 55, y: 75 },
      { name: 'Airtable', price: 'Mid', x: 40, y: 70 },
      { name: 'ClickUp', price: 'Low', x: 20, y: 80 },
      { name: 'Asana', price: 'High', x: 70, y: 68 },
    ],
    fintech: [
      { name: 'Stripe', price: 'Low', x: 25, y: 85 },
      { name: 'Brex', price: 'Mid', x: 50, y: 72 },
      { name: 'Ramp', price: 'Low', x: 30, y: 68 },
      { name: 'Mercury', price: 'Low', x: 22, y: 60 },
      { name: 'QuickBooks', price: 'Mid', x: 55, y: 55 },
    ],
    healthtech: [
      { name: 'Epic Systems', price: 'Very High', x: 90, y: 80 },
      { name: 'Zocdoc', price: 'Mid', x: 45, y: 55 },
      { name: 'Doximity', price: 'Free', x: 15, y: 60 },
      { name: 'Veracuity', price: 'High', x: 72, y: 70 },
      { name: 'Hims & Hers', price: 'Mid', x: 48, y: 45 },
    ],
    deeptech: [
      { name: 'OpenAI', price: 'Usage', x: 38, y: 95 },
      { name: 'Anthropic', price: 'Usage', x: 35, y: 92 },
      { name: 'Cohere', price: 'Usage', x: 33, y: 80 },
      { name: 'Mistral AI', price: 'Usage', x: 20, y: 75 },
      { name: 'Hugging Face', price: 'Free/Paid', x: 15, y: 85 },
    ],
  };

  const comps = competitorSets[industry] || competitorSets['saas'];

  // Core features for matrix
  const featureList = [
    features[0] || 'Core Feature',
    features[1] || 'Integration Layer',
    features[2] || 'Analytics Dashboard',
    'API Access',
    'Mobile App',
    'AI Capabilities',
    'Collaboration',
    'Custom Workflows',
  ].slice(0, Math.min(features.length + 3, 8));

  // Build matrix rows: competitors + "Us"
  const rows = comps.map(c => ({
    name: c.name,
    price: c.price,
    x: c.x,
    y: c.y,
    isUs: false,
    features: featureList.map((_, i) => {
      const r = Math.random();
      return i < 3 ? (r > 0.3 ? 'yes' : 'partial') : (r > 0.5 ? 'yes' : r > 0.25 ? 'partial' : 'no');
    }),
  }));

  // "Us" row - stronger in first features
  rows.push({
    name: '⭐ Your Product',
    price: 'TBD',
    x: 42,
    y: 88,
    isUs: true,
    features: featureList.map((_, i) => (i < features.length ? 'yes' : i < features.length + 2 ? 'partial' : 'no')),
  });

  return { rows, featureList };
}

// =============================================
//  INSIGHTS GENERATOR
// =============================================
function generateInsights(concept, audience, features, industry) {
  return [
    {
      icon: '🏆',
      title: 'Competitive Opportunity',
      text: `Your positioning shows a clear gap in the ${industry.toUpperCase()} space around AI-native workflow automation. No direct competitor has achieved feature parity combined with your proposed pricing.`,
    },
    {
      icon: '⚡',
      title: 'Speed-to-Market Advantage',
      text: `Focus on ${features.slice(0, 2).join(' and ')} for your MVP. These represent the highest-impact, lowest-complexity features based on competitive analysis.`,
    },
    {
      icon: '🎯',
      title: 'Differentiation Vector',
      text: `Lean into your AI capabilities and superior onboarding UX. Competitors consistently score poorly on time-to-value for new users — this is your beachhead.`,
    },
    {
      icon: '⚠️',
      title: 'Watch This Space',
      text: `Monitor incumbent feature releases closely. Large players have 3-6 month shipping cycles. Your window to capture early adopters before they respond is limited.`,
    },
    {
      icon: '💡',
      title: 'Pricing Strategy',
      text: `Market data suggests a freemium entry with a $49-99/mo Pro tier captures maximum conversion. Consider usage-based pricing as you scale past 500 customers.`,
    },
    {
      icon: '🤝',
      title: 'Partnership Leverage',
      text: `Integration partnerships with top 3 tools in your category (Slack, HubSpot, Zapier) could provide 35%+ of initial growth via co-marketing and cross-promotion.`,
    },
  ];
}

// =============================================
//  RENDER: CANVAS OUTPUT
// =============================================
function renderCanvasOutput(data) {
  // Value Prop
  const vpGrid = document.getElementById('vp-grid');
  vpGrid.innerHTML = data.valueProps.flatMap(vp => [
    `<div class="vp-cell"><div class="vp-cell-label pain">🔴 Pain</div><div class="vp-cell-content">${escapeHtml(vp.pain)}</div></div>`,
    `<div class="vp-cell"><div class="vp-cell-label gain">🟢 Gain</div><div class="vp-cell-content">${escapeHtml(vp.gain)}</div></div>`,
    `<div class="vp-cell"><div class="vp-cell-label job">🔵 Job</div><div class="vp-cell-content">${escapeHtml(vp.job)}</div></div>`,
  ]).join('');

  // JTBD
  const jtbdList = document.getElementById('jtbd-list');
  jtbdList.innerHTML = data.jtbd.map(j => `
    <div class="jtbd-item">
      <span class="jtbd-type ${j.type}">${j.type}</span>
      <span class="jtbd-text">${escapeHtml(j.text)}</span>
    </div>
  `).join('');

  // Risks
  const riskList = document.getElementById('risk-list');
  riskList.innerHTML = data.risks.map(r => `
    <div class="risk-item">
      <div class="risk-severity-bar ${r.severity}"></div>
      <div class="risk-content">
        <div class="risk-title">${escapeHtml(r.title)}</div>
        <div class="risk-desc">${escapeHtml(r.desc)}</div>
      </div>
      <span class="risk-badge ${r.severity}">${r.severity}</span>
    </div>
  `).join('');

  // GTM
  const gtmChannels = document.getElementById('gtm-channels');
  gtmChannels.innerHTML = data.gtmChannels.map(c => `
    <div class="gtm-channel">
      <span class="gtm-channel-name">${escapeHtml(c.name)}</span>
      <div class="gtm-bar-track">
        <div class="gtm-bar-fill" style="width: 0%; background: ${c.color};" data-target="${c.pct}"></div>
      </div>
      <span class="gtm-pct">${c.pct}%</span>
    </div>
  `).join('');

  // Show output
  document.getElementById('canvas-empty-state').classList.add('hidden');
  document.getElementById('canvas-output').classList.remove('hidden');

  // Animate GTM bars
  setTimeout(() => {
    document.querySelectorAll('.gtm-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.target + '%';
    });
  }, 100);
}

// =============================================
//  RENDER: PMF SCORE
// =============================================
function renderPmfScore(data) {
  const { total, breakdown } = data.pmfScore;

  document.getElementById('pmf-scorecard').classList.remove('hidden');
  document.getElementById('pmf-score-val').textContent = total;

  setTimeout(() => {
    document.getElementById('pmf-score-bar').style.width = total + '%';
  }, 100);

  const breakdownEl = document.getElementById('scorecard-breakdown');
  breakdownEl.innerHTML = breakdown.map(b => `
    <div class="score-item">
      <span class="score-item-label">${b.label}</span>
      <span class="score-item-val">${b.val}/${b.max}</span>
    </div>
  `).join('');
}

// =============================================
//  RENDER: BACKLOG
// =============================================
function renderBacklog(data) {
  const tbody = document.getElementById('backlog-tbody');
  const stories = data.backlog;

  const totalPoints = stories.reduce((s, st) => s + st.points, 0);
  document.getElementById('sprint-pts').textContent = `${totalPoints} Total Story Points`;

  tbody.innerHTML = stories.map(story => `
    <tr data-moscow="${story.moscow}" class="story-row">
      <td><span class="story-id">${story.id}</span></td>
      <td><span class="epic-tag" style="background:${story.epic.bg};color:${story.epic.color}">${story.epic.name}</span></td>
      <td class="story-text">
        <div class="as-a">As a <strong>${escapeHtml(story.asA)}</strong>,</div>
        <div class="want-to">I want to ${escapeHtml(story.wantTo)},</div>
        <div class="so-that">so that ${escapeHtml(story.soThat)}</div>
      </td>
      <td><span class="priority-badge ${story.priority.toLowerCase()}">${story.priority}</span></td>
      <td><span class="moscow-tag ${story.moscow}">${story.moscow.toUpperCase()}</span></td>
      <td>
        <div class="effort-dots">
          ${[1,2,3,4,5].map(i => `<div class="effort-dot ${i <= story.effort ? 'filled' : ''}"></div>`).join('')}
        </div>
      </td>
      <td>
        <div class="impact-ring" style="background:${story.impact >= 8 ? 'rgba(52,211,153,0.12)' : story.impact >= 6 ? 'rgba(251,191,36,0.12)' : 'rgba(248,113,113,0.1)'};color:${story.impact >= 8 ? '#34d399' : story.impact >= 6 ? '#fbbf24' : '#f87171'}">${story.impact}</div>
      </td>
      <td><span class="points-badge">${story.points}pt</span></td>
      <td><span class="sprint-chip">${story.sprint}</span></td>
    </tr>
  `).join('');

  document.getElementById('backlog-empty').classList.add('hidden');
  document.getElementById('backlog-board').classList.remove('hidden');
}

// =============================================
//  FILTER BACKLOG
// =============================================
function filterBacklog(filter, btn) {
  document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');

  document.querySelectorAll('.story-row').forEach(row => {
    const moscow = row.dataset.moscow;
    if (filter === 'all' || moscow === filter) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

// =============================================
//  RENDER: COMPETITIVE
// =============================================
function renderCompetitive(data) {
  const { rows, featureList } = data.competitors;

  // Table header
  const thead = document.getElementById('comp-thead');
  thead.innerHTML = `<tr>
    <th>Competitor</th>
    <th>Pricing</th>
    ${featureList.map(f => `<th>${escapeHtml(f)}</th>`).join('')}
  </tr>`;

  // Table body
  const tbody = document.getElementById('comp-tbody');
  tbody.innerHTML = rows.map(row => `
    <tr class="${row.isUs ? 'is-us' : ''}">
      <td>${row.isUs ? `<strong>${escapeHtml(row.name)}</strong>` : escapeHtml(row.name)}</td>
      <td>${escapeHtml(row.price)}</td>
      ${row.features.map(f => `<td>${f === 'yes' ? '<span class="check-yes">✓</span>' : f === 'partial' ? '<span class="check-partial">◑</span>' : '<span class="check-no">—</span>'}</td>`).join('')}
    </tr>
  `).join('');

  // Insights
  const insightsEl = document.getElementById('comp-insights');
  insightsEl.innerHTML = data.insights.map(ins => `
    <div class="insight-card">
      <div class="insight-icon">${ins.icon}</div>
      <div class="insight-title">${escapeHtml(ins.title)}</div>
      <div class="insight-text">${escapeHtml(ins.text)}</div>
    </div>
  `).join('');

  document.getElementById('comp-empty').classList.add('hidden');
  document.getElementById('comp-content').classList.remove('hidden');

  setTimeout(() => drawPositioningChart(data), 100);
}

// =============================================
//  DRAW: POSITIONING CHART (Canvas API)
// =============================================
function drawPositioningChart(data) {
  const canvas = document.getElementById('positioning-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  // Background
  ctx.fillStyle = '#0f1724';
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 12);
  ctx.fill();

  // Grid
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(W * i / 5, 30); ctx.lineTo(W * i / 5, H - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(30, H * i / 5); ctx.lineTo(W - 30, H * i / 5); ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(30, H / 2); ctx.lineTo(W - 30, H / 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W / 2, 30); ctx.lineTo(W / 2, H - 30); ctx.stroke();

  // Axis labels
  ctx.fillStyle = 'rgba(139,154,181,0.8)';
  ctx.font = '11px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('← Premium / High Price', W * 0.8, H / 2 + 18);
  ctx.fillText('Free / Low Price →', W * 0.2, H / 2 + 18);
  ctx.save(); ctx.translate(18, H / 2); ctx.rotate(-Math.PI / 2);
  ctx.fillText('Feature-Rich ↑', 0, 0); ctx.restore();
  ctx.save(); ctx.translate(18, H * 0.8); ctx.rotate(-Math.PI / 2);
  ctx.fillText('↓ Basic', 0, 0); ctx.restore();

  // Plot competitors
  const { rows } = data.competitors;
  rows.forEach(comp => {
    const px = 30 + (comp.x / 100) * (W - 60);
    const py = H - 30 - (comp.y / 100) * (H - 60);

    // Glow
    if (comp.isUs) {
      const grad = ctx.createRadialGradient(px, py, 0, px, py, 28);
      grad.addColorStop(0, 'rgba(91,141,255,0.3)');
      grad.addColorStop(1, 'rgba(91,141,255,0)');
      ctx.beginPath();
      ctx.arc(px, py, 28, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Dot
    ctx.beginPath();
    ctx.arc(px, py, comp.isUs ? 10 : 7, 0, Math.PI * 2);
    ctx.fillStyle = comp.isUs ? '#5b8dff' : 'rgba(157,124,255,0.7)';
    ctx.fill();
    ctx.strokeStyle = comp.isUs ? '#7aaeff' : 'rgba(157,124,255,0.3)';
    ctx.lineWidth = comp.isUs ? 2 : 1;
    ctx.stroke();

    // Label
    ctx.fillStyle = comp.isUs ? '#e8edf7' : 'rgba(139,154,181,0.9)';
    ctx.font = comp.isUs ? 'bold 11px Inter, sans-serif' : '10px Inter, sans-serif';
    ctx.textAlign = 'center';
    const label = comp.isUs ? '⭐ You' : comp.name;
    ctx.fillText(label, px, py - 14);
  });
}

// =============================================
//  RUNWAY CALCULATOR
// =============================================
function recalcRunway() {
  const funding = parseFloat(document.getElementById('initial-funding').value) || 0;
  const initRevenue = parseFloat(document.getElementById('monthly-revenue').value) || 0;
  const revenueGrowth = parseFloat(document.getElementById('revenue-growth').value) / 100 || 0;
  const salaries = parseFloat(document.getElementById('burn-salaries').value) || 0;
  const infra = parseFloat(document.getElementById('burn-infra').value) || 0;
  const marketing = parseFloat(document.getElementById('burn-marketing').value) || 0;
  const other = parseFloat(document.getElementById('burn-other').value) || 0;
  const arpu = parseFloat(document.getElementById('arpu').value) || 99;
  const churnRate = parseFloat(document.getElementById('churn-rate').value) / 100 || 0.03;
  const cac = parseFloat(document.getElementById('cac').value) || 250;
  const targetCustomers = parseFloat(document.getElementById('target-customers').value) || 100;

  const totalBurn = salaries + infra + marketing + other;

  // Project 24 months
  const months = 24;
  const cashData = [], revenueData = [], burnData = [], labels = [];
  let cash = funding;
  let revenue = initRevenue;
  let runwayMonths = 0;
  let breakevenMonth = null;

  for (let m = 0; m < months; m++) {
    labels.push(`M${m + 1}`);
    const netBurn = Math.max(totalBurn - revenue, 0);
    cash = Math.max(cash - netBurn, -1000000);
    cashData.push(Math.round(cash));
    revenueData.push(Math.round(revenue));
    burnData.push(Math.round(totalBurn));

    if (cash > 0) runwayMonths = m + 1;
    if (revenue >= totalBurn && breakevenMonth === null) breakevenMonth = m + 1;

    revenue = revenue * (1 + revenueGrowth);
  }

  // LTV & LTV:CAC
  const ltv = churnRate > 0 ? (arpu / churnRate) : arpu * 24;
  const ltvCac = cac > 0 ? (ltv / cac).toFixed(1) : '∞';

  // Update KPIs
  document.getElementById('kpi-runway-val').textContent = runwayMonths > 0 ? runwayMonths : '0';
  document.getElementById('kpi-breakeven-val').textContent = breakevenMonth ? `M${breakevenMonth}` : '24+';
  document.getElementById('kpi-ltv-val').textContent = `$${formatK(ltv)}`;
  document.getElementById('kpi-ltvCAC-val').textContent = ltvCac + 'x';

  // Color KPIs
  const runwayKpi = document.getElementById('kpi-runway');
  runwayKpi.style.borderColor = runwayMonths < 6 ? 'rgba(248,113,113,0.3)' : runwayMonths < 12 ? 'rgba(251,191,36,0.3)' : 'rgba(52,211,153,0.3)';
  document.getElementById('kpi-runway-val').style.color = runwayMonths < 6 ? '#f87171' : runwayMonths < 12 ? '#fbbf24' : '#34d399';

  // Draw chart
  drawRunwayChart(labels, cashData, revenueData, burnData);

  // Milestones
  renderMilestones(runwayMonths, breakevenMonth, targetCustomers, initRevenue, revenueGrowth, totalBurn);

  // Scenarios
  renderScenarios(runwayMonths, totalBurn, initRevenue, funding);
}

function drawRunwayChart(labels, cashData, revenueData, burnData) {
  const canvas = document.getElementById('runway-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  ctx.clearRect(0, 0, W, H);

  const paddingLeft = 65, paddingRight = 20, paddingTop = 20, paddingBottom = 35;
  const chartW = W - paddingLeft - paddingRight;
  const chartH = H - paddingTop - paddingBottom;

  if (!labels || labels.length === 0) {
    // Draw placeholder
    ctx.fillStyle = 'rgba(139,154,181,0.3)';
    ctx.font = '13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Configure inputs to see projection', W / 2, H / 2);
    return;
  }

  const allVals = [...cashData, ...revenueData, ...burnData];
  const maxVal = Math.max(...allVals.filter(v => v >= 0));
  const minVal = Math.min(...allVals);
  const range = maxVal - minVal || 1;

  function toX(i) { return paddingLeft + (i / (labels.length - 1)) * chartW; }
  function toY(v) { return paddingTop + chartH - ((v - minVal) / range) * chartH; }

  // Grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const y = paddingTop + (i / 5) * chartH;
    ctx.beginPath(); ctx.moveTo(paddingLeft, y); ctx.lineTo(W - paddingRight, y); ctx.stroke();
    const val = maxVal - (i / 5) * (maxVal - minVal);
    ctx.fillStyle = 'rgba(139,154,181,0.5)';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('$' + formatK(val), paddingLeft - 6, y + 4);
  }

  // Zero line
  if (minVal < 0) {
    const zeroY = toY(0);
    ctx.strokeStyle = 'rgba(248,113,113,0.3)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(paddingLeft, zeroY); ctx.lineTo(W - paddingRight, zeroY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(248,113,113,0.5)';
    ctx.font = '9px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ZERO', paddingLeft + 4, zeroY - 4);
  }

  // Draw area under cash line
  const cashGrad = ctx.createLinearGradient(0, paddingTop, 0, paddingTop + chartH);
  cashGrad.addColorStop(0, 'rgba(91,141,255,0.25)');
  cashGrad.addColorStop(1, 'rgba(91,141,255,0.0)');

  ctx.beginPath();
  ctx.moveTo(toX(0), toY(cashData[0]));
  cashData.forEach((v, i) => ctx.lineTo(toX(i), toY(v)));
  ctx.lineTo(toX(cashData.length - 1), paddingTop + chartH);
  ctx.lineTo(toX(0), paddingTop + chartH);
  ctx.closePath();
  ctx.fillStyle = cashGrad;
  ctx.fill();

  // Draw lines
  function drawLine(data, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    data.forEach((v, i) => i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v)));
    ctx.stroke();
  }

  drawLine(cashData, '#5b8dff', 2.5);
  drawLine(revenueData, '#34d399', 2);
  drawLine(burnData, 'rgba(248,113,113,0.7)', 1.5);

  // X-axis labels
  ctx.fillStyle = 'rgba(139,154,181,0.6)';
  ctx.font = '9px Inter, sans-serif';
  ctx.textAlign = 'center';
  labels.forEach((l, i) => {
    if (i % 4 === 0 || i === labels.length - 1) {
      ctx.fillText(l, toX(i), H - paddingBottom + 18);
    }
  });
}

function renderMilestones(runway, breakeven, targetCustomers, initRevenue, growthRate, burn) {
  const container = document.getElementById('milestones-timeline');
  const milestones = [];

  if (breakeven) {
    milestones.push({
      month: `Month ${breakeven}`,
      label: '🎯 Revenue ≥ Burn (Break-even)',
      detail: `Monthly revenue covers total burn of $${formatK(burn)}/mo`,
      color: '#34d399',
    });
  }

  const targetRevMonth = targetCustomers > 0 && initRevenue > 0 ?
    Math.ceil(Math.log(targetCustomers * 99 / initRevenue) / Math.log(1 + growthRate)) : 18;
  milestones.push({
    month: `Month ${Math.min(targetRevMonth, 24)}`,
    label: `🏆 ${targetCustomers} Paying Customers`,
    detail: `Projected MRR: $${formatK(targetCustomers * 99)}`,
    color: '#5b8dff',
  });

  milestones.push({
    month: `Month ${Math.min(Math.floor(runway * 0.6), 18)}`,
    label: '🚀 Series Seed / Bridge Round',
    detail: `Ideal raise window before cash reserves drop below 6-month threshold`,
    color: '#9d7cff',
  });

  if (runway < 18) {
    milestones.push({
      month: `Month ${runway}`,
      label: '⚠️ Cash Out (Current Trajectory)',
      detail: `Increase revenue or reduce burn to extend runway`,
      color: '#f87171',
    });
  }

  container.innerHTML = milestones.sort((a, b) => {
    const mA = parseInt(a.month.replace(/\D/g, '')) || 99;
    const mB = parseInt(b.month.replace(/\D/g, '')) || 99;
    return mA - mB;
  }).map(m => `
    <div class="milestone-item">
      <div class="milestone-dot" style="background:${m.color};box-shadow:0 0 8px ${m.color}55"></div>
      <div class="milestone-content">
        <div class="milestone-month">${m.month}</div>
        <div class="milestone-label">${m.label}</div>
        <div class="milestone-detail">${m.detail}</div>
      </div>
    </div>
  `).join('');
}

function renderScenarios(baseRunway, burn, initRevenue, funding) {
  const bearRunway = Math.max(Math.floor(baseRunway * 0.6), 1);
  const bullRunway = Math.min(Math.floor(baseRunway * 1.6), 36);

  document.getElementById('scenario-grid').innerHTML = `
    <div class="scenario-item bear">
      <div class="scenario-label">Bear Case</div>
      <div class="scenario-runway">${bearRunway}mo</div>
      <div class="scenario-desc">40% lower revenue growth, higher churn. Needs bridge round by M${Math.floor(bearRunway * 0.7)}.</div>
    </div>
    <div class="scenario-item base">
      <div class="scenario-label">Base Case</div>
      <div class="scenario-runway">${baseRunway}mo</div>
      <div class="scenario-desc">Current model. Raise Series A at M${Math.floor(baseRunway * 0.75)} to maintain momentum.</div>
    </div>
    <div class="scenario-item bull">
      <div class="scenario-label">Bull Case</div>
      <div class="scenario-runway">${bullRunway}mo</div>
      <div class="scenario-desc">60% faster growth, viral loops kick in. Profitable by M${Math.min(bullRunway, 20)}.</div>
    </div>
  `;
}

// =============================================
//  AI STATUS
// =============================================
function updateAiStatus(status) {
  const el = document.getElementById('ai-status');
  const pulse = el.querySelector('.ai-pulse');
  const label = el.querySelector('span');
  if (status === 'thinking') {
    pulse.style.background = '#f5a623';
    pulse.style.boxShadow = '0 0 8px rgba(245,166,35,0.5)';
    label.textContent = 'AI Thinking...';
  } else {
    pulse.style.background = '#34d399';
    pulse.style.boxShadow = '';
    label.textContent = 'AI Ready';
  }
}

// =============================================
//  TOAST
// =============================================
function showToast(msg, icon = '✓', color = '#34d399') {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  const toastIcon = document.getElementById('toast-icon');
  toastMsg.textContent = msg;
  toastIcon.textContent = icon;
  toastIcon.style.background = color;
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3500);
}

// =============================================
//  HIGHLIGHT EMPTY FIELD
// =============================================
function highlightEmpty(id, message) {
  const el = document.getElementById(id);
  el.style.borderColor = 'rgba(248,113,113,0.6)';
  el.focus();
  setTimeout(() => el.style.borderColor = '', 2000);
  showToast(message, '⚠️', '#f5a623');
}

// =============================================
//  EXPORT
// =============================================
function exportCanvas() {
  if (!state.generated) {
    showToast('Generate analysis first before exporting', '⚠️', '#f5a623');
    return;
  }
  const data = state.analysisData;
  let md = `# VentureCanvas Export\n`;
  md += `**Generated:** ${new Date().toLocaleDateString()}\n\n`;
  md += `## Product Concept\n${data.concept}\n\n`;
  md += `## Target Audience\n${data.audience}\n\n`;
  md += `## Core Features\n${data.features.map(f => `- ${f}`).join('\n')}\n\n`;
  md += `## PMF Score: ${data.pmfScore.total}/100\n\n`;
  md += `## User Story Backlog\n`;
  md += `| ID | Epic | User Story | MoSCoW | Points |\n|---|---|---|---|---|\n`;
  data.backlog.forEach(s => {
    md += `| ${s.id} | ${s.epic.name} | As a ${s.asA}, I want to ${s.wantTo} | ${s.moscow.toUpperCase()} | ${s.points} |\n`;
  });

  const blob = new Blob([md], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'venture-canvas-export.md';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Canvas exported as Markdown!', '↓', '#5b8dff');
}

// =============================================
//  UTILITY
// =============================================
function formatK(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return Math.round(n).toLocaleString();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// =============================================
//  INIT
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  // Add some starter features for demo readiness
  // Runway init
  recalcRunway();

  // Keyboard shortcut: Ctrl+Enter to generate
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') generateAll();
  });
});
