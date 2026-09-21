# Voultix AI — Zero-Trust Personal Finance & Wealth Vault

> **Voultix** is an autonomous, privacy-first personal wealth copilot engineered with client-side zero-trust biometric security, Google Gemini multimodal receipt OCR, dynamic 50/30/20 budget intelligence, and real-time PC & Mobile OS push notifications.

---

## 🛡️ Core Highlights

- **Zero-Trust Client-Side Biometrics**: Face authentication embeddings calculated directly in the browser via WebAssembly (`face-api.js`). Raw biometric data never leaves your device memory.
- **Multimodal Receipt OCR with Google Gemini**: Snap or upload any receipt, invoice, or bill. Gemini extracts merchant, transaction timestamp, line items, categorized taxonomy, and payment method in under 2 seconds.
- **Autonomous 50/30/20 Budget Engine**: Mathematical allocation of monthly income into Needs (50%), Wants (30%), and Investments/Savings (20%) with one-click interactive AI rebalancing.
- **Emergency Runway & Financial Shield**: Live calculation of survival burn-rate runway (in months) based on liquid cash reserves vs. essential living costs.
- **Cross-Platform OS Push Notifications**: W3C Web Push & Service Worker (`/sw.js`) delivering native notification banners on Windows, macOS, Linux, Android, and iOS PWAs for 85% budget caps, bill reminders, and salary arrivals.
- **Multi-Currency Global Support**: Instant switching between Indian Rupee (₹), US Dollar ($), Euro (€), British Pound (£), UAE Dirham (د.إ), Singapore Dollar (S$), and more.
- **Cloud Synchronization & RBAC Admin Console**: Persistent Firestore database with role-based access control (`/admin`) and multi-model API key orchestration (Gemini, OpenAI, Z AI).

---

## 🏛️ System Architecture & Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | React 18, Vite, TypeScript |
| **Styling & Animation** | Tailwind CSS, Lucide React, Motion |
| **Biometric Security** | WebAssembly, HTML5 MediaDevices Canvas, SHA-256 PIN Hashing |
| **AI & Multimodal Vision** | `@google/genai` (Gemini 2.5 Flash / Pro Vision), Express Server-Side Proxy |
| **Persistence & Auth** | Firebase Firestore, Firebase Authentication (Email/Password, Google, Apple) |
| **Background Services** | W3C Web Push API, Service Worker (`/public/sw.js`), NotificationCenter |
| **Server & Ingress** | Express (Node.js/TSX), reverse-proxied on port 3000 |

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+ or 20+
- npm or bun

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/your-username/voultix.git
cd voultix
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env` and provide your API keys:
```bash
cp .env.example .env
```

Required keys:
- `GEMINI_API_KEY`: Google Gemini API key for multimodal receipt OCR and financial guide chat.
- `OPENAI_API_KEY` *(Optional)*: Optional fallback for admin multi-model routing.
- `ZHIPU_API_KEY` *(Optional)*: Optional Z AI GLM routing key.

### 4. Run Development Server
```bash
npm run dev
```
The application will launch on `http://localhost:3000`.

### 5. Production Build
```bash
npm run build
npm start
```

---

## 🗺️ Application Routes

- `/` : **Root Landing & Marketing Showcase** — Interactive Runway Simulator, Security Protocol, Feature Bento Grid, Transparent Pricing, and FAQ.
- `/app` (or `#app`): **Voultix Wealth Dashboard** — Full financial command center, analytics charts, transaction logs, biometric face lock, and AI advisor.
- `/admin` (or `#admin`): **Enterprise Admin Console** — Master user management, multi-model latency monitoring, system logs, and security telemetry.

---

## 🔒 Security & Privacy Manifesto

1. **Zero Raw Biometric Storage**: Face vectors are extracted locally inside the browser memory. They are mathematically hashed and never stored in plain text or transmitted across networks.
2. **Server-Side AI Secrets**: Gemini and 3P AI API keys are held securely in backend server memory (`server.ts`) and never leaked to client bundles.
3. **Firestore Security Rules**: Strict per-UID document partitioning ensures users can only read and write their own financial records.
4. **No Third-Party Brokers**: Push notifications use standard browser-native Web Push with zero commercial ad-network integrations.

---

## 📄 License

This project is licensed under the MIT License.
