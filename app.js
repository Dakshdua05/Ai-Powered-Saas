(function () {
  const STORAGE_KEY = "jobfit-ai-state-v1";
  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const now = new Date();

  const plans = {
    free: {
      name: "Free",
      price: 0,
      limit: 3,
      features: ["3 resume analyses per month", "Basic match score", "Keyword gap preview", "Analysis history"],
    },
    pro: {
      name: "Pro",
      price: 19,
      limit: 50,
      features: ["50 analyses per month", "Full AI analysis", "ATS score", "PDF report downloads", "Summary and bullet rewriting"],
    },
    agency: {
      name: "Agency",
      price: 79,
      limit: 500,
      features: ["High-volume analysis", "Team-ready dashboard", "Bulk workflow foundation", "Priority support", "Admin analytics"],
    },
  };

  const importantKeywords = [
    "react",
    "next.js",
    "typescript",
    "javascript",
    "node.js",
    "express",
    "nest.js",
    "python",
    "django",
    "fastapi",
    "java",
    "spring",
    "postgresql",
    "mysql",
    "mongodb",
    "redis",
    "docker",
    "kubernetes",
    "aws",
    "azure",
    "gcp",
    "ci/cd",
    "github actions",
    "rest api",
    "graphql",
    "unit testing",
    "jest",
    "cypress",
    "playwright",
    "tailwind",
    "prisma",
    "supabase",
    "stripe",
    "razorpay",
    "authentication",
    "oauth",
    "microservices",
    "machine learning",
    "data analysis",
    "analytics",
    "seo",
    "accessibility",
    "agile",
    "scrum",
    "leadership",
    "mentoring",
    "communication",
    "problem solving",
    "deployment",
    "performance optimization",
    "responsive design",
    "api integration",
    "database design",
    "security",
  ];

  const stopWords = new Set(
    [
      "the",
      "and",
      "for",
      "with",
      "that",
      "this",
      "from",
      "you",
      "your",
      "our",
      "are",
      "will",
      "have",
      "has",
      "into",
      "about",
      "work",
      "role",
      "team",
      "job",
      "description",
      "candidate",
      "responsibilities",
      "requirements",
      "preferred",
      "experience",
      "years",
      "using",
      "build",
      "building",
      "develop",
      "developer",
      "engineer",
      "good",
      "strong",
      "plus",
      "nice",
      "must",
      "should",
      "ability",
      "skills",
      "skill",
      "knowledge",
      "understanding",
    ].filter(Boolean)
  );

  const icons = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    "user-plus": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>',
    "log-out": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>',
    "arrow-right": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 5l7 7-7 7"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>',
    gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.9 19a9 9 0 1 1 14.2 0"/><path d="M12 13l4-5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3z"/><path d="M5 14l.9 2.1L8 17l-2.1.9L5 20l-.9-2.1L2 17l2.1-.9L5 14z"/><path d="M19 14l.7 1.8L22 17l-2.3 1.2L19 20l-.7-1.8L16 17l2.3-1.2L19 14z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/></svg>',
    "credit-card": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18v12H3z"/><path d="M3 10h18M7 15h2"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1A2 2 0 1 1 7.2 4l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1A2 2 0 1 1 20 7.2l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.6 1z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v6h6"/><path d="M12 7v5l4 2"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h18v14H3z"/><path d="M3 7a3 3 0 0 1 3-3h14v4"/><path d="M16 14h4"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="7" r="4"/></svg>',
    admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l8 4v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V7l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 16H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h20v16H4z"/><path d="M22 6l-8 7-8-7"/></svg>',
  };

  let state = loadState();
  let draft = {
    fileName: "",
    fileSize: 0,
    fileType: "",
    extractedText: "",
  };

  const app = document.getElementById("app");
  const navToggle = document.getElementById("navToggle");
  const logoutButton = document.getElementById("logoutButton");

  navToggle.addEventListener("click", () => {
    document.body.classList.toggle("menu-open");
  });

  logoutButton.addEventListener("click", () => {
    state.currentUserId = null;
    saveState();
    toast("You have been logged out.", "success");
    navigate("/login");
  });

  window.addEventListener("hashchange", () => {
    document.body.classList.remove("menu-open");
    render();
  });

  render();

  function loadState() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      const seeded = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    try {
      const parsed = JSON.parse(stored);
      return {
        ...createSeedState(),
        ...parsed,
        users: parsed.users || [],
        resumes: parsed.resumes || [],
        analyses: parsed.analyses || [],
        payments: parsed.payments || [],
        logs: parsed.logs || [],
      };
    } catch (error) {
      const seeded = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
  }

  function createSeedState() {
    const demoResumeId = "resume-demo";
    const demoAnalysisId = "analysis-demo";
    const demoAnalysis = analyzeResume({
      resumeText: sampleResumeText(),
      jobDescription: sampleJobDescription(),
      jobTitle: "Full Stack Developer",
      companyName: "Northstar Labs",
      targetRole: "Full Stack Developer",
    });

    return {
      currentUserId: null,
      users: [
        {
          id: "user-demo",
          name: "Demo User",
          email: "demo@jobfit.ai",
          password: "Demo@123",
          role: "user",
          plan: "pro",
          subscriptionStatus: "active",
          emailVerified: true,
          disabled: false,
          createdAt: isoDaysAgo(12),
        },
        {
          id: "user-admin",
          name: "Admin User",
          email: "admin@jobfit.ai",
          password: "Admin@123",
          role: "admin",
          plan: "agency",
          subscriptionStatus: "active",
          emailVerified: true,
          disabled: false,
          createdAt: isoDaysAgo(20),
        },
      ],
      resumes: [
        {
          id: demoResumeId,
          userId: "user-demo",
          fileName: "full-stack-resume.pdf",
          fileUrl: "local://full-stack-resume.pdf",
          extractedText: sampleResumeText(),
          createdAt: isoDaysAgo(2),
        },
      ],
      analyses: [
        {
          id: demoAnalysisId,
          userId: "user-demo",
          resumeId: demoResumeId,
          jobTitle: "Full Stack Developer",
          companyName: "Northstar Labs",
          targetRole: "Full Stack Developer",
          jobDescription: sampleJobDescription(),
          createdAt: isoDaysAgo(2),
          ...demoAnalysis,
        },
      ],
      payments: [
        {
          id: "payment-demo",
          userId: "user-demo",
          amount: 19,
          currency: "USD",
          paymentProvider: "Stripe",
          paymentStatus: "paid",
          transactionId: "txn_demo_pro",
          createdAt: isoDaysAgo(12),
        },
      ],
      logs: [
        {
          id: "log-seed",
          type: "analysis.completed",
          message: "Demo analysis completed successfully.",
          createdAt: isoDaysAgo(2),
        },
      ],
    };
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function render() {
    syncNav();
    const route = getRoute();
    const protectedPrefixes = ["/dashboard", "/admin"];
    const requiresAuth = protectedPrefixes.some((prefix) => route.path.startsWith(prefix));

    if (requiresAuth && !currentUser()) {
      app.innerHTML = renderAuthNotice();
      afterRender();
      return;
    }

    if (route.path.startsWith("/admin") && currentUser()?.role !== "admin") {
      app.innerHTML = renderForbidden();
      afterRender();
      return;
    }

    if (route.path === "/" || route.path === "") app.innerHTML = renderHome();
    else if (route.path === "/pricing") app.innerHTML = renderPricing();
    else if (route.path === "/login") app.innerHTML = renderLogin();
    else if (route.path === "/register") app.innerHTML = renderRegister();
    else if (route.path === "/dashboard") app.innerHTML = dashboardLayout("dashboard", renderDashboard());
    else if (route.path === "/dashboard/new-analysis") app.innerHTML = dashboardLayout("new-analysis", renderNewAnalysis());
    else if (route.path.startsWith("/dashboard/analysis/")) app.innerHTML = dashboardLayout("history", renderResult(route.path.split("/").pop()));
    else if (route.path === "/dashboard/billing") app.innerHTML = dashboardLayout("billing", renderBilling());
    else if (route.path === "/dashboard/profile") app.innerHTML = dashboardLayout("profile", renderProfile());
    else if (route.path === "/admin") app.innerHTML = dashboardLayout("admin", renderAdmin(), true);
    else app.innerHTML = renderNotFound();

    afterRender();
  }

  function afterRender() {
    applyIcons();
    bindCommonEvents();
    app.focus({ preventScroll: true });
  }

  function getRoute() {
    const hash = window.location.hash || "#/";
    const raw = hash.slice(1).split("?")[0];
    return { path: raw.startsWith("/") ? raw : `/${raw}` };
  }

  function navigate(path) {
    window.location.hash = `#${path}`;
  }

  function syncNav() {
    const user = currentUser();
    document.querySelectorAll("[data-user-link]").forEach((element) => element.classList.toggle("hidden", !user));
    document.querySelectorAll("[data-guest-link]").forEach((element) => element.classList.toggle("hidden", !!user));
    document.querySelectorAll("[data-auth-link]").forEach((element) => element.classList.toggle("hidden", !user));
    document.querySelectorAll("[data-admin-link]").forEach((element) => {
      element.classList.toggle("hidden", !user || user.role !== "admin");
    });
  }

  function currentUser() {
    return state.users.find((user) => user.id === state.currentUserId) || null;
  }

  function setCurrentUser(nextUser) {
    state.currentUserId = nextUser.id;
    saveState();
    syncNav();
  }

  function renderHome() {
    return `
      <section class="hero-wrap">
        <div class="page hero">
          <div class="hero-copy">
            <p class="eyebrow"><span></span> AI resume analyzer SaaS</p>
            <h1>JobFit AI</h1>
            <p class="lead">Optimize your resume for any job with ATS scoring, match percentage, missing keywords, tailored improvement suggestions, and downloadable reports.</p>
            <div class="hero-actions">
              <a class="button button-primary" href="${currentUser() ? "#/dashboard/new-analysis" : "#/register"}">
                <span data-icon="sparkles"></span>
                Analyze my resume
              </a>
              <a class="button button-secondary" href="#/pricing">
                <span data-icon="credit-card"></span>
                View pricing
              </a>
            </div>
            <div class="hero-metrics" aria-label="Product highlights">
              <div class="metric-pill"><strong>ATS</strong><span>Resume compatibility scoring</span></div>
              <div class="metric-pill"><strong>100%</strong><span>Structured analysis output</span></div>
              <div class="metric-pill"><strong>PDF</strong><span>Reports for Pro users</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section page">
        <div class="section-header">
          <div class="section-title">
            <h2>How It Works</h2>
            <p>Upload a resume, add the job description, and receive focused guidance that maps your experience to the role.</p>
          </div>
        </div>
        <div class="grid grid-3">
          ${stepCard(1, "Upload Resume", "PDF and DOCX validation with file-size checks and a secure storage model.")}
          ${stepCard(2, "Add Job Description", "Capture job title, company, target role, and the full posting for context.")}
          ${stepCard(3, "Review Report", "See match score, ATS score, missing keywords, rewrite ideas, and next steps.")}
        </div>
      </section>

      <section class="section page compact">
        <div class="section-header">
          <div class="section-title">
            <h2>Everything an MVP Needs</h2>
            <p>The app includes authentication, usage limits, payment-ready plans, analysis history, admin analytics, and downloadable reports.</p>
          </div>
        </div>
        <div class="grid grid-3">
          ${featureCard("gauge", "ATS Score", "Estimate how well the resume structure, readability, sections, and keywords fit ATS expectations.")}
          ${featureCard("search", "Keyword Gap Analysis", "Find important job-posting keywords missing from the resume.")}
          ${featureCard("sparkles", "AI Suggestions", "Generate a stronger summary, practical edits, and improved achievement bullets.")}
          ${featureCard("file", "Analysis History", "Save every report so users can revisit older resume and job combinations.")}
          ${featureCard("download", "PDF Reports", "Generate downloadable report files for Pro and Agency users.")}
          ${featureCard("shield", "Admin Controls", "Track users, subscriptions, usage, and manually adjust plans.")}
        </div>
      </section>

      ${pricingSection(false)}

      <section class="section page">
        <div class="section-header">
          <div class="section-title">
            <h2>FAQ</h2>
            <p>Answers for users evaluating resume privacy, uploads, scoring, and billing.</p>
          </div>
        </div>
        <div class="faq-list">
          ${faq("Is my resume data secure?", "In this local demo, resume data stays in browser storage. The production schema separates users, resumes, analyses, subscriptions, and payments with owner checks.")}
          ${faq("Can I upload PDF and DOCX files?", "Yes. The upload flow validates PDF and DOCX files and rejects unsupported formats or files above 5 MB.")}
          ${faq("How accurate is the ATS score?", "The demo uses a deterministic scoring model. In production, the AI service should validate a structured JSON response from an AI model before saving results.")}
          ${faq("Can I cancel anytime?", "Yes. The billing page includes a cancellation flow and plan status updates for the SaaS workflow.")}
        </div>
      </section>
    `;
  }

  function renderPricing() {
    return `
      <section class="section page">
        <div class="section-header">
          <div class="section-title">
            <p class="eyebrow"><span></span> Pricing</p>
            <h1>Plans for every job search</h1>
            <p>Start free, upgrade for full analysis and PDF reports, or use the agency tier for high-volume coaching workflows.</p>
          </div>
        </div>
        ${pricingCards(true)}
      </section>
    `;
  }

  function pricingSection(includeTopPadding) {
    return `
      <section class="section page ${includeTopPadding ? "" : "compact"}">
        <div class="section-header">
          <div class="section-title">
            <h2>Pricing</h2>
            <p>Clear usage limits for Free, Pro, and Agency users.</p>
          </div>
          <a class="button button-secondary" href="#/pricing">
            <span data-icon="arrow-right"></span>
            Compare plans
          </a>
        </div>
        ${pricingCards(false)}
      </section>
    `;
  }

  function pricingCards(showActions) {
    return `
      <div class="grid grid-3">
        ${pricingCard("free", "Get started with focused scoring and basic keyword insights.", showActions)}
        ${pricingCard("pro", "Unlock full analysis, summary generation, bullet rewriting, and PDF exports.", showActions, true)}
        ${pricingCard("agency", "Support career coaches, teams, and placement workflows at higher volume.", showActions)}
      </div>
    `;
  }

  function pricingCard(planKey, description, showActions, highlight = false) {
    const plan = plans[planKey];
    const user = currentUser();
    const isCurrent = user?.plan === planKey;
    const actionLabel = isCurrent ? "Current plan" : planKey === "free" ? "Use free" : `Choose ${plan.name}`;
    return `
      <article class="card pricing-card ${highlight ? "highlight" : ""}">
        <div class="card-body">
          <span class="badge ${highlight ? "" : "indigo"}">${plan.name}</span>
          <h3>${plan.name} Plan</h3>
          <p>${description}</p>
          <div class="price">
            <strong>${plan.price ? `$${plan.price}` : "$0"}</strong>
            <span>/month</span>
          </div>
          <ul class="check-list">
            ${plan.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}
          </ul>
          ${
            showActions
              ? `<button class="button ${highlight ? "button-primary" : "button-secondary"} mt-auto" data-plan-action="${planKey}" ${isCurrent ? "disabled" : ""}>
                  <span data-icon="credit-card"></span>
                  ${actionLabel}
                </button>`
              : `<a class="button ${highlight ? "button-primary" : "button-secondary"} mt-auto" href="#/pricing">
                  <span data-icon="arrow-right"></span>
                  ${actionLabel}
                </a>`
          }
        </div>
      </article>
    `;
  }

  function renderLogin() {
    return `
      <section class="page auth-shell">
        <div class="auth-panel">
          <p class="eyebrow"><span></span> Secure dashboard access</p>
          <h1>Login</h1>
          <p>Demo credentials are available for both user and admin testing. Production auth should use hashed passwords, email verification, reset tokens, and optional Google login.</p>
        </div>
        <article class="card auth-card">
          <div class="card-body">
            <h2>Welcome back</h2>
            <form class="form" id="loginForm">
              <div class="field">
                <label for="loginEmail">Email</label>
                <input id="loginEmail" type="email" autocomplete="email" required value="demo@jobfit.ai" />
              </div>
              <div class="field">
                <label for="loginPassword">Password</label>
                <input id="loginPassword" type="password" autocomplete="current-password" required value="Demo@123" />
              </div>
              <button class="button button-primary" type="submit">
                <span data-icon="lock"></span>
                Login
              </button>
            </form>
            <div class="divider"></div>
            <div class="form-actions">
              <button class="button button-secondary" data-demo-login="user">
                <span data-icon="user"></span>
                Demo user
              </button>
              <button class="button button-secondary" data-demo-login="admin">
                <span data-icon="admin"></span>
                Admin
              </button>
              <button class="inline-link" id="forgotPasswordButton">Forgot password?</button>
            </div>
            <p class="hint">No account yet? <a class="inline-link" href="#/register">Create one</a>.</p>
          </div>
        </article>
      </section>
    `;
  }

  function renderRegister() {
    return `
      <section class="page auth-shell">
        <div class="auth-panel">
          <p class="eyebrow"><span></span> Free plan included</p>
          <h1>Create Account</h1>
          <p>New users start with 3 analyses per month, private dashboard history, usage tracking, and upgrade-ready billing.</p>
        </div>
        <article class="card auth-card">
          <div class="card-body">
            <h2>Start free</h2>
            <form class="form" id="registerForm">
              <div class="field">
                <label for="registerName">Name</label>
                <input id="registerName" type="text" autocomplete="name" required />
              </div>
              <div class="field">
                <label for="registerEmail">Email</label>
                <input id="registerEmail" type="email" autocomplete="email" required />
              </div>
              <div class="field">
                <label for="registerPassword">Password</label>
                <input id="registerPassword" type="password" autocomplete="new-password" minlength="6" required />
              </div>
              <button class="button button-primary" type="submit">
                <span data-icon="user-plus"></span>
                Register
              </button>
            </form>
            <p class="hint">Already registered? <a class="inline-link" href="#/login">Login</a>.</p>
          </div>
        </article>
      </section>
    `;
  }

  function dashboardLayout(active, content, adminMode = false) {
    const user = currentUser();
    const navItems = adminMode
      ? [{ key: "admin", icon: "admin", label: "Admin", href: "#/admin" }]
      : [
          { key: "dashboard", icon: "home", label: "Overview", href: "#/dashboard" },
          { key: "new-analysis", icon: "plus", label: "New Analysis", href: "#/dashboard/new-analysis" },
          { key: "history", icon: "history", label: "History", href: "#/dashboard" },
          { key: "billing", icon: "wallet", label: "Billing", href: "#/dashboard/billing" },
          { key: "profile", icon: "settings", label: "Profile", href: "#/dashboard/profile" },
        ];

    return `
      <div class="page dashboard-shell">
        <aside class="sidebar no-print">
          <nav class="sidebar-nav" aria-label="${adminMode ? "Admin" : "Dashboard"} navigation">
            ${navItems
              .map(
                (item) => `
                  <a class="${item.key === active ? "active" : ""}" href="${item.href}">
                    <span data-icon="${item.icon}"></span>
                    ${item.label}
                  </a>
                `
              )
              .join("")}
          </nav>
          ${
            user
              ? `<div class="divider" style="margin: 16px 0;"></div>
                <div class="card-body" style="padding: 6px;">
                  <span class="badge">${escapeHtml(plans[user.plan].name)}</span>
                  <p class="hint" style="margin: 10px 0 0;">${escapeHtml(user.name)}<br>${escapeHtml(user.email)}</p>
                </div>`
              : ""
          }
        </aside>
        <section class="workspace">${content}</section>
      </div>
    `;
  }

  function renderDashboard() {
    const user = currentUser();
    const userAnalyses = analysesForUser(user.id);
    const monthUsed = analysesThisMonth(user.id);
    const limit = plans[user.plan].limit;
    const remaining = Math.max(0, limit - monthUsed);
    const latest = userAnalyses.slice(0, 5);

    return `
      <div class="workspace-header">
        <div>
          <h1>Dashboard</h1>
          <p>Track resume analyses, current plan usage, saved reports, and job-match trends.</p>
        </div>
        <a class="button button-primary" href="#/dashboard/new-analysis">
          <span data-icon="plus"></span>
          New analysis
        </a>
      </div>

      <div class="grid grid-4">
        ${statCard("Plan", plans[user.plan].name, user.subscriptionStatus)}
        ${statCard("Used", `${monthUsed}`, `of ${limit} this month`)}
        ${statCard("Remaining", `${remaining}`, "analysis credits")}
        ${statCard("Reports", `${userAnalyses.length}`, "saved analyses")}
      </div>

      <article class="card">
        <div class="card-body">
          <div class="section-header" style="margin-bottom: 16px;">
            <div class="section-title">
              <h2>Monthly Usage</h2>
              <p>${remaining > 0 ? `${remaining} analyses remaining on the ${plans[user.plan].name} plan.` : "Your current analysis limit has been reached."}</p>
            </div>
            ${remaining === 0 ? `<a class="button button-primary" href="#/dashboard/billing"><span data-icon="credit-card"></span>Upgrade</a>` : ""}
          </div>
          <div class="usage-bar" aria-label="Monthly usage"><span style="width: ${Math.min(100, (monthUsed / limit) * 100)}%"></span></div>
        </div>
      </article>

      <article class="card">
        <div class="card-body">
          <div class="section-header" style="margin-bottom: 10px;">
            <div class="section-title">
              <h2>Recent Analyses</h2>
              <p>Saved resume reports with scores and final recommendations.</p>
            </div>
          </div>
          ${latest.length ? renderAnalysisTable(latest) : emptyState("file", "No analyses yet", "Run your first resume analysis to see history here.")}
        </div>
      </article>
    `;
  }

  function renderNewAnalysis() {
    const user = currentUser();
    const monthUsed = analysesThisMonth(user.id);
    const limit = plans[user.plan].limit;
    const locked = monthUsed >= limit;

    return `
      <div class="workspace-header">
        <div>
          <h1>New Analysis</h1>
          <p>Upload a PDF or DOCX resume, paste the job description, and generate a structured resume report.</p>
        </div>
        <span class="badge ${locked ? "rose" : "green"}">${monthUsed}/${limit} used</span>
      </div>

      ${
        locked
          ? `<article class="card"><div class="card-body">
              <h2>Monthly limit reached</h2>
              <p class="text-muted">You have reached your monthly analysis limit. Please upgrade your plan.</p>
              <a class="button button-primary" href="#/dashboard/billing"><span data-icon="credit-card"></span>Upgrade plan</a>
            </div></article>`
          : ""
      }

      <form class="analysis-layout" id="analysisForm">
        <article class="card">
          <div class="card-body">
            <h2>Resume</h2>
            <label class="upload-box" id="uploadBox">
              <input id="resumeFile" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" ${locked ? "disabled" : ""} />
              <span class="upload-content">
                <span class="upload-icon"><span data-icon="upload"></span></span>
                <strong>${draft.fileName ? escapeHtml(draft.fileName) : "Upload PDF or DOCX"}</strong>
                <span class="hint">${draft.fileSize ? `${formatBytes(draft.fileSize)} selected` : "Maximum file size is 5 MB."}</span>
              </span>
            </label>
            <div class="upload-track" style="margin-top: 14px;"><span id="uploadProgress" style="width: ${draft.fileName ? "100%" : "0%"}"></span></div>
            <div class="field" style="margin-top: 16px;">
              <label for="resumeText">Extracted resume text</label>
              <textarea id="resumeText" required ${locked ? "disabled" : ""}>${escapeHtml(draft.extractedText)}</textarea>
              <p class="hint">For the local demo, extracted text is editable after file validation. Production can replace this with PDF/DOCX parsing.</p>
            </div>
          </div>
        </article>

        <article class="card">
          <div class="card-body">
            <h2>Job Details</h2>
            <div class="form">
              <div class="grid grid-2">
                <div class="field">
                  <label for="jobTitle">Job title</label>
                  <input id="jobTitle" type="text" required value="Full Stack Developer" ${locked ? "disabled" : ""} />
                </div>
                <div class="field">
                  <label for="companyName">Company name</label>
                  <input id="companyName" type="text" value="Northstar Labs" ${locked ? "disabled" : ""} />
                </div>
              </div>
              <div class="field">
                <label for="targetRole">Target role</label>
                <select id="targetRole" ${locked ? "disabled" : ""}>
                  <option>Frontend Developer</option>
                  <option>Backend Developer</option>
                  <option selected>Full Stack Developer</option>
                  <option>Data Analyst</option>
                  <option>Product Manager</option>
                  <option>Software Engineer</option>
                </select>
              </div>
              <div class="field">
                <label for="jobDescription">Job description</label>
                <textarea id="jobDescription" required ${locked ? "disabled" : ""}>${escapeHtml(sampleJobDescription())}</textarea>
              </div>
              <button class="button button-primary" type="submit" ${locked ? "disabled" : ""}>
                <span data-icon="sparkles"></span>
                Analyze resume
              </button>
            </div>
          </div>
        </article>
      </form>
    `;
  }

  function renderResult(analysisId) {
    const user = currentUser();
    const analysis = state.analyses.find((item) => item.id === analysisId && item.userId === user.id);
    if (!analysis) {
      return emptyPage("file", "Report not found", "This analysis does not exist or is not available for your account.");
    }

    const canDownload = ["pro", "agency"].includes(user.plan);
    return `
      <div class="workspace-header">
        <div>
          <h1>Analysis Report</h1>
          <p>${escapeHtml(analysis.jobTitle)}${analysis.companyName ? ` at ${escapeHtml(analysis.companyName)}` : ""} - ${formatDate(analysis.createdAt)}</p>
        </div>
        <div class="row-actions no-print">
          <button class="button button-secondary" data-print-report="${analysis.id}">
            <span data-icon="print"></span>
            Print
          </button>
          <button class="button button-primary" data-download-report="${analysis.id}" ${canDownload ? "" : "disabled"}>
            <span data-icon="download"></span>
            Download PDF
          </button>
        </div>
      </div>

      ${!canDownload ? `<article class="card no-print"><div class="card-body"><span class="badge amber">Upgrade needed</span><p class="text-muted" style="margin: 12px 0 0;">PDF report downloads are available on Pro and Agency plans.</p></div></article>` : ""}

      <div class="results-grid">
        <div class="score-card">
          ${scoreCard("Resume Match", analysis.matchScore, "Match percentage", "")}
          ${scoreCard("ATS Score", analysis.atsScore, "ATS compatibility", "indigo")}
          <article class="card">
            <div class="card-body">
              <h2>Final Recommendation</h2>
              <span class="badge ${recommendationBadge(analysis.finalRecommendation)}">${escapeHtml(analysis.finalRecommendation)}</span>
            </div>
          </article>
        </div>
        <div class="grid">
          ${keywordsCard("Missing Keywords", analysis.missingKeywords, "missing")}
          ${listCard("Strong Areas", analysis.strongAreas)}
          ${listCard("Weak Areas", analysis.weakAreas, true)}
          ${listCard("Improvement Suggestions", analysis.suggestions)}
          <article class="card">
            <div class="card-body">
              <h2>Suggested Resume Summary</h2>
              <p class="text-muted">${escapeHtml(analysis.improvedSummary)}</p>
            </div>
          </article>
          <article class="card">
            <div class="card-body">
              <h2>Suggested Bullet Points</h2>
              <div class="bullet-rewrite">
                ${analysis.improvedBulletPoints
                  .map(
                    (pair) => `
                      <div class="rewrite-pair">
                        <small>Original</small>
                        <p>${escapeHtml(pair.original)}</p>
                        <small>Improved</small>
                        <p>${escapeHtml(pair.improved)}</p>
                      </div>
                    `
                  )
                  .join("")}
              </div>
            </div>
          </article>
        </div>
      </div>
    `;
  }

  function renderBilling() {
    const user = currentUser();
    const monthUsed = analysesThisMonth(user.id);
    const currentPlan = plans[user.plan];
    const payments = state.payments.filter((payment) => payment.userId === user.id).sort(sortNewest);

    return `
      <div class="workspace-header">
        <div>
          <h1>Billing</h1>
          <p>Manage subscription status, usage limits, upgrades, cancellation, and payment history.</p>
        </div>
        <span class="badge ${user.subscriptionStatus === "active" ? "green" : "amber"}">${escapeHtml(user.subscriptionStatus)}</span>
      </div>

      <div class="grid grid-3">
        ${statCard("Current plan", currentPlan.name, `${monthUsed}/${currentPlan.limit} used this month`)}
        ${statCard("Subscription", user.subscriptionStatus, "Stripe or Razorpay ready")}
        ${statCard("Renewal window", "Monthly", "Usage resets by calendar month")}
      </div>

      ${pricingCards(true)}

      <article class="card">
        <div class="card-body">
          <div class="section-header" style="margin-bottom: 12px;">
            <div class="section-title">
              <h2>Payment History</h2>
              <p>Local demo payment records generated from upgrade actions.</p>
            </div>
            ${user.plan !== "free" ? `<button class="button button-danger" id="cancelSubscription"><span data-icon="trash"></span>Cancel subscription</button>` : ""}
          </div>
          ${
            payments.length
              ? `<div class="table-wrap"><table class="data-table">
                  <thead><tr><th>Date</th><th>Provider</th><th>Amount</th><th>Status</th><th>Transaction</th></tr></thead>
                  <tbody>
                    ${payments
                      .map(
                        (payment) => `
                          <tr>
                            <td>${formatDate(payment.createdAt)}</td>
                            <td>${escapeHtml(payment.paymentProvider)}</td>
                            <td>${payment.currency} ${payment.amount}</td>
                            <td><span class="badge green">${escapeHtml(payment.paymentStatus)}</span></td>
                            <td>${escapeHtml(payment.transactionId)}</td>
                          </tr>
                        `
                      )
                      .join("")}
                  </tbody>
                </table></div>`
              : emptyState("credit-card", "No payments yet", "Upgrade to Pro or Agency to create a payment test record.")
          }
        </div>
      </article>
    `;
  }

  function renderProfile() {
    const user = currentUser();
    return `
      <div class="workspace-header">
        <div>
          <h1>Profile Settings</h1>
          <p>Update account details, password, email verification state, and account status.</p>
        </div>
      </div>

      <div class="grid grid-2">
        <article class="card">
          <div class="card-body">
            <h2>Account</h2>
            <form class="form" id="profileForm">
              <div class="field">
                <label for="profileName">Name</label>
                <input id="profileName" value="${escapeHtml(user.name)}" required />
              </div>
              <div class="field">
                <label for="profileEmail">Email</label>
                <input id="profileEmail" type="email" value="${escapeHtml(user.email)}" required />
              </div>
              <button class="button button-primary" type="submit"><span data-icon="settings"></span>Save profile</button>
            </form>
          </div>
        </article>

        <article class="card">
          <div class="card-body">
            <h2>Password</h2>
            <form class="form" id="passwordForm">
              <div class="field">
                <label for="newPassword">New password</label>
                <input id="newPassword" type="password" minlength="6" required />
              </div>
              <button class="button button-secondary" type="submit"><span data-icon="lock"></span>Change password</button>
            </form>
            <div class="divider" style="margin: 18px 0;"></div>
            <button class="button button-danger" id="deleteAccount"><span data-icon="trash"></span>Delete account</button>
          </div>
        </article>
      </div>
    `;
  }

  function renderAdmin() {
    const users = state.users.slice().sort(sortNewest);
    const activeSubs = users.filter((user) => user.subscriptionStatus === "active" && user.plan !== "free").length;
    const totalRevenue = state.payments.filter((payment) => payment.paymentStatus === "paid").reduce((sum, payment) => sum + payment.amount, 0);
    const failedRequests = state.logs.filter((log) => log.type.includes("failed")).length;

    return `
      <div class="workspace-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>View platform metrics, subscriptions, generated analyses, failed requests, and user limits.</p>
        </div>
        <span class="badge indigo">Admin access</span>
      </div>

      <div class="grid grid-4">
        ${statCard("Users", `${users.length}`, "registered accounts")}
        ${statCard("Subscriptions", `${activeSubs}`, "active paid plans")}
        ${statCard("Analyses", `${state.analyses.length}`, "generated reports")}
        ${statCard("Revenue", `$${totalRevenue}`, `${failedRequests} failed requests`)}
      </div>

      <article class="card">
        <div class="card-body">
          <div class="section-header" style="margin-bottom: 10px;">
            <div class="section-title">
              <h2>Users</h2>
              <p>Disable users or adjust plans manually for support and testing.</p>
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>User</th><th>Role</th><th>Plan</th><th>Usage</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                ${users
                  .map((user) => {
                    const used = analysesThisMonth(user.id);
                    const limit = plans[user.plan].limit;
                    return `
                      <tr>
                        <td><strong>${escapeHtml(user.name)}</strong><br><span class="text-muted">${escapeHtml(user.email)}</span></td>
                        <td><span class="badge ${user.role === "admin" ? "indigo" : ""}">${escapeHtml(user.role)}</span></td>
                        <td>
                          <select class="admin-plan-select" data-user-plan="${user.id}">
                            ${Object.keys(plans).map((key) => `<option value="${key}" ${user.plan === key ? "selected" : ""}>${plans[key].name}</option>`).join("")}
                          </select>
                        </td>
                        <td>${used}/${limit}</td>
                        <td><span class="badge ${user.disabled ? "rose" : "green"}">${user.disabled ? "disabled" : "active"}</span></td>
                        <td>
                          <button class="button button-secondary button-sm" data-toggle-user="${user.id}">
                            <span data-icon="${user.disabled ? "user-plus" : "trash"}"></span>
                            ${user.disabled ? "Enable" : "Disable"}
                          </button>
                        </td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>
      </article>

      <article class="card">
        <div class="card-body">
          <h2>System Logs</h2>
          ${
            state.logs.length
              ? `<ul class="insight-list">
                  ${state.logs
                    .slice()
                    .sort(sortNewest)
                    .slice(0, 8)
                    .map((log) => `<li><span>${formatDate(log.createdAt)} - ${escapeHtml(log.message)}</span></li>`)
                    .join("")}
                </ul>`
              : emptyState("file", "No logs", "Operational events will appear here.")
          }
        </div>
      </article>
    `;
  }

  function bindCommonEvents() {
    document.getElementById("loginForm")?.addEventListener("submit", handleLogin);
    document.getElementById("registerForm")?.addEventListener("submit", handleRegister);
    document.getElementById("analysisForm")?.addEventListener("submit", handleAnalysisSubmit);
    document.getElementById("profileForm")?.addEventListener("submit", handleProfileSubmit);
    document.getElementById("passwordForm")?.addEventListener("submit", handlePasswordSubmit);
    document.getElementById("resumeFile")?.addEventListener("change", handleResumeFile);
    document.getElementById("forgotPasswordButton")?.addEventListener("click", () => {
      toast("Password reset link simulated. Production should send a signed reset token by email.", "success");
    });
    document.getElementById("cancelSubscription")?.addEventListener("click", cancelSubscription);
    document.getElementById("deleteAccount")?.addEventListener("click", deleteAccount);

    const uploadBox = document.getElementById("uploadBox");
    if (uploadBox) {
      uploadBox.addEventListener("dragover", (event) => {
        event.preventDefault();
        uploadBox.classList.add("dragging");
      });
      uploadBox.addEventListener("dragleave", () => uploadBox.classList.remove("dragging"));
      uploadBox.addEventListener("drop", (event) => {
        event.preventDefault();
        uploadBox.classList.remove("dragging");
        const file = event.dataTransfer.files[0];
        if (file) processResumeFile(file);
      });
    }

    document.querySelectorAll("[data-demo-login]").forEach((button) => {
      button.addEventListener("click", () => {
        const role = button.dataset.demoLogin;
        const email = role === "admin" ? "admin@jobfit.ai" : "demo@jobfit.ai";
        const user = state.users.find((candidate) => candidate.email === email);
        setCurrentUser(user);
        toast(`Logged in as ${user.name}.`, "success");
        navigate(role === "admin" ? "/admin" : "/dashboard");
      });
    });

    document.querySelectorAll("[data-plan-action]").forEach((button) => {
      button.addEventListener("click", () => handlePlanAction(button.dataset.planAction));
    });

    document.querySelectorAll("[data-download-report]").forEach((button) => {
      button.addEventListener("click", () => downloadReport(button.dataset.downloadReport));
    });

    document.querySelectorAll("[data-print-report]").forEach((button) => {
      button.addEventListener("click", () => window.print());
    });

    document.querySelectorAll("[data-delete-analysis]").forEach((button) => {
      button.addEventListener("click", () => deleteAnalysis(button.dataset.deleteAnalysis));
    });

    document.querySelectorAll("[data-toggle-user]").forEach((button) => {
      button.addEventListener("click", () => toggleUser(button.dataset.toggleUser));
    });

    document.querySelectorAll("[data-user-plan]").forEach((select) => {
      select.addEventListener("change", () => updateUserPlan(select.dataset.userPlan, select.value));
    });
  }

  function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const user = state.users.find((candidate) => candidate.email.toLowerCase() === email && candidate.password === password);

    if (!user) {
      toast("Invalid email or password.", "error");
      return;
    }
    if (user.disabled) {
      toast("This account has been disabled by an admin.", "error");
      return;
    }

    setCurrentUser(user);
    logEvent("auth.login", `${user.email} logged in.`);
    toast("Login successful.", "success");
    navigate(user.role === "admin" ? "/admin" : "/dashboard");
  }

  function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;

    if (state.users.some((user) => user.email.toLowerCase() === email)) {
      toast("An account with this email already exists.", "error");
      return;
    }

    const user = {
      id: createId("user"),
      name,
      email,
      password,
      role: "user",
      plan: "free",
      subscriptionStatus: "active",
      emailVerified: true,
      disabled: false,
      createdAt: new Date().toISOString(),
    };
    state.users.push(user);
    setCurrentUser(user);
    logEvent("auth.register", `${email} registered.`);
    toast("Account created. Email verification is simulated for the demo.", "success");
    navigate("/dashboard");
  }

  function handleResumeFile(event) {
    const file = event.target.files[0];
    if (file) processResumeFile(file);
  }

  function processResumeFile(file) {
    const extension = file.name.split(".").pop().toLowerCase();
    const allowed = ["pdf", "docx"];
    if (!allowed.includes(extension)) {
      toast("Unsupported file. Please upload a PDF or DOCX resume.", "error");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast("File too large. Please upload a resume under 5 MB.", "error");
      return;
    }

    const progress = document.getElementById("uploadProgress");
    let width = 0;
    const timer = window.setInterval(() => {
      width += 20;
      if (progress) progress.style.width = `${Math.min(width, 100)}%`;
      if (width >= 100) {
        window.clearInterval(timer);
        draft = {
          fileName: file.name,
          fileSize: file.size,
          fileType: extension,
          extractedText: simulatedExtractedText(file.name),
        };
        const resumeText = document.getElementById("resumeText");
        if (resumeText) resumeText.value = draft.extractedText;
        const uploadContent = document.querySelector(".upload-content strong");
        const uploadHint = document.querySelector(".upload-content .hint");
        if (uploadContent) uploadContent.textContent = file.name;
        if (uploadHint) uploadHint.textContent = `${formatBytes(file.size)} selected`;
        toast("Resume file validated and text extraction simulated.", "success");
      }
    }, 80);
  }

  function handleAnalysisSubmit(event) {
    event.preventDefault();
    const user = currentUser();
    const used = analysesThisMonth(user.id);
    const limit = plans[user.plan].limit;
    if (used >= limit) {
      toast("You have reached your monthly analysis limit. Please upgrade your plan.", "error");
      navigate("/dashboard/billing");
      return;
    }

    const resumeText = document.getElementById("resumeText").value.trim();
    const jobTitle = document.getElementById("jobTitle").value.trim();
    const companyName = document.getElementById("companyName").value.trim();
    const targetRole = document.getElementById("targetRole").value.trim();
    const jobDescription = document.getElementById("jobDescription").value.trim();

    if (!resumeText) {
      toast("We could not extract text from this resume. Please upload a clearer PDF or DOCX file.", "error");
      return;
    }
    if (!jobDescription) {
      toast("Please paste a job description before analyzing.", "error");
      return;
    }

    const resume = {
      id: createId("resume"),
      userId: user.id,
      fileName: draft.fileName || "uploaded-resume.pdf",
      fileUrl: `local://${draft.fileName || "uploaded-resume.pdf"}`,
      extractedText: resumeText,
      createdAt: new Date().toISOString(),
    };

    const analysis = {
      id: createId("analysis"),
      userId: user.id,
      resumeId: resume.id,
      jobTitle,
      companyName,
      targetRole,
      jobDescription,
      createdAt: new Date().toISOString(),
      ...analyzeResume({ resumeText, jobDescription, jobTitle, companyName, targetRole }),
    };

    state.resumes.push(resume);
    state.analyses.push(analysis);
    logEvent("analysis.completed", `${user.email} generated a report for ${jobTitle}.`);
    saveState();
    draft = { fileName: "", fileSize: 0, fileType: "", extractedText: "" };
    toast("Analysis complete.", "success");
    navigate(`/dashboard/analysis/${analysis.id}`);
  }

  function handleProfileSubmit(event) {
    event.preventDefault();
    const user = currentUser();
    const name = document.getElementById("profileName").value.trim();
    const email = document.getElementById("profileEmail").value.trim().toLowerCase();
    const duplicate = state.users.some((candidate) => candidate.id !== user.id && candidate.email.toLowerCase() === email);
    if (duplicate) {
      toast("Another account already uses that email.", "error");
      return;
    }
    user.name = name;
    user.email = email;
    saveState();
    toast("Profile updated.", "success");
    render();
  }

  function handlePasswordSubmit(event) {
    event.preventDefault();
    const user = currentUser();
    user.password = document.getElementById("newPassword").value;
    saveState();
    toast("Password changed.", "success");
    event.target.reset();
  }

  function handlePlanAction(planKey) {
    const user = currentUser();
    if (!user) {
      toast("Create an account or login to choose a plan.", "error");
      navigate("/register");
      return;
    }
    if (user.plan === planKey) return;

    user.plan = planKey;
    user.subscriptionStatus = planKey === "free" ? "active" : "active";
    if (planKey !== "free") {
      state.payments.push({
        id: createId("payment"),
        userId: user.id,
        amount: plans[planKey].price,
        currency: "USD",
        paymentProvider: "Stripe test",
        paymentStatus: "paid",
        transactionId: `txn_${Date.now()}`,
        createdAt: new Date().toISOString(),
      });
    }
    logEvent("billing.updated", `${user.email} changed plan to ${plans[planKey].name}.`);
    saveState();
    toast(`Plan updated to ${plans[planKey].name}.`, "success");
    render();
  }

  function cancelSubscription() {
    const user = currentUser();
    user.plan = "free";
    user.subscriptionStatus = "canceled";
    logEvent("billing.canceled", `${user.email} canceled subscription.`);
    saveState();
    toast("Subscription canceled and account moved to Free.", "success");
    render();
  }

  function deleteAccount() {
    const user = currentUser();
    if (!window.confirm("Delete this account and all associated local demo data?")) return;
    state.users = state.users.filter((candidate) => candidate.id !== user.id);
    state.resumes = state.resumes.filter((resume) => resume.userId !== user.id);
    state.analyses = state.analyses.filter((analysis) => analysis.userId !== user.id);
    state.payments = state.payments.filter((payment) => payment.userId !== user.id);
    state.currentUserId = null;
    saveState();
    toast("Account deleted.", "success");
    navigate("/");
  }

  function deleteAnalysis(analysisId) {
    const analysis = state.analyses.find((item) => item.id === analysisId);
    if (!analysis) return;
    state.analyses = state.analyses.filter((item) => item.id !== analysisId);
    state.resumes = state.resumes.filter((resume) => resume.id !== analysis.resumeId);
    saveState();
    toast("Analysis deleted.", "success");
    render();
  }

  function toggleUser(userId) {
    const user = state.users.find((candidate) => candidate.id === userId);
    if (!user) return;
    if (user.id === state.currentUserId) {
      toast("You cannot disable the account currently signed in.", "error");
      return;
    }
    user.disabled = !user.disabled;
    logEvent("admin.user_status", `${user.email} was ${user.disabled ? "disabled" : "enabled"}.`);
    saveState();
    toast(`User ${user.disabled ? "disabled" : "enabled"}.`, "success");
    render();
  }

  function updateUserPlan(userId, planKey) {
    const user = state.users.find((candidate) => candidate.id === userId);
    if (!user) return;
    user.plan = planKey;
    user.subscriptionStatus = planKey === "free" ? "active" : "active";
    logEvent("admin.plan_changed", `${user.email} changed to ${plans[planKey].name}.`);
    saveState();
    toast(`${user.name} moved to ${plans[planKey].name}.`, "success");
    render();
  }

  function analyzeResume({ resumeText, jobDescription, jobTitle, companyName, targetRole }) {
    const resume = normalize(resumeText);
    const jd = normalize(jobDescription);
    const resumeWords = words(resume);
    const jdKeywords = extractKeywords(jobDescription);
    const presentKeywords = jdKeywords.filter((keyword) => containsKeyword(resume, keyword));
    const missingKeywords = jdKeywords.filter((keyword) => !containsKeyword(resume, keyword)).slice(0, 12);
    const keywordRatio = presentKeywords.length / Math.max(1, jdKeywords.length);
    const sectionScore = scoreSections(resume);
    const contactScore = /@|\b\d{10}\b|linkedin|github|portfolio/.test(resume) ? 1 : 0;
    const metricScore = /\b\d+(\.\d+)?\s?%|\b\d+\+|\b\d{2,}\b/.test(resume) ? 1 : 0;
    const readabilityScore = resumeWords.length >= 120 && resumeWords.length <= 900 ? 1 : 0.68;
    const roleScore = targetRole && resume.includes(normalize(targetRole).split(" ")[0]) ? 1 : 0.74;

    const matchScore = clamp(Math.round(keywordRatio * 64 + sectionScore * 12 + metricScore * 9 + roleScore * 9 + readabilityScore * 6), 0, 100);
    const atsScore = clamp(Math.round(keywordRatio * 35 + sectionScore * 25 + contactScore * 12 + readabilityScore * 12 + metricScore * 10 + (missingKeywords.length <= 6 ? 6 : 2)), 0, 100);
    const strongAreas = buildStrongAreas(resume, presentKeywords, sectionScore, metricScore);
    const weakAreas = buildWeakAreas(resume, missingKeywords, metricScore, sectionScore);
    const suggestions = buildSuggestions(missingKeywords, metricScore, resume, targetRole);
    const improvedSummary = buildSummary(targetRole || jobTitle, presentKeywords, missingKeywords, companyName);
    const improvedBulletPoints = buildBulletPoints(targetRole || jobTitle, presentKeywords, missingKeywords);
    const finalRecommendation = matchScore >= 78 && atsScore >= 75 ? "Good to apply" : matchScore >= 58 ? "Needs minor improvements" : "Needs major improvements before applying";

    return {
      matchScore,
      atsScore,
      missingKeywords,
      strongAreas,
      weakAreas,
      suggestions,
      improvedSummary,
      improvedBulletPoints,
      finalRecommendation,
    };
  }

  function extractKeywords(text) {
    const normalizedText = normalize(text);
    const matched = importantKeywords.filter((keyword) => containsKeyword(normalizedText, keyword));
    const tokenCounts = words(normalizedText).reduce((map, token) => {
      if (token.length >= 4 && !stopWords.has(token) && !/^\d+$/.test(token)) map.set(token, (map.get(token) || 0) + 1);
      return map;
    }, new Map());
    const frequent = Array.from(tokenCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([token]) => token)
      .slice(0, 12);
    return unique([...matched, ...frequent]).slice(0, 18);
  }

  function buildStrongAreas(resume, presentKeywords, sectionScore, metricScore) {
    const areas = [];
    if (presentKeywords.length >= 5) areas.push(`Good coverage of relevant skills such as ${presentKeywords.slice(0, 4).join(", ")}.`);
    if (/project|projects/.test(resume)) areas.push("Project section is visible and can support role-specific examples.");
    if (/education|degree|university|college/.test(resume)) areas.push("Education section is clear enough for recruiter scanning.");
    if (sectionScore >= 0.75) areas.push("Resume has recognizable sections that support ATS parsing.");
    if (metricScore) areas.push("Some measurable impact is present, which strengthens credibility.");
    if (/github|linkedin|portfolio/.test(resume)) areas.push("Professional links are included for portfolio review.");
    return areas.length ? areas : ["The resume has enough base content to generate targeted improvements."];
  }

  function buildWeakAreas(resume, missingKeywords, metricScore, sectionScore) {
    const areas = [];
    if (missingKeywords.length) areas.push(`Missing important job keywords: ${missingKeywords.slice(0, 5).join(", ")}.`);
    if (!metricScore) areas.push("Experience and project bullets need measurable outcomes or scale.");
    if (!/deploy|deployment|vercel|aws|docker|cloud/.test(resume)) areas.push("Deployment or production environment experience is not clear.");
    if (!/test|testing|jest|cypress|playwright|unit/.test(resume)) areas.push("Testing experience is missing or underemphasized.");
    if (sectionScore < 0.75) areas.push("Section structure could be clearer for ATS parsing.");
    if (!/summary|profile|objective/.test(resume)) areas.push("Professional summary is missing or not labeled clearly.");
    return areas.length ? areas : ["Only minor tailoring is needed before applying."];
  }

  function buildSuggestions(missingKeywords, metricScore, resume, role) {
    const suggestions = [];
    if (missingKeywords.length) suggestions.push(`Add relevant keywords naturally where accurate: ${missingKeywords.slice(0, 7).join(", ")}.`);
    if (!metricScore) suggestions.push('Add measurable impact such as "improved load time by 35%" or "processed 10k records per day".');
    suggestions.push(`Tailor the summary and top skills to the ${role || "target"} role.`);
    suggestions.push("Mention technologies used in each project or experience bullet instead of grouping every skill in one list.");
    if (!/github|portfolio/.test(resume)) suggestions.push("Add GitHub, portfolio, or live project links if available.");
    if (!/test|testing|unit/.test(resume)) suggestions.push("Include testing practices, tooling, or quality checks used in projects.");
    return unique(suggestions).slice(0, 7);
  }

  function buildSummary(role, presentKeywords, missingKeywords, companyName) {
    const skills = unique([...presentKeywords, ...missingKeywords]).slice(0, 6);
    const skillText = skills.length ? skills.join(", ") : "full-stack development, API integration, and product-focused delivery";
    const companyPart = companyName ? ` for ${companyName}` : "";
    return `${role || "Software professional"} skilled in ${skillText}, with experience building practical applications, improving resume alignment to business requirements, and communicating measurable project impact${companyPart}.`;
  }

  function buildBulletPoints(role, presentKeywords, missingKeywords) {
    const primary = presentKeywords[0] || missingKeywords[0] || "React";
    const secondary = presentKeywords[1] || missingKeywords[1] || "REST API";
    const tertiary = presentKeywords[2] || missingKeywords[2] || "database";
    return [
      {
        original: "Made a website using React.",
        improved: `Built a responsive ${primary}-based application with reusable components, ${secondary} integration, and performance-focused UI delivery.`,
      },
      {
        original: "Worked on backend APIs.",
        improved: `Developed secure backend endpoints for a ${role || "software"} workflow, improving data handling with ${tertiary} design and clear request validation.`,
      },
      {
        original: "Helped improve the project.",
        improved: "Collaborated across planning, implementation, testing, and deployment to ship measurable product improvements aligned with user needs.",
      },
    ];
  }

  function scoreSections(text) {
    const sections = ["summary", "experience", "projects", "skills", "education", "certifications"];
    const found = sections.filter((section) => text.includes(section)).length;
    return Math.min(1, found / 5);
  }

  function containsKeyword(text, keyword) {
    const safe = normalize(keyword);
    if (safe.includes(" ")) return text.includes(safe);
    return new RegExp(`(^|[^a-z0-9])${escapeRegExp(safe)}([^a-z0-9]|$)`, "i").test(text);
  }

  function renderAnalysisTable(items) {
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Role</th><th>Company</th><th>Match</th><th>ATS</th><th>Verdict</th><th>Date</th><th></th></tr>
          </thead>
          <tbody>
            ${items
              .map(
                (analysis) => `
                  <tr>
                    <td><strong>${escapeHtml(analysis.jobTitle)}</strong></td>
                    <td>${escapeHtml(analysis.companyName || "Not provided")}</td>
                    <td>${analysis.matchScore}%</td>
                    <td>${analysis.atsScore}%</td>
                    <td><span class="badge ${recommendationBadge(analysis.finalRecommendation)}">${escapeHtml(analysis.finalRecommendation)}</span></td>
                    <td>${formatDate(analysis.createdAt)}</td>
                    <td class="row-actions">
                      <a class="button button-secondary button-sm" href="#/dashboard/analysis/${analysis.id}"><span data-icon="file"></span>Open</a>
                      <button class="button button-secondary button-sm" data-delete-analysis="${analysis.id}" title="Delete report"><span data-icon="trash"></span></button>
                    </td>
                  </tr>
                `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function scoreCard(title, score, label, className) {
    return `
      <article class="card">
        <div class="card-body">
          <h2>${title}</h2>
          <div class="score-ring ${className}" style="--score: ${score}">
            <div class="score-ring-inner">
              <strong>${score}%</strong>
              <span>${label}</span>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function keywordsCard(title, keywords, modifier) {
    return `
      <article class="card">
        <div class="card-body">
          <h2>${title}</h2>
          ${
            keywords.length
              ? `<ul class="keyword-cloud">${keywords.map((keyword) => `<li class="chip ${modifier}">${escapeHtml(keyword)}</li>`).join("")}</ul>`
              : `<p class="text-muted">No major keyword gaps found.</p>`
          }
        </div>
      </article>
    `;
  }

  function listCard(title, items, warn = false) {
    return `
      <article class="card">
        <div class="card-body">
          <h2>${title}</h2>
          <ul class="insight-list ${warn ? "warn" : ""}">
            ${items.map((item) => `<li><span>${escapeHtml(item)}</span></li>`).join("")}
          </ul>
        </div>
      </article>
    `;
  }

  function statCard(label, value, detail) {
    return `
      <article class="card stat-card">
        <div class="card-body">
          <h3>${escapeHtml(label)}</h3>
          <div class="stat-value">${escapeHtml(String(value))}</div>
          <p>${escapeHtml(detail || "")}</p>
        </div>
      </article>
    `;
  }

  function featureCard(iconName, title, body) {
    return `
      <article class="card feature-card">
        <div class="card-body">
          <span class="feature-icon"><span data-icon="${iconName}"></span></span>
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(body)}</p>
        </div>
      </article>
    `;
  }

  function stepCard(number, title, body) {
    return `
      <article class="card step-card">
        <div class="card-body">
          <span class="step-number">${number}</span>
          <h3>${escapeHtml(title)}</h3>
          <p class="text-muted">${escapeHtml(body)}</p>
        </div>
      </article>
    `;
  }

  function faq(question, answer) {
    return `
      <article class="faq-item">
        <h3>${escapeHtml(question)}</h3>
        <p>${escapeHtml(answer)}</p>
      </article>
    `;
  }

  function emptyState(iconName, title, body) {
    return `
      <div class="empty-state">
        <span class="feature-icon"><span data-icon="${iconName}"></span></span>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(body)}</p>
      </div>
    `;
  }

  function emptyPage(iconName, title, body) {
    return `
      <article class="card">
        <div class="card-body">
          ${emptyState(iconName, title, body)}
        </div>
      </article>
    `;
  }

  function renderAuthNotice() {
    return `
      <section class="section page">
        <article class="card">
          <div class="card-body">
            ${emptyState("lock", "Login required", "Please login or create an account to access your dashboard.")}
            <div class="form-actions" style="justify-content:center;">
              <a class="button button-primary" href="#/login"><span data-icon="lock"></span>Login</a>
              <a class="button button-secondary" href="#/register"><span data-icon="user-plus"></span>Register</a>
            </div>
          </div>
        </article>
      </section>
    `;
  }

  function renderForbidden() {
    return `
      <section class="section page">
        <article class="card">
          <div class="card-body">
            ${emptyState("shield", "Admin access required", "This page is available only to admin users.")}
          </div>
        </article>
      </section>
    `;
  }

  function renderNotFound() {
    return `
      <section class="section page">
        <article class="card">
          <div class="card-body">
            ${emptyState("search", "Page not found", "The route you opened is not part of this demo.")}
          </div>
        </article>
      </section>
    `;
  }

  function applyIcons() {
    document.querySelectorAll("[data-icon]").forEach((element) => {
      const icon = icons[element.dataset.icon];
      if (!icon) return;
      element.innerHTML = icon;
      element.classList.add("icon");
      element.setAttribute("aria-hidden", "true");
    });
  }

  function toast(message, type = "success") {
    const region = document.getElementById("toastRegion");
    const node = document.createElement("div");
    node.className = `toast ${type}`;
    node.textContent = message;
    region.appendChild(node);
    window.setTimeout(() => node.remove(), 4200);
  }

  function downloadReport(analysisId) {
    const user = currentUser();
    if (!["pro", "agency"].includes(user.plan)) {
      toast("PDF downloads are available on Pro and Agency plans.", "error");
      return;
    }
    const analysis = state.analyses.find((item) => item.id === analysisId && item.userId === user.id);
    if (!analysis) return;
    const blob = createPdfBlob(reportLines(user, analysis));
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `jobfit-ai-report-${analysis.jobTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("PDF report downloaded.", "success");
  }

  function reportLines(user, analysis) {
    return [
      "JobFit AI Resume Analysis Report",
      "",
      `User: ${user.name}`,
      `Job title: ${analysis.jobTitle}`,
      `Company: ${analysis.companyName || "Not provided"}`,
      `Date: ${formatDate(analysis.createdAt)}`,
      "",
      `Resume match score: ${analysis.matchScore}%`,
      `ATS score: ${analysis.atsScore}%`,
      `Final recommendation: ${analysis.finalRecommendation}`,
      "",
      "Missing keywords:",
      ...(analysis.missingKeywords.length ? analysis.missingKeywords.map((item) => `- ${item}`) : ["- No major keyword gaps found."]),
      "",
      "Strong areas:",
      ...analysis.strongAreas.map((item) => `- ${item}`),
      "",
      "Weak areas:",
      ...analysis.weakAreas.map((item) => `- ${item}`),
      "",
      "Suggestions:",
      ...analysis.suggestions.map((item) => `- ${item}`),
      "",
      "Suggested summary:",
      analysis.improvedSummary,
      "",
      "Suggested bullet points:",
      ...analysis.improvedBulletPoints.flatMap((pair) => [`Original: ${pair.original}`, `Improved: ${pair.improved}`, ""]),
    ];
  }

  function createPdfBlob(lines) {
    const wrapped = lines.flatMap((line) => wrapText(stripToPdfText(line), 92));
    const pages = chunk(wrapped, 44);
    const objects = [];
    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    const pageIds = pages.map((_, index) => 4 + index * 2);
    objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
    objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
    pages.forEach((pageLines, index) => {
      const pageId = 4 + index * 2;
      const contentId = pageId + 1;
      const stream = `BT /F1 11 Tf 50 780 Td 14 TL ${pageLines.map((line) => `(${escapePdf(line)}) Tj T*`).join("\n")} ET`;
      objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`;
      objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    });
    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (let id = 1; id < objects.length; id += 1) {
      offsets[id] = pdf.length;
      pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
    }
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
    for (let id = 1; id < objects.length; id += 1) {
      pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
    return new Blob([pdf], { type: "application/pdf" });
  }

  function simulatedExtractedText(fileName) {
    return `${sampleResumeText()}

Uploaded file: ${fileName}
Note: Local demo extraction generated editable text after validating file type and size.`;
  }

  function sampleResumeText() {
    return `Professional Summary
Full stack developer with experience building responsive web applications using React, Node.js, Express, MongoDB, and REST API integration.

Skills
React, JavaScript, Node.js, Express, MongoDB, Tailwind CSS, GitHub, authentication, responsive design, API integration

Projects
Built a SaaS dashboard with login, subscription pages, admin analytics, and reusable UI components.
Created a job tracker application with saved roles, application statuses, and user profile settings.

Experience
Developed frontend screens, integrated backend APIs, and improved page load speed by 32%.
Collaborated with teammates to debug production issues and deploy features.

Education
B.Tech Computer Science

Links
GitHub, LinkedIn, Portfolio`;
  }

  function sampleJobDescription() {
    return `We are hiring a Full Stack Developer to build SaaS products using React, Next.js, TypeScript, Node.js, PostgreSQL, REST API development, authentication, Docker, CI/CD, unit testing, and cloud deployment. The candidate should understand responsive design, API integration, database design, security, performance optimization, and clear communication. Experience with Stripe payments, Prisma, and analytics dashboards is preferred.`;
  }

  function analysesForUser(userId) {
    return state.analyses.filter((analysis) => analysis.userId === userId).sort(sortNewest);
  }

  function analysesThisMonth(userId) {
    return state.analyses.filter((analysis) => {
      if (analysis.userId !== userId) return false;
      const date = new Date(analysis.createdAt);
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    }).length;
  }

  function logEvent(type, message) {
    state.logs.push({ id: createId("log"), type, message, createdAt: new Date().toISOString() });
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 B";
    const units = ["B", "KB", "MB"];
    let size = bytes;
    let unit = 0;
    while (size >= 1024 && unit < units.length - 1) {
      size /= 1024;
      unit += 1;
    }
    return `${size.toFixed(unit ? 1 : 0)} ${units[unit]}`;
  }

  function sortNewest(a, b) {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  }

  function isoDaysAgo(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString();
  }

  function createId(prefix) {
    return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36)}`;
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function words(text) {
    return normalize(text).match(/[a-z0-9+#.\/-]+/g) || [];
  }

  function unique(items) {
    return Array.from(new Set(items.filter(Boolean)));
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function recommendationBadge(value) {
    if (value.includes("Good")) return "green";
    if (value.includes("minor")) return "amber";
    return "rose";
  }

  function wrapText(line, width) {
    if (!line) return [""];
    const wordsForLine = line.split(/\s+/);
    const lines = [];
    let current = "";
    wordsForLine.forEach((word) => {
      const next = current ? `${current} ${word}` : word;
      if (next.length > width && current) {
        lines.push(current);
        current = word;
      } else {
        current = next;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  function chunk(items, size) {
    const chunks = [];
    for (let index = 0; index < items.length; index += size) chunks.push(items.slice(index, index + size));
    return chunks.length ? chunks : [[]];
  }

  function stripToPdfText(value) {
    return String(value)
      .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "")
      .trimEnd();
  }

  function escapePdf(value) {
    return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  }
})();
