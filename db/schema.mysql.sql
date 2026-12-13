-- MediScan Patient App - MySQL 8+ Schema

CREATE DATABASE IF NOT EXISTS mediscan_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mediscan_app;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) UNIQUE NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  role VARCHAR(40) NOT NULL DEFAULT 'patient',
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'en',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS medications_catalog (
  id INT AUTO_INCREMENT PRIMARY KEY,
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
  sections_en JSON NOT NULL,
  sections_de JSON NOT NULL,
  original_warnings TEXT,
  original_side_effects TEXT,
  qa_entries JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_medications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  medication_id INT NOT NULL,
  personal_note TEXT,
  schedule_label VARCHAR(120),
  saved_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_med (user_id, medication_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (medication_id) REFERENCES medications_catalog(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sus_responses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  respondent_name VARCHAR(120) DEFAULT 'Anonymous',
  respondent_role VARCHAR(80) DEFAULT 'Patient',
  q1 TINYINT NOT NULL,
  q2 TINYINT NOT NULL,
  q3 TINYINT NOT NULL,
  q4 TINYINT NOT NULL,
  q5 TINYINT NOT NULL,
  q6 TINYINT NOT NULL,
  q7 TINYINT NOT NULL,
  q8 TINYINT NOT NULL,
  q9 TINYINT NOT NULL,
  q10 TINYINT NOT NULL,
  sus_score DOUBLE NOT NULL,
  comments TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
