# SauceDemo QA Engineering & AI Assessment

## Overview
This repository contains the completed practical assessment for the **SQA Engineer** position. It demonstrates risk-based exploratory testing, bug discovery, resilient Playwright (TypeScript) test automation using the Page Object Model, and an AI-driven QA integration proposal on [SauceDemo](https://www.saucedemo.com/).

---

## Deliverables & Documentation Index

All core documentation and task deliverables are located in the [`docs/`](./docs) folder:

* **[Task A – AI-Assisted Exploratory Testing Log](./docs/task-a-ai-prompts.md)**  
  Prompt logs, intended objectives, accepted system validations, and critique of AI hallucinations.
* **[Task B – Defect Discovery & Reporting](./docs/task-b-defect-reports.md)**  
  Documented defect tickets (BUG-01 to BUG-04) prioritized by severity, priority, and downstream business impact.
* **[Task C – Test Automation Engineering & AI Refactoring Critique](./docs/task-c-automation-report.md)**  
  Comparison matrix of raw AI-generated code vs. refactored POM implementation.
* **[Task C – Execution Report](./docs/task-c-execution-report.md)**  
  Step-by-step test execution matrix and verification evidence.
* **[Task D – AI-Driven QA Proposal (PDF)](./docs/Task-D-AI-QA-Strategy-Proposal.pdf)**  
  One-page executive proposal detailing QA governance in an AI-accelerated delivery team.

---

## Automation Framework & Setup

* **Language / Framework:** TypeScript / Playwright
* **Design Pattern:** Page Object Model (POM)
* **Locators:** Dedicated `[data-test="..."]` attributes
* **Synchronization:** Dynamic web-first assertions (zero hardcoded pauses)

### Prerequisites
* Node.js (v18+)
* npm (v9+)

### Installation
```bash
# Clone the repository
git clone <YOUR_GITHUB_REPO_URL>
cd <REPO_FOLDER_NAME>

# Install dependencies
npm install

# Install Playwright browser binaries
npx playwright install --with-deps chromium

# Run headless test suite
npx playwright test

# Run in headed mode
npx playwright test --headed

# View interactive HTML report
npx playwright show-report


Tools Used
AI Tooling: OpenAI GPT-4o / Claude 3.5 Sonnet
Test Automation: Playwright, TypeScript, Node.js
Inspection & Analysis: Chrome DevTools (Elements, Network, Accessibility Tree)

