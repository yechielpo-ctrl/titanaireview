# Titan AI Studio v2.75.0 — Demo Walkthrough

**Your demo arsenal — recommended flow for the competition / presentation tomorrow.**

---

## 🎯 Opening Pitch (30 seconds)

> "Titan AI Studio turns natural-language descriptions into production-grade Salesforce-integrated web apps. A sales engineer who used to spend 4 hours building a partner portal can now ship one in under 3 minutes — with stunning design, full SmartV auth, and live SF integrations."

---

## 🎬 The Demo Flow (8-10 minutes)

### Act 1 — The Template Library (1 min)

Open a Titan project page. Panel slides in from the right.

**On the welcome screen — two big buttons prominently visible:**
- **Templates** (purple gradient)
- **Integrations** (sky blue gradient)

Click **Templates**. Gallery modal opens with blurred backdrop. 12 curated templates across 4 tabs:
- **Portals** — Patient Portal, Partner Portal, Employee Self-Service
- **Forms & Wizards** — Event Registration, Job Application, Insurance Claim
- **Landing Pages** — SaaS Landing, Product Launch, Conference Event
- **Multi-step Apps** — Onboarding Wizard, Lead Qualification, Customer Feedback

**Demo line:** *"Each of these is a production-grade starter. Not a wireframe — a fully-wired prompt with SF integrations, conditional logic, and design guidance."*

Click **Patient Portal**. The prompt fills the input. Show the rich 30-line spec.

### Act 2 — Design Style Control (30s)

Point out the **Design Style** chips above the input:
`Auto | Modern SaaS | Bold Vibrant | Minimalist | Playful | Enterprise | Dark Premium`

**Demo line:** *"Same prompt, six completely different aesthetics. Designers don't fight for creative control — they get it."*

Click **Modern SaaS**. Toast slides in from the top right: *"Style: Modern SaaS"*.

### Act 3 — The Build (3-4 min)

Hit **Send**. The LLM streams its response. The user watches it reason through the structure.

Stream completes → **"Create" button appears**. Click it.

Progress bar fills. Elements build into Titan in real time. Refresh happens automatically.

**Build success toast: "Built 142 elements — refreshing page"**

### Act 4 — Integrations Hub (1.5 min)

Open a new session. Click **Integrations** on the welcome screen. Hub opens.

6 service cards: Webhook, Zapier, Slack, GA4, Mailchimp, Calendly.

Click **Slack**. Configuration form appears:
- Slack Incoming Webhook URL
- Channel (optional)
- Trigger on (On Form Submit / On High-Value Lead)

**Demo line:** *"Three fields, one click, and every form submit posts a formatted alert to your Slack channel. No custom code."*

Click **Add to Project**. Prompt gets appended. Send → LLM wires it in.

### Act 5 — Command Palette (30s) [Power User Flex]

Press **Ctrl+Shift+P**. Command palette slides down. Fuzzy search across:
- All 12 templates
- All 6 integrations
- All 6 style presets
- All tools (Pick, Insight, Export, Settings)

Type "slack" — Slack integration appears. Arrow keys + Enter.

Type "patient" — Patient Portal template appears.

**Demo line:** *"For power users who don't want to click. Ctrl+Shift+P, type, Enter."*

### Act 6 — Stats (30s) [Credibility]

Go back to welcome screen. Stats bar shows:
- **N Projects** built
- **K Fields** created
- **P Pages** designed
- **I SF Links** wired

**Demo line:** *"Each user sees their own cumulative impact. In a week, one user built 47 projects with 832 fields. That's not extrapolation — that's live usage."*

---

## 🔧 Technical Differentiators (if asked)

1. **Design Excellence Charter** — 12 built-in design principles that guide EVERY generated project to avoid template-look.
2. **3-tier responsive** — Desktop / Tablet / Mobile breakpoints generated automatically.
3. **SmartV login wiring** — Contact-based, token-based, or 2FA — all handled.
4. **81 production bug patterns** catalogued and codified in system prompt — projects ship without rework.
5. **Theme template audit** — We clear 15+ Skyline defaults that would otherwise leak old blue/Lato into every project.
6. **Type-safe element resolution** — Form vs Stack disambiguation prevents silent validation bugs.
7. **Quick Insert** — 10 one-click sections (FAQ, Pricing, Testimonials) for fast iteration.

---

## 🎁 "One More Thing" Options (if you have time)

**Option A — Pick mode:** Show Edit mode by clicking any element in the builder → edit via natural language.

**Option B — Export plan:** Shift+click the Export button → plan JSON on clipboard. *"Share plans between teams, version in Git, audit changes."*

**Option C — Mockup input:** Drop an image into the input. LLM reads it and builds from a mockup.

---

## 🚨 If something breaks mid-demo

1. **Build stalls**: The LLM has auto-retry with 3 attempts. Just wait 10s.
2. **Save error**: Click Build again. Rare race condition with Titan's save API.
3. **Panel missing**: Ctrl+Shift+T toggles it.
4. **Template won't send**: Press Enter manually in the input.

---

## Post-demo Q&A Cheat Sheet

> **"How long does a build take?"**
> 15-45 seconds depending on project complexity. Patient Portal (~140 elements) takes ~25s.

> **"Can it edit existing projects?"**
> Yes. Pick mode → click any element → describe the change in natural language. The LLM reads the current state and outputs a delta.

> **"What LLMs are supported?"**
> OpenAI (GPT-4, GPT-4-turbo), Anthropic (Claude Sonnet, Opus), Google (Gemini), Groq.

> **"What about data security?"**
> API keys live in chrome.storage.local. Plans are transient. No data leaves the user's browser except to their chosen LLM API. No Titan data is sent for analytics.

> **"How is this different from GPT just asking ChatGPT?"**
> Chat gives you JSON or code. Titan AI Studio gives you a fully-wired, SF-integrated, responsive, production Titan project that saves directly into your org with one click. End-to-end automation, not copilot.

---

**Good luck. Go get 'em.** 🚀
