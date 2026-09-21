# Voultix AI — Project Idea, Features, & Functional Specifications

This document outlines the product vision, core functional pillars, mathematical models, and architectural specifications of **Voultix**.

---

## 1. Product Vision & Ideation

### The Problem
Traditional budgeting applications suffer from major structural flaws:
1. **Manual Entry Fatigue**: Users abandon tracking after a few days because manually keying in every coffee or grocery receipt is tedious.
2. **Privacy & Data Exploitation**: Free finance platforms often sell categorized consumer purchasing habits to predatory advertising brokers and credit scoring aggregators.
3. **Passive Spreadsheets vs. Actionable Intelligence**: Most apps show static charts of past failures without active, predictive advice on how to survive emergencies or rebalance budgets dynamically.
4. **Lack of Native OS Urgency**: Users miss critical overspending limits until the end of the month when bills bounce or credit card limits are hit.

### The Voultix Solution
**Voultix** is architected as an **autonomous financial guardian**:
- It automates transaction logging via **instant multimodal Gemini receipt OCR**.
- It safeguards sensitive financial data behind **client-side WebAssembly biometric face-locking**.
- It enforces disciplined wealth accumulation using the **50/30/20 rule** and real-time **Emergency Runway calculations**.
- It alerts the user directly through **system-level PC & mobile push notifications** the exact second a budget category reaches 85% capacity.

---

## 2. Core Functional Modules

### A. Root Landing & Marketing Hub (`/`)
* **Live Interactive Terminal Widget**: Real-time mock sandbox showcasing active account balances, savings health, and AI alerts.
* **Interactive Emergency Runway & Budget Simulator**:
  - Interactive sliders for Monthly Income, Living Expenses, and Liquid Savings.
  - Dynamically calculates survival runway in months (`Runway = Total Savings / Monthly Expenses`).
  - Instantly computes 50/30/20 target surplus and deficit before entering the app.
* **Biometric & Encryption Protocol Showcase**: Clear explanation of client-side face embeddings and zero-trust security.
* **Membership Tiers Comparison**: Side-by-side breakdown of the Free Starter tier vs. Voultix Pro AI VIP plan.
* **Interactive FAQ Accordion**: Instant answers for privacy, cross-device sync, and multi-currency questions.

---

### B. Intelligent Financial Dashboard (`/app`)

#### 1. Metric Cards & Financial Health Indicators
* **Total Liquid Balance**: Aggregated across all linked bank accounts, cards, and liquid cash.
* **Monthly Inflow vs. Outflow**: Real-time tracking of net cash flow with monthly savings rate percentage.
* **Emergency Shield Runway**:
  - Categorizes survival security:
    - `< 3 months`: ⚠️ Critical (Red Alert)
    - `3 to 6 months`: 🟡 Moderate (Warning)
    - `> 6 months`: 🟢 Robust (Financial Armor)

#### 2. Multimodal Receipt OCR Scanner (Gemini 2.5 Flash Vision)
* **Camera Capture & Drag-and-Drop File Upload**: Supports images (PNG, JPEG, WebP) and PDF receipt documents.
* **Autonomous Extraction Engine**:
  - Automatically parses:
    - Merchant name & store location
    - Transaction date and timestamp
    - Itemized subtotal, tax, tip, and grand total
    - Suggested category (Groceries, Dining, Utilities, Transport, Healthcare, Shopping, Entertainment)
    - Payment instrument (Credit Card, Debit, UPI, Cash)
* **One-Click Ledger Ingestion**: Instant addition into the Firestore transaction history and category ledger.

#### 3. Autonomous 50/30/20 Budgeting Engine
* **Category Breakdown**:
  - **50% Needs**: Housing, Rent, Groceries, Utilities, Healthcare, Debt service.
  - **30% Wants**: Dining out, Entertainment, Subscriptions, Shopping, Travel.
  - **20% Savings & Wealth**: Emergency fund, Stocks, Index funds, SIPs, Crypto.
* **Interactive AI Spending Distribution Modal**:
  - Adjust any category up or down.
  - The AI mathematically recalculates and distributes the remaining categories to maintain budget equilibrium.
  - One-click application synchronizes updates directly to the database.

#### 4. Zero-Trust Biometric Face Lock & Security Gate
* **WebAssembly Face Detection (`face-api.js`)**:
  - Real-time video frame analysis directly on the client's GPU/CPU.
  - Calculates 128-dimensional facial landmark vector embeddings.
  - Computes Euclidean distance between registered vector and live face.
  - Biometric threshold matching: `< 0.45` Euclidean distance verifies identity.
* **Fallback Master PIN**: 4-digit PIN protected with client-side SHA-256 hashing.
* **Auto-Lock Timeout**: Automatically locks the dashboard after inactivity to protect open browser tabs.

#### 5. Cross-Platform PC & Mobile WebPush Center
* **W3C Web Push & Service Worker (`/public/sw.js`)**:
  - Works on Google Chrome, Microsoft Edge, Safari (macOS & iOS 16.4+), Firefox, and Android.
* **Automated Notification Triggers**:
  - **85% Budget Warning**: Fires when spending in any category nears budget limits.
  - **Payday Deposit**: Celebrates and prompts automated 20% savings allocation on salary dates.
  - **Recurring Bill Alerts**: Reminds users 48 hours before utility or credit card due dates.
  - **Vault Security Events**: Instant alert upon successful login or suspicious unlocking attempts.
* **Push Management Console**: Real-time permission status inspector, custom push dispatch testing, and delivery logs.

#### 6. 24/7 Fiduciary AI Financial Advisor Drawer
* **Real-time Streaming Financial Advice**: Powered by Google Gemini.
* **Context-Aware Recommendations**: The AI analyzes the user's live balance, active transactions, and budget ratios to deliver specific, actionable advice.
* **Persistent Chat History**: Synchronized via Firestore with offline localStorage caching.

---

### C. Enterprise Admin Console (`/admin`)

* **Role-Based Access Control (RBAC)**: Secure gate requiring admin credentials.
* **User Management Table**:
  - List registered accounts with status toggles (Active / Suspended).
  - Inspect user roles (User / VIP / Admin) and registered biometric credentials.
* **Multi-Model AI Orchestrator**:
  - Real-time API key management for Google Gemini, OpenAI GPT, and Z AI (GLM).
  - Real-time latency benchmarking and health checks.
  - Configurable routing rules (Lowest Latency vs. Highest Accuracy).
* **System Telemetry & Security Audit Logs**: Live stream of system events, OCR processing jobs, and push notification dispatches.

---

## 3. Mathematical & Algorithmic Models

### 1. Emergency Runway Formula
$$\text{Runway (Months)} = \frac{\text{Liquid Savings Balance}}{\text{Average Monthly Essential Needs}}$$

### 2. 50/30/20 Rebalancing Algorithm
Given total income $I$, and a user-specified adjustment $\Delta C_k$ on category $k$:
$$\text{Available Pool} = I - (C_k + \Delta C_k)$$
Each remaining category $j \neq k$ is adjusted proportionally to its base target weight $w_j$:
$$C_j' = \text{Available Pool} \times \frac{w_j}{\sum_{i \neq k} w_i}$$

### 3. Biometric Match Confidence
Given live face vector $\vec{V}_{\text{live}}$ and stored reference vector $\vec{V}_{\text{ref}}$:
$$d = \|\vec{V}_{\text{live}} - \vec{V}_{\text{ref}}\|_2 = \sqrt{\sum_{i=1}^{128} (V_{\text{live}, i} - V_{\text{ref}, i})^2}$$
Match is verified if $d \le 0.45$.

---

## 4. Privacy & Compliance Principles

1. **Client-Side Data Boundary**: Facial vectors, PIN hashes, and sensitive authentication tokens remain on device or encrypted in private user Firestore paths.
2. **Zero Commercial Data Sharing**: No tracking pixels, marketing telemetry, or third-party analytics cookies.
3. **Complete Data Deletion**: Users can export their transaction ledger to CSV/JSON or permanently purge their vault in one click.
