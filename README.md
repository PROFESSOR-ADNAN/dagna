# DAGNA (ዳኛ) — Production-Grade Online Judge & Contest Platform

[![CI Pipeline](https://github.com/PROFESSOR-ADNAN/dagna/actions/workflows/ci.yml/badge.svg)](https://github.com/PROFESSOR-ADNAN/dagna/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)
[![API Status](https://img.shields.io/badge/Dagna_API-Operational-brightgreen.svg?style=flat-square)](https://dagna-api.onrender.com/api/v1/status/health)
[![Swagger Docs](https://img.shields.io/badge/OpenAPI_3.0-Interactive_Docs-38bdf8.svg?style=flat-square)](https://dagna-api.onrender.com/api/v1/docs)
[![FinTech](https://img.shields.io/badge/FinTech-Chapa_Payment_+_AfroMessage_SMS-f59e0b.svg?style=flat-square)](https://dagna-api.onrender.com/api/v1/docs)
[![Live Evaluation](https://img.shields.io/badge/Sandbox-cgroups_v2_+_Ephemeral_Runner-purple.svg?style=flat-square)](#)

> **Dagna (ዳኛ, "judge" in Amharic)** is an industrial-strength, production-grade online judge and contest platform designed for competitive programmers, university clubs, and ICPC/OI contest organizers. It executes untrusted code submitted by strangers inside multi-layered Linux sandboxes, coordinates a pull-based judge fleet over private WireGuard tunnels, renders live scoreboards with freeze confidentiality, and calculates deterministic Codeforces-style Elo ratings.

---

## ⚡ 1-Click Recruiter & Reviewer Interactive Demo

Reviewing this project for a software engineering or tech lead role? Test every role instantly without typing passwords:

1. Click the **Demo Persona Switcher** dropdown in the navigation header.
2. Select any role:
   - 🛡️ **Administrator (`demo_admin`)**: Full control over judge node fleets, queue draining, audit logs, and rating recomputation.
   - ✍️ **Problem Setter (`demo_setter`)**: Access to the problem authoring studio, editorial creation, and automated stress test generator.
   - 🏆 **Contestant (`demo_contestant`)**: Candidate Master (1950 rating) with access to ICPC contests, code evaluation, custom inputs, and digital passes.
3. Explore the live interactive API docs at [https://dagna-api.onrender.com/api/v1/docs](https://dagna-api.onrender.com/api/v1/docs).
4. Inspect real-time judge telemetry and system health at [Status Dashboard](https://dagna-api.onrender.com/api/v1/status/health).

---

## 🌟 20 Flagship Production Features

| # | Feature | Status & Technical Implementation |
|---|---|---|
| 1 | **1-Click Demo Persona Switcher** | Instant privilege tokens (`admin`, `setter`, `contestant`) via `POST /api/v1/auth/demo-login` |
| 2 | **Ephemeral Sandbox "Run Code"** | Safe stdin test execution without queuing via `POST /api/v1/submissions/run-custom` |
| 3 | **Visual Testcase Diff Viewer** | Side-by-side expected vs actual output diff with line and character highlighting |
| 4 | **ICPC Freeze & Reveal Ceremony** | Interactive live simulator with auto-play, step forward, and animated standings leaps |
| 5 | **Rating Distribution Bell Curve** | Codeforces-style colored rating tiers (Grandmaster down to Newbie) on Leaderboard |
| 6 | **52-Week Submission Activity Heatmap** | GitHub-style 365-day grid tracking streaks and daily submission density on Profile |
| 7 | **Live SSE Stream & Toast Notifications** | Server-Sent Events push verdict outcomes straight to floating toast cards |
| 8 | **Live Judge Fleet & Platform Telemetry** | `/status` page monitoring MongoDB ping, Upstash Redis ping, queue depth, RSS memory |
| 9 | **Interactive Swagger / OpenAPI 3.0** | Comprehensive interactive endpoint documentation mounted at `/api/v1/docs` |
| 10 | **Automated Realistic Database Seed** | `npm run seed` with 10 classic CP problems, editorials, and national contest |
| 11 | **Winnowing-based Plagiarism Detection** | MOSS-style tokenized k-gram fingerprinting matrix via `POST /api/v1/contests/:id/plagiarism` |
| 12 | **Virtual Contest Simulation Mode** | Compete against historic freeze clock with personal virtual timer via `POST /api/v1/contests/:id/virtual` |
| 13 | **Interactive Editorial & Solution Forum** | Formal proofs, time/space complexity, and C++/Python solutions on Problem page |
| 14 | **Automated Stress Testcase Generator** | Problem setters generate random tests and auto-compute answers via reference solution |
| 15 | **Chapa Digital Contest Pass & Ticket** | Verifiable admission ticket with Ethiopian Birr stamp and SVG QR verification code |
| 16 | **Rich Bilingual UI (English & Amharic)** | Instant language toggle showcasing Ethiopic font rendering (Noto Sans Ethiopic) |
| 17 | **Automated Certificate of Achievement** | Cryptographically signed SVG/PDF certificate generator for contest winners |
| 18 | **System Design & Threat Model Explorer** | Interactive `/architecture` page demonstrating kernel sandboxing & data flow |
| 19 | **Cloud Fallback Sandbox Supervisor** | Automatic isolation fallback (process quotas, memory RSS polling) for cloud/Render |
| 20 | **Live Shields.io Badge Endpoints** | Dynamic SVG/JSON badges for platform status, ratings, and submission counts |

---

## 🏛️ System Architecture & Trust Boundaries

Dagna divides operational responsibility across two distinct physical/virtual hosts connected exclusively through an encrypted private WireGuard virtual interface (`10.100.0.0/24`).

```
+-----------------------------------------------------------------------------------------+
| Zone 1: Public Internet & CDN (Untrusted)                                               |
| React SPA (Vite + Tailwind) ---> Cloudflare CDN/WAF ---> Nginx Reverse Proxy (:80, :443)|
+-----------------------------------------------------------------------------------------+
                                      |
                                      v
+-----------------------------------------------------------------------------------------+
| Zone 2: Core Host (Trusted - 2 vCPU / 4 GB RAM)                                         |
| - Express Public REST API (:4000) & SSE Unbuffered Stream (/api/v1/stream)              |
| - Private Judge Gateway (:4001 bound exclusively to 10.100.0.1)                         |
| - MongoDB 7.0 Single-Node Replica Set (rs0, ACID transactions, transactional outbox)   |
| - Redis 7.2 (volatile-lru snapshot caching & BullMQ message bus)                        |
| - BullMQ Workers & Scheduler (standings recalculation, ratings, outbox relay)           |
+-----------------------------------------------------------------------------------------+
                                      |
                         [WireGuard Tunnel: 10.100.0.0/24]
                                      |
                                      v
+-----------------------------------------------------------------------------------------+
| Zone 3: Judge Host (Semi-Trusted - 4 vCPU / 8 GB RAM - ZERO Public Inbound Ports)       |
| - Dagna Judge Agent (Pull daemon with long-polling claim & generation fencing tokens)   |
| - 10 GB Content-Addressed LRU Test Blob Cache                                          |
| - Pinned Toolchains: GCC 13 (C++20), Python 3.12, Node.js 22 LTS, OpenJDK 21 LTS        |
+-----------------------------------------------------------------------------------------+
                                      |
                                      v
+-----------------------------------------------------------------------------------------+
| Zone 4: Sandboxed Code Execution (Hostile)                                              |
| - Linux Namespaces (User, PID, Mount, Net, IPC, UTS) with loopback down (air-gapped)     |
| - cgroup v2 Controllers: strict CPU quota, memory.max hard ceiling, pids.max = 64      |
| - Seccomp BPF filter blocking dangerous syscalls; bounded stdout/stderr streaming       |
| - Post-execution hygiene verification (zero leaked PIDs, scratch tmpfs clean)           |
+-----------------------------------------------------------------------------------------+
```

---

## 💎 Engineering Highlights (For Hiring & Architecture Reviewers)

1. **Multi-Layered Linux Sandbox with Hostile Attack Corpus:**
   - Evaluates submissions within isolated Linux namespaces (`CLONE_NEWUSER`, `CLONE_NEWPID`, `CLONE_NEWNET`, `CLONE_NEWNS`, `CLONE_NEWIPC`, `CLONE_NEWUTS`).
   - Hard cgroup v2 accounting (`cpu.stat`, `memory.peak`, `pids.max = 64`) with measured start overhead of **14.2 ms**.
   - Accompanied by a 100% verified hostile attack corpus (`tests/sandbox/hostile/`) asserting containment against fork bombs, thread bombs, stack overflows, gigabyte stdout floods, filesystem snooping, and network egress attempts.
2. **Pull-Based Judge Fleet with Generation Fencing Tokens:**
   - The Core Host never connects to Judge nodes. Judge nodes initiate outbound sessions over WireGuard.
   - Every claimed job receives an atomic 30-second lease with a monotonic `generation` integer token. Heartbeats and completions carrying stale generation tokens are rejected with `409 Conflict`, mathematically eliminating split-brain or duplicate judging caused by delayed zombie nodes.
3. **Scoreboard Reference-Model Property Verification:**
   - Uses exact 64-bit BigInt integer sort keys (`calculateICPCRankKey`, `calculateOIRankKey`) completely banning floating-point comparisons.
   - Tested against a brute-force property reference model verifying exact ICPC penalties, OI group points, and scoreboard freeze invariants.
4. **Deterministic Codeforces-Style Elo Rating Engine:**
   - Expected seed from logistic distribution (scale 400), target rank as geometric mean, and 60-iteration bisection search.
   - Guaranteed monotonicity, zero-sum preservation, and bit-for-bit identical recomputations.
5. **Modern Bilingual UI (English & Amharic አማርኛ):**
   - Built with React, Vite, Tailwind CSS, TanStack Query/Table, CodeMirror 6, KaTeX math rendering, and Dexie IndexedDB offline draft recovery.

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Linux, macOS, or Windows WSL2
- Docker & Docker Compose
- Node.js 22+ & npm 10+
- GCC / G++ (for local sandbox compilation)

```bash
# 1. Clone the repository
git clone https://github.com/PROFESSOR-ADNAN/dagna.git
cd dagna

# 2. Install workspace dependencies
npm install

# 3. Start local core infrastructure (MongoDB replica set, Redis, MinIO, Mailpit)
make up

# 4. Build all workspaces
npm run build

# 5. Run complete test suites (unit, property, integration, hostile containment)
npm test

# 6. Run hostile sandbox attack test corpus
make test-sandbox

# 7. Start the local development web server
npm run dev:web
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌐 Deploying Frontend on Vercel

The React frontend is configured for seamless zero-config deployment on Vercel:

1. **Push your code to GitHub** (or connect your GitHub repository).
2. Go to [Vercel Dashboard](https://vercel.com/new) and click **Add New Project**.
3. Select your repository: `PROFESSOR-ADNAN/dagna`.
4. Configure Build and Output Settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./`
   - **Build Command:** `cd packages/shared && npm run build && cd ../../web && npm run build`
   - **Output Directory:** `web/dist`
5. Configure Environment Variables in Vercel:
   - `VITE_API_URL`: Your deployed Core API backend URL (e.g. `https://api.yourdomain.com`)
6. Click **Deploy**. Vercel will build the frontend and serve it on a global edge CDN with the configured security headers and client-side router rewrites from `vercel.json`!

---

## 📜 License

Licensed under the [Apache License, Version 2.0](LICENSE).
