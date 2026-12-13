-- MediScan Patient App - PostgreSQL Schema

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(150) UNIQUE NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'patient',
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medications_catalog (
  id SERIAL PRIMARY KEY,
  pzn VARCHAR(30) UNIQUE NOT NULL,
  gtin VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  active_ingredient VARCHAR(180) NOT NULL,
  strength VARCHAR(80) NOT NULL,
  dosage_form VARCHAR(100) NOT NULL,
  manufacturer VARCHAR(150),
  source_name VARCHAR(120) NOT NULL,
  source_date DATE,
  original_leaflet_url TEXT,
  verified_status VARCHAR(30) NOT NULL DEFAULT 'verified',
  sections_en JSONB NOT NULL,
  sections_de JSONB NOT NULL,
  original_warnings TEXT,
  original_side_effects TEXT,
  qa_entries JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS saved_medications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  medication_id INTEGER NOT NULL REFERENCES medications_catalog(id) ON DELETE CASCADE,
  personal_note TEXT,
  schedule_label VARCHAR(120),
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, medication_id)
);

CREATE TABLE IF NOT EXISTS sus_responses (
  id SERIAL PRIMARY KEY,
  respondent_name VARCHAR(120) DEFAULT 'Anonymous',
  respondent_role VARCHAR(80) DEFAULT 'Patient',
  q1 SMALLINT NOT NULL CHECK (q1 BETWEEN 1 AND 5),
  q2 SMALLINT NOT NULL CHECK (q2 BETWEEN 1 AND 5),
  q3 SMALLINT NOT NULL CHECK (q3 BETWEEN 1 AND 5),
  q4 SMALLINT NOT NULL CHECK (q4 BETWEEN 1 AND 5),
  q5 SMALLINT NOT NULL CHECK (q5 BETWEEN 1 AND 5),
  q6 SMALLINT NOT NULL CHECK (q6 BETWEEN 1 AND 5),
  q7 SMALLINT NOT NULL CHECK (q7 BETWEEN 1 AND 5),
  q8 SMALLINT NOT NULL CHECK (q8 BETWEEN 1 AND 5),
  q9 SMALLINT NOT NULL CHECK (q9 BETWEEN 1 AND 5),
  q10 SMALLINT NOT NULL CHECK (q10 BETWEEN 1 AND 5),
  sus_score DOUBLE PRECISION NOT NULL,
  comments TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
