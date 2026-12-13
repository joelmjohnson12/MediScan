# MediScan

Patient-facing medication lookup and accessible leaflet web application built for **HI-B-3: Application of Health Informatics (WS 26/27)** at Deggendorf Institute of Technology (European Campus Rottal-Inn).

MediScan lets patients scan a medication package barcode or 2D QR code (or search by PZN, GTIN, or name), confirm the exact product, and read approved **PharmNet.Bund / EMA** leaflet information in plain B1-level language with adjustable text size, high-contrast mode, and read-aloud audio.

---

## Key Features

- **Barcode & 2D QR Code Scanner**: Live camera scanning (`html5-qrcode`) and image-file barcode/QR decoding, plus manual PZN/GTIN/name search and clickable demo package codes.
- **Mandatory Product Confirmation**: Patients confirm exact product name, active ingredient, strength, and dosage form before viewing any leaflet summary.
- **Safety Gate (Hard Stop with Referral)**: Verifies official source (`PharmNet.Bund` / `EMA`), source version date, verification status, and critical warnings before displaying a summary. Unverified records trigger a hard stop advising the patient to consult a pharmacist or doctor.
- **Accessible 5-Section Plain Summary (EN / DE)**:
  1. What it is for
  2. How to take it
  3. Important warnings (shown side-by-side with original official wording)
  4. Possible side effects (shown side-by-side with original official wording)
  5. When to see a doctor or pharmacist
- **Accessibility Controls**: Normal / Large / Extra-Large text (`A` / `A+` / `A++`), High Contrast mode, English/German toggle, and Web Speech API **Read Aloud** audio.
- **Leaflet-Grounded Q&A**: Answers follow-up questions (e.g., alcohol, food, missed dose) strictly from the confirmed medicine's structured leaflet entries.
- **My Medication List (Full CRUD)**: Patients save confirmed medicines, add personal schedule labels and notes, edit or remove entries, and print a clean summary for doctor or pharmacy visits.
- **Catalog Admin & SUS Evaluation**: Admin accounts (`admin@mediscan.de`) can manage the approved leaflet catalog; all users can submit Brooke (1996) **System Usability Scale (SUS)** ratings compared against the **68** benchmark.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Bootstrap 5.3.3, Bootstrap Icons, `zxing-wasm` (ZXing-C++ WebAssembly), Web Speech API, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Auth | `bcryptjs`, `jsonwebtoken` |
| Database | PostgreSQL (`pg`), MySQL 8+ (`mysql2`), or Local JSON (`data/mediscan-store.json`) |

---

## Quick Start (Local)

```powershell
cd ehr-app
copy .env.example .env
npm.cmd install
npm.cmd start
```
*(In Windows PowerShell, `npm.cmd` avoids `npm.ps1` execution policy restrictions; `node src/server.js` also works directly.)*

Open **http://localhost:3000** in your browser.

---

## Demo Accounts

All seeded accounts use the password `MediScan2026!`:

| Role | Email | Capabilities |
|---|---|---|
| Patient | `patient.weber@mediscan.de` | Barcode/QR scan, plain summaries, Q&A, My Medication List CRUD, SUS survey |
| Admin | `admin@mediscan.de` | All patient features plus Approved Leaflet Catalog CRUD |

### Sample Codes to Test
- `16568205` (IBUPROFEN Filmtabletten 400 mg Apondium, PZN / Code-39)
- `00266040` (Ibu-ratiopharm 400 mg akut, PZN)
- `01126111` (Paracetamol-ratiopharm 500 mg, PZN)
- `05520856` (Pantoprazol-ratiopharm SK 20 mg, PZN)
- `10203603` (Aspirin 500 mg, PZN)
- `04829103` (Ramipril-ratiopharm 5 mg, PZN)
- `04150019283749` (Metformin HEXAL 850 mg, GTIN)
- `02158142` (Cetirizin-ratiopharm 10 mg, PZN)
- `00010808` (ACC akut 600 mg, PZN)
- `06865959` (Bisoprolol-ratiopharm 5 mg, PZN)
- `02634097` (Amlodipin-ratiopharm 5 mg N, PZN)
- `02394428` (Amoxicillin-ratiopharm 1000 mg, PZN)
- `00913893` (Omeprazol-ratiopharm NT 20 mg, PZN)
- `99999999` (Unverified Sample Pack, triggers the Safety Gate Hard Stop)

---

## Database & Deployment

- **Zero-config JSON (default):** `DB_CLIENT=json` persists seeded data in `data/mediscan-store.json`.
- **PostgreSQL / Render:** Set `DB_CLIENT=postgres`, `PGSSL=true`, and `DATABASE_URL` (see `render.yaml` and `db/schema.postgres.sql`).
- **MySQL 8+:** Set `DB_CLIENT=mysql` and `MYSQL_*` variables in `.env` (see `db/schema.mysql.sql`).
- **Split Frontend:** Deploy `public/` to Netlify, Vercel (`vercel.json`), or GitHub Pages and set `window.CAREFLOW_API_BASE` in `public/js/config.js` to your Render backend URL.
