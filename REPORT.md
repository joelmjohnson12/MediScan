# Project Report: CareFlow EHR — Web-Based Electronic Health Record System

**Course:** HI-B-3: Application of Health Informatics (WS 26/27) — Portfolio 2  
**Institution:** Deggendorf Institute of Technology (THD) — European Campus Rottal-Inn  
**Instructors:** Prof. Dr. Mouzhi Ge  
**Authors:** Venkidesh Shankar, Joel M Johnson *(update if needed)*  
**Submission Date:** December 2026  
**Repository URL:** `[Insert your GitHub repository link]`  
**Live Deployment URL:** `[Insert your Render / Netlify / Vercel link]`

---

## 1. Introduction & Objectives

Modern healthcare delivery depends on structured, interoperable, and usable Electronic Health Record (EHR) systems. Traditional paper charts or fragmented files lead to incomplete patient histories, medication errors, and poor communication across providers.

The objective of this Portfolio 2 project is to design, implement, evaluate, and deploy a full-stack web-based EHR application (**CareFlow EHR**) tailored for outpatient and clinical workflows. Specifically, the project aims to:
1. Provide a clean, role-authenticated web interface using **HTML5, CSS3, Bootstrap 5.3, and JavaScript**.
2. Implement a RESTful backend architecture using **JavaScript (Node.js + Express.js)** connected to a relational database (**PostgreSQL / MySQL**, with a zero-config JSON adapter for portable local demonstration).
3. Support full **CRUD (Create, Read, Update, Delete)** operations across core EHR domains: Patient Demographics, Vital Signs & Observations, Conditions/Diagnoses, Medications, Allergies, and SOAP Encounters.
4. Demonstrate Health Informatics interoperability using **HL7 FHIR R4** (`Bundle`, `Patient`, `Observation`, `Condition`, `MedicationRequest`, `AllergyIntolerance`, `Encounter`) and **HL7 v2.5.1** message previews.
5. Evaluate system usability using the **System Usability Scale (SUS)** against the established usability benchmark of **68**.

---

## 2. System Architecture

CareFlow EHR follows a clean **three-tier client-server architecture**:

```
+-------------------------------------------------------------+
| Presentation Layer (Frontend)                               |
| HTML5 + External CSS + Bootstrap 5.3 + Vanilla JavaScript   |
| - login.html (Authentication GUI)                           |
| - index.html (Dashboard, Patient Directory, Chart, FHIR, SUS)|
+------------------------------+------------------------------+
                               | HTTPS / REST JSON (Bearer JWT)
+------------------------------v------------------------------+
| Application Layer (Backend)                                 |
| Node.js + Express.js REST API                               |
| - /api/auth/*      (Login, Register, JWT verification)      |
| - /api/patients/*  (Patient Demographics CRUD)              |
| - /api/:resource/* (Observations, Conditions, Meds,         |
|                     Allergies, Encounters CRUD)             |
| - /api/fhir/*      (FHIR R4 Bundle & HL7 v2 transformation) |
| - /api/sus/*       (SUS score computation & storage)        |
+------------------------------+------------------------------+
                               | SQL / Repository Adapter
+------------------------------v------------------------------+
| Persistence Layer (Database)                                |
| - PostgreSQL (Production / Render Managed DB)               |
| - MySQL 8+ (Alternative relational schema)                  |
| - Local JSON store (Zero-setup offline development mode)    |
+-------------------------------------------------------------+
```

### Technology Justification
- **Bootstrap 5.3 (Frontend):** Chosen as the stable version specified in the course for responsive grid layouts, accessible modals, tabbed clinical charts, and consistent form controls.
- **Node.js + Express.js (Backend):** Enables unified JavaScript across client and server, lightweight REST routing, CORS support for split cloud hosting, and straightforward deployment to Render.
- **PostgreSQL / MySQL (Database):** Relational integrity with foreign keys (`ON DELETE CASCADE` from `patients` to all clinical child tables) ensures clinical records remain consistent.

---

## 3. Database Design

The relational schema (provided in `db/schema.postgres.sql` and `db/schema.mysql.sql`) consists of **8 normalized tables**:

| Table | Purpose | Key Fields & Relationships |
|---|---|---|
| `users` | Clinician, nurse, and admin authentication | `id` (PK), `email` (UNIQUE), `role`, `department`, `password_hash` |
| `patients` | Core patient demographics & insurance | `id` (PK), `mrn` (UNIQUE), `first_name`, `last_name`, `birth_date`, `gender`, `blood_type`, `insurance_provider`, `insurance_number` |
| `observations` | Vital signs & lab values | `id` (PK), `patient_id` (FK -> `patients.id`), `loinc_code`, `value_text`, `numeric_value`, `unit` |
| `conditions` | Clinical diagnoses | `id` (PK), `patient_id` (FK), `icd10_code`, `name`, `clinical_status`, `severity`, `onset_date` |
| `medications` | Medication prescriptions | `id` (PK), `patient_id` (FK), `drug_code` (PZN), `name`, `dosage`, `frequency`, `route`, `status` |
| `allergies` | Allergies & intolerances | `id` (PK), `patient_id` (FK), `substance`, `category`, `criticality`, `reaction` |
| `encounters` | Clinical visits & SOAP notes | `id` (PK), `patient_id` (FK), `encounter_type`, `practitioner`, `reason`, `subjective`, `objective`, `assessment`, `plan` |
| `sus_responses` | System Usability Scale responses | `id` (PK), `respondent_name`, `respondent_role`, `q1`–`q10`, `sus_score`, `comments` |

All clinical child tables reference `patients(id)` with `ON DELETE CASCADE`, guaranteeing referential integrity when a patient record is removed.

---

## 4. HL7 & FHIR R4 Interoperability

To align with Health Informatics interoperability standards covered in the lecture, CareFlow EHR includes a dedicated transformation service (`src/services/fhirService.js`):

1. **FHIR R4 `$everything` Bundle (`GET /api/fhir/Patient/:id/everything`)**:
   - Maps patient demographics to `Patient` (with official MRN identifier).
   - Maps vitals/labs to `Observation` using **LOINC** coding (e.g., `85354-9` Blood Pressure, `8867-4` Heart Rate, `2339-0` Fasting Blood Glucose, `2708-6` SpO2).
   - Maps diagnoses to `Condition` using **ICD-10** coding (e.g., `I10`, `E11.9`, `I50.9`).
   - Maps prescriptions to `MedicationRequest` with **PZN** coding and `dosageInstruction`.
   - Maps allergies to `AllergyIntolerance` and visits to `Encounter`.
   - Clinicians can inspect the live JSON bundle and download it as `<patient>.fhir.json`.
2. **HL7 v2.5.1 Preview**:
   - Generates `MSH`, `PID`, `PV1`, `DG1`, and `OBX` segments from the stored EHR record to demonstrate legacy hospital interface compatibility.

---

## 5. Implementation & User Interface

### 5.1 Login GUI (`public/login.html`)
- Provides Sign-In and Registration tabs backed by `/api/auth/login` and `/api/auth/register`.
- Passwords are hashed using `bcryptjs`, and authenticated sessions use signed JSON Web Tokens (`jsonwebtoken`).
- Includes one-click demo credential buttons (`Dr. Mueller`, `H. Schmidt`, `Admin`) for rapid verification.

### 5.2 Dashboard & Website Layout (`public/index.html`)
- **Top Navigation Bar**: Displays application identity, active database backend badge (`JSON` / `POSTGRES` / `MYSQL`), logged-in clinician role, and logout action.
- **Sidebar Navigation**: Switches seamlessly between **Dashboard**, **Patients Directory**, **Patient EHR Chart**, **HL7 & FHIR R4**, and **SUS Usability Survey**.
- **Dashboard KPIs**: Summarizes total registered patients, active conditions, active prescriptions, and live SUS score relative to the 68 benchmark.

### 5.3 Patient EHR Chart & Full CRUD
- **Patient Banner**: Displays MRN, active status, blood type, insurance details, and high-visibility **Allergy Alert Pills** at the top of the chart.
- **Clinical Tabs**: Separate tabs for Vitals & Labs, Diagnoses, Medications, Allergies, and SOAP Encounters. Every module supports Create, Read, Update, and Delete via Bootstrap 5.3 modals and immediate toast notifications.

*(Insert screenshots of the Login GUI, Dashboard, Patient EHR Chart, and FHIR Inspector here after running the application locally.)*

---

## 6. System Usability Scale (SUS) Evaluation

Usability is evaluated using **John Brooke's (1996) System Usability Scale (SUS)**, integrated directly into the **SUS Usability Survey** view and `/api/sus` API.

### 6.1 Methodology & Formula
Participants rate 10 alternating positive and negative statements on a 5-point Likert scale (`1 = Strongly Disagree` to `5 = Strongly Agree`). For each respondent:
- Odd-numbered items (`q1, q3, q5, q7, q9`) contribute `(score - 1)`.
- Even-numbered items (`q2, q4, q6, q8, q10`) contribute `(5 - score)`.
- The sum of all 10 contributions is multiplied by `2.5` to yield a score on a `0–100` scale.

The resulting mean score is compared against the standard **SUS Usability Benchmark of 68** (Sauro & Lewis).

### 6.2 Observed Evaluation Results
*(Complete this table after conducting your user testing sessions with classmates/testers using the built-in SUS Survey tab.)*

| Participant | Role | SUS Score (0–100) | Qualitative Feedback |
|---|---|---|---|
| Participant 1 | `[e.g., Health Informatics Student]` | `[Score]` | `[Notes]` |
| Participant 2 | `[e.g., Health Informatics Student]` | `[Score]` | `[Notes]` |
| Participant 3 | `[e.g., Clinician / Tester]` | `[Score]` | `[Notes]` |
| **Mean SUS Score** | — | **`[Mean]`** | **Benchmark: 68** |

---

## 7. Cloud Deployment

CareFlow EHR supports two deployment workflows taught in the course:
1. **Unified Backend + Frontend on Render**: Using `render.yaml`, a Node.js web service and a managed PostgreSQL database (`careflow-ehr-db`) are provisioned together. Express serves both `/api/*` and the static Bootstrap frontend (`public/`).
2. **Decoupled Static Frontend + Render API**: The `public/` directory can be deployed to **Netlify**, **Vercel** (via `vercel.json`), or **GitHub Pages**, while `public/js/config.js` points `CAREFLOW_API_BASE` to the Render backend URL with CORS enabled.

---

## 8. Conclusion & Future Work

CareFlow EHR demonstrates an end-to-end Health Informatics web application combining role-based authentication, structured relational clinical storage, full CRUD operations, HL7 FHIR R4 interoperability, and integrated SUS usability measurement.

Future enhancements include:
- Role-based fine-grained permissions (e.g., restricting prescription edits to physicians).
- Interactive vital-sign trend charts (e.g., systolic/diastolic blood pressure over time).
- Integration with external FHIR terminology servers (SNOMED CT / LOINC validation) and automated clinical decision support alerts for drug-allergy interactions.
