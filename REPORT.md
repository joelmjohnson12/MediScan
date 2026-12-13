# Project Report: MediScan: Web-Based Patient Medication Lookup & Accessible Leaflet System

**Course:** HI-B-3: Application of Health Informatics (WS 26/27) - Portfolio 2  
**Institution:** Deggendorf Institute of Technology (THD) - European Campus Rottal-Inn  
**Instructor:** Prof. Dr. Mouzhi Ge  
**Group:** Group K  
**Authors:** Venkidesh Shankar, Joel M Johnson  
**Submission Date:** December 2026  
**GitHub Repository:** https://github.com/joelmjohnson12/MediScan.git

---

## 1. Introduction & Objectives

Patients managing multiple chronic medications (polypharmacy), older adults with reduced vision, and non-native speakers often struggle to read printed medication package leaflets. Leaflets use small print, dense medical terminology, and long warning lists, and patients rarely have a persistent digital record of what they take and why.

The objective of this Portfolio 2 project is to design, implement, and deploy **MediScan**, a full-stack web application that turns a medication package barcode or 2D QR code into an accessible, plain-language explanation backed by approved **PharmNet.Bund / EMA** leaflet data. Specifically, the application:
1. Provides a responsive, accessible patient interface using **HTML5, CSS3, Bootstrap 5.3, and JavaScript** with adjustable text size (`A`, `A+`, `A++`), high-contrast mode, bilingual **English / German** toggle, and **Read Aloud** audio (Web Speech API).
2. Implements a RESTful backend using **Node.js and Express.js** with **PostgreSQL / MySQL** schemas (and a zero-config JSON persistence adapter for local testing).
3. Supports **camera and image-based barcode/QR scanning** (`BarcodeDetector` + `html5-qrcode`), including German **Code-39 PZN** (`-16568205`), **PPN/EAN-13** (`4150...`), **GTIN-14** (`04150...`), and **GS1 DataMatrix** (`01...`) parsing.
4. Enforces a backend **Safety Gate** that blocks unverified or incomplete records and refers the patient to a pharmacist or doctor.
5. Provides full **CRUD (Create, Read, Update, Delete)** for the patient's personal **Saved Medication List** and the admin **Leaflet Catalog**, plus an integrated **System Usability Scale (SUS)** evaluation tool.

---

## 2. System Architecture

MediScan uses a three-tier client-server architecture:

```text
+-------------------------------------------------------------------+
| Presentation Layer (Frontend - public/)                           |
| HTML5 + CSS3 + Bootstrap 5.3 + Vanilla JavaScript                 |
| - login.html: Patient & Admin Authentication GUI                  |
| - index.html: Camera/Photo Barcode & QR Scanner, Confirmation,    |
|   Plain-Language Summary, Read Aloud, My Medication List, SUS     |
+---------------------------------+---------------------------------+
                                  | HTTPS / REST JSON (Bearer JWT)
+---------------------------------v---------------------------------+
| Application Layer (Backend - src/)                                |
| Node.js + Express.js REST API                                     |
| - /api/auth/*        Login, Register, JWT verification            |
| - /api/medications/* Barcode/PZN/GTIN lookup, Summary + Safety    |
|                      Gate, Leaflet-only Q&A, Admin Catalog CRUD   |
| - /api/saved/*       Patient Saved Medication List CRUD           |
| - /api/sus/*         SUS score calculation & storage              |
+---------------------------------+---------------------------------+
                                  | SQL / Repository Adapter
+---------------------------------v---------------------------------+
| Persistence Layer (Database - db/ & src/db/)                      |
| - PostgreSQL (Production / Render Managed DB)                     |
| - MySQL 8+ (Alternative relational schema)                        |
| - Local JSON store (Zero-config offline development mode)         |
+-------------------------------------------------------------------+
```

---

## 3. Database Design

The relational schema (`db/schema.postgres.sql` and `db/schema.mysql.sql`) contains four normalized tables:

| Table | Purpose | Key Columns & Relationships |
|---|---|---|
| `users` | Patient and admin authentication | `id` (PK), `email` (UNIQUE), `full_name`, `role`, `preferred_language`, `password_hash` |
| `medications_catalog` | Approved structured medication leaflets | `id` (PK), `pzn` (UNIQUE), `gtin` (UNIQUE), `name`, `active_ingredient`, `strength`, `dosage_form`, `source_name`, `source_date`, `verified_status`, `sections_en` (JSON), `sections_de` (JSON), `original_warnings`, `original_side_effects`, `qa_entries` (JSON) |
| `saved_medications` | Patient's personal medication list | `id` (PK), `user_id` (FK -> `users.id`), `medication_id` (FK -> `medications_catalog.id`), `personal_note`, `schedule_label`, `saved_at` |
| `sus_responses` | System Usability Scale evaluations | `id` (PK), `respondent_name`, `respondent_role`, `q1`..`q10`, `sus_score`, `comments`, `created_at` |

---

## 4. Six-Stage Pipeline & Core Features

1. **Identification (`GET /api/medications/lookup`):** Patients scan a 1D/2D barcode using their webcam or upload a photo (`BarcodeDetector` with `html5-qrcode` fallback and dual-pass horizontal-mirror decoding). The parser extracts 7-8 digit PZNs (including Code-39 `-XXXXXXXX`), 13-digit `4150` EAN codes, 14-digit `04150` GTINs, and GS1 DataMatrix `(01)` strings. Patients must tap **"Yes, This Is My Medicine"** before any leaflet is shown.
2. **Official Data Source:** Structured leaflets are stored with `source_name` (`PharmNet.Bund` / `EMA`), `source_date`, and `original_leaflet_url`. The seeded catalog includes 14 verified German medicines (e.g., Ibu-ratiopharm 400 mg, IBUPROFEN 400 mg Apondium PZN `16568205`, Paracetamol 500 mg, Pantoprazol 20 mg, Aspirin 500 mg, Ramipril 5 mg, Metformin 850 mg, L-Thyroxin 75 ug, Salbutamol 100 ug, Cetirizin 10 mg, ACC akut 600 mg, Bisoprolol 5 mg, Amlodipin 5 mg, Amoxicillin 1000 mg, Omeprazol 20 mg) plus 1 unverified demo pack (`99999999`).
3. **Section-Level Retrieval & Leaflet-Only Q&A (`POST /api/medications/:id/ask`):** Follow-up questions (e.g., alcohol, food, missed dose) are answered strictly from the confirmed medicine's `qa_entries`.
4. **Plain-Language Summarization:** Displays five fixed B1-level sections in English or German: *What it is for*, *How to take it*, *Important warnings*, *Possible side effects*, and *When to see a doctor or pharmacist*. Warnings and side effects are shown side-by-side with the original official wording.
5. **Safety Gate (`src/services/safetyGate.js`):** Verifies official source metadata, verification status, critical warnings, and original leaflet link. If any check fails (demonstrated with PZN `99999999`), MediScan triggers a **Hard Stop** with a pharmacist/doctor referral.
6. **Accessible Output & Saved List CRUD (`/api/saved`):** Includes `A`/`A+`/`A++` text sizing, High Contrast mode, Web Speech Read Aloud, and full CRUD for saving medicines, editing personal reminders, and printing a visit summary (`@media print`).

---

## 5. System Usability Scale (SUS) Evaluation

MediScan includes an integrated **SUS Usability Survey** (`/api/sus`) implementing John Brooke's (1996) 10-item Likert questionnaire:
- Odd items (`q1, q3, q5, q7, q9`) contribute `(score - 1)`.
- Even items (`q2, q4, q6, q8, q10`) contribute `(5 - score)`.
- The sum is multiplied by `2.5` to produce a `0-100` score and compared against the **68** usability benchmark.

*(Record your actual participant SUS scores from the in-app survey before final submission if required by your test protocol.)*

---

## 6. Cloud Deployment & Demo Accounts

MediScan supports single-service deployment on **Render** (`render.yaml` provisioning a Node.js web service and managed PostgreSQL) as well as split deployment with the static `public/` frontend on **Netlify**, **Vercel** (`vercel.json`), or **GitHub Pages** and the API on Render.

| Role | Email | Password |
|---|---|---|
| Patient | `patient.weber@mediscan.de` | `MediScan2026!` |
| Admin | `admin@mediscan.de` | `MediScan2026!` |

---

## 7. Conclusion

MediScan demonstrates a complete, patient-centered Health Informatics web application combining real barcode/QR scanning, strict product confirmation, structured official leaflet retrieval, rule-based safety gating, accessible presentation, persistent medication list CRUD, and integrated SUS usability evaluation.
