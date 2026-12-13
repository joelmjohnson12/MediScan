const fs = require('fs');
const path = require('path');
const { getSeedData } = require('./seedData');

const DB_CLIENT = (process.env.DB_CLIENT || (process.env.DATABASE_URL ? 'postgres' : 'json')).toLowerCase();
const JSON_STORE_PATH = path.join(__dirname, '..', '..', 'data', 'mediscan-store.json');

let pgPool = null;
let mysqlPool = null;

function ensureJsonStore() {
  const dir = path.dirname(JSON_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(JSON_STORE_PATH)) {
    fs.writeFileSync(JSON_STORE_PATH, JSON.stringify(getSeedData(), null, 2), 'utf8');
  }
}

function readJsonStore() {
  ensureJsonStore();
  return JSON.parse(fs.readFileSync(JSON_STORE_PATH, 'utf8'));
}

function writeJsonStore(data) {
  ensureJsonStore();
  fs.writeFileSync(JSON_STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function extractCodesFromScan(rawInput) {
  const input = String(rawInput || '').trim();
  const digitsOnly = input.replace(/\D/g, '');
  const candidatePzns = new Set();
  const candidateGtins = new Set();

  // Direct 7-8 digit PZN (e.g. "PZN-02158142" or "2158142")
  if (digitsOnly.length === 7) candidatePzns.add(`0${digitsOnly}`);
  if (digitsOnly.length === 8) candidatePzns.add(digitsOnly);

  // German PPN / EAN-13: 4150 + 8-digit PZN + check digit
  if (digitsOnly.length === 13 && digitsOnly.startsWith('4150')) {
    candidatePzns.add(digitsOnly.slice(4, 12));
    candidateGtins.add(`0${digitsOnly}`);
  }

  // German GTIN-14: 04150 + 8-digit PZN + check digit
  if (digitsOnly.length === 14 && digitsOnly.startsWith('04150')) {
    candidateGtins.add(digitsOnly);
    candidatePzns.add(digitsOnly.slice(5, 13));
  }

  // GS1 DataMatrix: AI (01) + 14-digit GTIN
  const gs1Match = input.match(/01(\d{14})/);
  if (gs1Match) {
    const gtin14 = gs1Match[1];
    candidateGtins.add(gtin14);
    if (gtin14.startsWith('04150')) {
      candidatePzns.add(gtin14.slice(5, 13));
    }
  }

  return { input, digitsOnly, candidatePzns: [...candidatePzns], candidateGtins: [...candidateGtins] };
}
function nextId(items) {
  return items.length === 0 ? 1 : Math.max(...items.map((item) => Number(item.id) || 0)) + 1;
}

function parseJsonField(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

function hydrateMedication(row) {
  if (!row) return null;
  return {
    ...row,
    sections_en: parseJsonField(row.sections_en, {}),
    sections_de: parseJsonField(row.sections_de, {}),
    qa_entries: parseJsonField(row.qa_entries, [])
  };
}

async function execSql(sql, params = []) {
  if (DB_CLIENT === 'postgres') {
    let idx = 0;
    const pgSql = sql.replace(/\?/g, () => `$${++idx}`);
    const res = await pgPool.query(pgSql, params);
    return res.rows;
  }
  if (DB_CLIENT === 'mysql') {
    const [rows] = await mysqlPool.execute(sql, params);
    return rows;
  }
  throw new Error(`Unsupported SQL client: ${DB_CLIENT}`);
}

async function insertSql(sql, params = []) {
  if (DB_CLIENT === 'postgres') {
    let idx = 0;
    const pgSql = sql.replace(/\?/g, () => `$${++idx}`) + ' RETURNING *';
    const res = await pgPool.query(pgSql, params);
    return res.rows[0];
  }
  if (DB_CLIENT === 'mysql') {
    const [result] = await mysqlPool.execute(sql, params);
    return { insertId: result.insertId };
  }
  throw new Error(`Unsupported SQL client: ${DB_CLIENT}`);
}

async function initPostgres() {
  const { Pool } = require('pg');
  const useSsl = process.env.PGSSL === 'true' || process.env.NODE_ENV === 'production';
  pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: useSsl ? { rejectUnauthorized: false } : false
  });
  const schemaSql = fs.readFileSync(path.join(__dirname, '..', '..', 'db', 'schema.postgres.sql'), 'utf8');
  await pgPool.query(schemaSql);

  const countRes = await pgPool.query('SELECT COUNT(*)::int AS cnt FROM users');
  if (countRes.rows[0].cnt === 0) {
    await seedSqlDatabase('postgres');
  }
}

async function initMysql() {
  const mysql = require('mysql2/promise');
  mysqlPool = mysql.createPool({
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'mediscan_app',
    multipleStatements: true,
    waitForConnections: true,
    connectionLimit: 10
  });
  const rawSchema = fs.readFileSync(path.join(__dirname, '..', '..', 'db', 'schema.mysql.sql'), 'utf8');
  const schemaSql = rawSchema
    .split(/;\s*\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !/^(--|CREATE DATABASE|USE\b)/i.test(s))
    .join(';\n');
  if (schemaSql) {
    await mysqlPool.query(schemaSql);
  }

  const [rows] = await mysqlPool.query('SELECT COUNT(*) AS cnt FROM users');
  if (rows[0].cnt === 0) {
    await seedSqlDatabase('mysql');
  }
}

async function seedSqlDatabase(client) {
  const seed = getSeedData();
  const userMap = new Map();
  for (const u of seed.users) {
    const inserted = await insertSql(
      'INSERT INTO users (email, full_name, role, preferred_language, password_hash) VALUES (?, ?, ?, ?, ?)',
      [u.email, u.full_name, u.role, u.preferred_language, u.password_hash]
    );
    userMap.set(u.id, client === 'postgres' ? inserted.id : inserted.insertId);
  }

  const medMap = new Map();
  for (const m of seed.medications_catalog) {
    const inserted = await insertSql(
      `INSERT INTO medications_catalog
       (pzn, gtin, name, active_ingredient, strength, dosage_form, manufacturer, source_name, source_date, original_leaflet_url, verified_status, sections_en, sections_de, original_warnings, original_side_effects, qa_entries)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        m.pzn, m.gtin, m.name, m.active_ingredient, m.strength, m.dosage_form,
        m.manufacturer, m.source_name, m.source_date || null, m.original_leaflet_url || '',
        m.verified_status, JSON.stringify(m.sections_en), JSON.stringify(m.sections_de),
        m.original_warnings || '', m.original_side_effects || '', JSON.stringify(m.qa_entries || [])
      ]
    );
    medMap.set(m.id, client === 'postgres' ? inserted.id : inserted.insertId);
  }

  for (const s of seed.saved_medications) {
    await execSql(
      'INSERT INTO saved_medications (user_id, medication_id, personal_note, schedule_label) VALUES (?, ?, ?, ?)',
      [userMap.get(s.user_id), medMap.get(s.medication_id), s.personal_note, s.schedule_label]
    );
  }
}

async function initDatabase() {
  if (DB_CLIENT === 'postgres') {
    await initPostgres();
  } else if (DB_CLIENT === 'mysql') {
    await initMysql();
  } else {
    ensureJsonStore();
  }
  return DB_CLIENT;
}

const db = {
  client: DB_CLIENT,

  async findUserByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      return store.users.find((u) => u.email.toLowerCase() === normalized) || null;
    }
    const rows = await execSql('SELECT * FROM users WHERE LOWER(email) = ?', [normalized]);
    return rows[0] || null;
  },

  async findUserById(id) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      return store.users.find((u) => Number(u.id) === Number(id)) || null;
    }
    const rows = await execSql('SELECT id, email, full_name, role, preferred_language, created_at FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async listUsers() {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      return store.users.map(({ password_hash, ...safe }) => safe);
    }
    return execSql('SELECT id, email, full_name, role, preferred_language, created_at FROM users ORDER BY id ASC');
  },

  async createUser({ email, full_name, role = 'patient', preferred_language = 'en', password_hash }) {
    const normalized = String(email).trim().toLowerCase();
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const user = {
        id: nextId(store.users),
        email: normalized,
        full_name,
        role,
        preferred_language,
        password_hash,
        created_at: new Date().toISOString()
      };
      store.users.push(user);
      writeJsonStore(store);
      return user;
    }
    const inserted = await insertSql(
      'INSERT INTO users (email, full_name, role, preferred_language, password_hash) VALUES (?, ?, ?, ?, ?)',
      [normalized, full_name, role, preferred_language, password_hash]
    );
    return DB_CLIENT === 'postgres' ? inserted : this.findUserById(inserted.insertId);
  },

  async listMedications(search = '') {
    const q = String(search || '').trim().toLowerCase();
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      let items = store.medications_catalog;
      if (q) {
        items = items.filter((m) =>
          `${m.pzn} ${m.gtin} ${m.name} ${m.active_ingredient}`.toLowerCase().includes(q)
        );
      }
      return items.map(hydrateMedication);
    }
    if (!q) {
      const rows = await execSql('SELECT * FROM medications_catalog ORDER BY id ASC');
      return rows.map(hydrateMedication);
    }
    const like = `%${q}%`;
    const rows = await execSql(
      'SELECT * FROM medications_catalog WHERE LOWER(pzn) LIKE ? OR LOWER(gtin) LIKE ? OR LOWER(name) LIKE ? OR LOWER(active_ingredient) LIKE ? ORDER BY id ASC',
      [like, like, like, like]
    );
    return rows.map(hydrateMedication);
  },

  async findMedicationByCodeOrQuery(rawInput) {
    const { input, digitsOnly, candidatePzns, candidateGtins } = extractCodesFromScan(rawInput);
    if (!input) return [];

    const qLower = input.toLowerCase();

    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const exact = store.medications_catalog.filter((m) => {
        const allPzns = [m.pzn, ...(m.alt_pzns || [])];
        return (
          allPzns.includes(input) ||
          m.gtin === input ||
          (digitsOnly && m.gtin === digitsOnly) ||
          candidatePzns.some((p) => allPzns.includes(p)) ||
          candidateGtins.some((g) => m.gtin === g)
        );
      });
      if (exact.length > 0) return exact.map(hydrateMedication);

      return store.medications_catalog
        .filter((m) => {
          const allPzns = [m.pzn, ...(m.alt_pzns || [])].join(' ');
          return `${m.name} ${m.active_ingredient} ${allPzns} ${m.gtin}`.toLowerCase().includes(qLower);
        })
        .map(hydrateMedication);
    }

    const codeCandidates = [...new Set([input, digitsOnly, ...candidatePzns, ...candidateGtins].filter(Boolean))];
    if (codeCandidates.length > 0) {
      const placeholders = codeCandidates.map(() => '?').join(', ');
      const exactRows = await execSql(
        `SELECT * FROM medications_catalog WHERE pzn IN (${placeholders}) OR gtin IN (${placeholders})`,
        [...codeCandidates, ...codeCandidates]
      );
      if (exactRows.length > 0) return exactRows.map(hydrateMedication);
    }

    const like = `%${qLower}%`;
    const fuzzyRows = await execSql(
      'SELECT * FROM medications_catalog WHERE LOWER(name) LIKE ? OR LOWER(active_ingredient) LIKE ?',
      [like, like]
    );
    return fuzzyRows.map(hydrateMedication);
  },

  async getMedicationById(id) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      return hydrateMedication(store.medications_catalog.find((m) => Number(m.id) === Number(id)) || null);
    }
    const rows = await execSql('SELECT * FROM medications_catalog WHERE id = ?', [id]);
    return hydrateMedication(rows[0] || null);
  },

  async createMedication(payload) {
    const record = {
      pzn: String(payload.pzn).trim(),
      gtin: String(payload.gtin).trim(),
      name: String(payload.name).trim(),
      active_ingredient: String(payload.active_ingredient).trim(),
      strength: String(payload.strength).trim(),
      dosage_form: String(payload.dosage_form).trim(),
      manufacturer: payload.manufacturer || '',
      source_name: payload.source_name || 'PharmNet.Bund',
      source_date: payload.source_date || null,
      original_leaflet_url: payload.original_leaflet_url || '',
      verified_status: payload.verified_status || 'verified',
      sections_en: payload.sections_en || {},
      sections_de: payload.sections_de || {},
      original_warnings: payload.original_warnings || '',
      original_side_effects: payload.original_side_effects || '',
      qa_entries: payload.qa_entries || []
    };

    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const created = { id: nextId(store.medications_catalog), ...record, created_at: new Date().toISOString() };
      store.medications_catalog.push(created);
      writeJsonStore(store);
      return hydrateMedication(created);
    }

    const inserted = await insertSql(
      `INSERT INTO medications_catalog
       (pzn, gtin, name, active_ingredient, strength, dosage_form, manufacturer, source_name, source_date, original_leaflet_url, verified_status, sections_en, sections_de, original_warnings, original_side_effects, qa_entries)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.pzn, record.gtin, record.name, record.active_ingredient, record.strength, record.dosage_form,
        record.manufacturer, record.source_name, record.source_date, record.original_leaflet_url,
        record.verified_status, JSON.stringify(record.sections_en), JSON.stringify(record.sections_de),
        record.original_warnings, record.original_side_effects, JSON.stringify(record.qa_entries)
      ]
    );
    return DB_CLIENT === 'postgres' ? hydrateMedication(inserted) : this.getMedicationById(inserted.insertId);
  },

  async updateMedication(id, payload) {
    const existing = await this.getMedicationById(id);
    if (!existing) return null;

    const merged = {
      pzn: payload.pzn ?? existing.pzn,
      gtin: payload.gtin ?? existing.gtin,
      name: payload.name ?? existing.name,
      active_ingredient: payload.active_ingredient ?? existing.active_ingredient,
      strength: payload.strength ?? existing.strength,
      dosage_form: payload.dosage_form ?? existing.dosage_form,
      manufacturer: payload.manufacturer ?? existing.manufacturer,
      source_name: payload.source_name ?? existing.source_name,
      source_date: payload.source_date ?? existing.source_date,
      original_leaflet_url: payload.original_leaflet_url ?? existing.original_leaflet_url,
      verified_status: payload.verified_status ?? existing.verified_status,
      sections_en: payload.sections_en ?? existing.sections_en,
      sections_de: payload.sections_de ?? existing.sections_de,
      original_warnings: payload.original_warnings ?? existing.original_warnings,
      original_side_effects: payload.original_side_effects ?? existing.original_side_effects,
      qa_entries: payload.qa_entries ?? existing.qa_entries
    };

    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const idx = store.medications_catalog.findIndex((m) => Number(m.id) === Number(id));
      store.medications_catalog[idx] = { ...existing, ...merged };
      writeJsonStore(store);
      return hydrateMedication(store.medications_catalog[idx]);
    }

    await execSql(
      `UPDATE medications_catalog SET pzn=?, gtin=?, name=?, active_ingredient=?, strength=?, dosage_form=?, manufacturer=?, source_name=?, source_date=?, original_leaflet_url=?, verified_status=?, sections_en=?, sections_de=?, original_warnings=?, original_side_effects=?, qa_entries=? WHERE id=?`,
      [
        merged.pzn, merged.gtin, merged.name, merged.active_ingredient, merged.strength, merged.dosage_form,
        merged.manufacturer, merged.source_name, merged.source_date || null, merged.original_leaflet_url,
        merged.verified_status, JSON.stringify(merged.sections_en), JSON.stringify(merged.sections_de),
        merged.original_warnings, merged.original_side_effects, JSON.stringify(merged.qa_entries), id
      ]
    );
    return this.getMedicationById(id);
  },

  async deleteMedication(id) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const before = store.medications_catalog.length;
      store.medications_catalog = store.medications_catalog.filter((m) => Number(m.id) !== Number(id));
      if (store.medications_catalog.length === before) return false;
      store.saved_medications = store.saved_medications.filter((s) => Number(s.medication_id) !== Number(id));
      writeJsonStore(store);
      return true;
    }
    const existing = await this.getMedicationById(id);
    if (!existing) return false;
    await execSql('DELETE FROM medications_catalog WHERE id = ?', [id]);
    return true;
  },

  async listSavedMedications(userId) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      return store.saved_medications
        .filter((s) => Number(s.user_id) === Number(userId))
        .map((s) => {
          const med = hydrateMedication(store.medications_catalog.find((m) => Number(m.id) === Number(s.medication_id)));
          return med ? { ...s, medication: med } : null;
        })
        .filter(Boolean)
        .sort((a, b) => Number(b.id) - Number(a.id));
    }
    const rows = await execSql(
      `SELECT sm.id AS saved_id, sm.user_id, sm.medication_id, sm.personal_note, sm.schedule_label, sm.saved_at, mc.*
       FROM saved_medications sm
       JOIN medications_catalog mc ON mc.id = sm.medication_id
       WHERE sm.user_id = ?
       ORDER BY sm.id DESC`,
      [userId]
    );
    return rows.map((r) => {
      const { saved_id, user_id, medication_id, personal_note, schedule_label, saved_at, ...medFields } = r;
      return {
        id: saved_id,
        user_id,
        medication_id,
        personal_note,
        schedule_label,
        saved_at,
        medication: hydrateMedication(medFields)
      };
    });
  },

  async saveMedicationForUser(userId, { medication_id, personal_note = '', schedule_label = '' }) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const existingIdx = store.saved_medications.findIndex(
        (s) => Number(s.user_id) === Number(userId) && Number(s.medication_id) === Number(medication_id)
      );
      if (existingIdx >= 0) {
        store.saved_medications[existingIdx] = {
          ...store.saved_medications[existingIdx],
          personal_note,
          schedule_label
        };
        writeJsonStore(store);
        return store.saved_medications[existingIdx];
      }
      const created = {
        id: nextId(store.saved_medications),
        user_id: Number(userId),
        medication_id: Number(medication_id),
        personal_note,
        schedule_label,
        saved_at: new Date().toISOString()
      };
      store.saved_medications.push(created);
      writeJsonStore(store);
      return created;
    }

    const existing = await execSql(
      'SELECT id FROM saved_medications WHERE user_id = ? AND medication_id = ?',
      [userId, medication_id]
    );
    if (existing.length > 0) {
      await execSql(
        'UPDATE saved_medications SET personal_note = ?, schedule_label = ? WHERE id = ?',
        [personal_note, schedule_label, existing[0].id]
      );
      const rows = await execSql('SELECT * FROM saved_medications WHERE id = ?', [existing[0].id]);
      return rows[0];
    }

    const inserted = await insertSql(
      'INSERT INTO saved_medications (user_id, medication_id, personal_note, schedule_label) VALUES (?, ?, ?, ?)',
      [userId, medication_id, personal_note, schedule_label]
    );
    if (DB_CLIENT === 'postgres') return inserted;
    const rows = await execSql('SELECT * FROM saved_medications WHERE id = ?', [inserted.insertId]);
    return rows[0];
  },

  async updateSavedMedication(id, userId, { personal_note, schedule_label }) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const idx = store.saved_medications.findIndex(
        (s) => Number(s.id) === Number(id) && Number(s.user_id) === Number(userId)
      );
      if (idx < 0) return null;
      store.saved_medications[idx] = {
        ...store.saved_medications[idx],
        personal_note: personal_note ?? store.saved_medications[idx].personal_note,
        schedule_label: schedule_label ?? store.saved_medications[idx].schedule_label
      };
      writeJsonStore(store);
      return store.saved_medications[idx];
    }
    await execSql(
      'UPDATE saved_medications SET personal_note = COALESCE(?, personal_note), schedule_label = COALESCE(?, schedule_label) WHERE id = ? AND user_id = ?',
      [personal_note ?? null, schedule_label ?? null, id, userId]
    );
    const rows = await execSql('SELECT * FROM saved_medications WHERE id = ? AND user_id = ?', [id, userId]);
    return rows[0] || null;
  },

  async deleteSavedMedication(id, userId) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const before = store.saved_medications.length;
      store.saved_medications = store.saved_medications.filter(
        (s) => !(Number(s.id) === Number(id) && Number(s.user_id) === Number(userId))
      );
      if (store.saved_medications.length === before) return false;
      writeJsonStore(store);
      return true;
    }
    const existing = await execSql('SELECT id FROM saved_medications WHERE id = ? AND user_id = ?', [id, userId]);
    if (existing.length === 0) return false;
    await execSql('DELETE FROM saved_medications WHERE id = ? AND user_id = ?', [id, userId]);
    return true;
  },

  async listSusResponses() {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      return [...store.sus_responses].sort((a, b) => Number(b.id) - Number(a.id));
    }
    return execSql('SELECT * FROM sus_responses ORDER BY id DESC');
  },

  async createSusResponse(entry) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const record = { id: nextId(store.sus_responses), ...entry, created_at: new Date().toISOString() };
      store.sus_responses.push(record);
      writeJsonStore(store);
      return record;
    }
    const inserted = await insertSql(
      `INSERT INTO sus_responses (respondent_name, respondent_role, q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, sus_score, comments)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        entry.respondent_name, entry.respondent_role,
        entry.q1, entry.q2, entry.q3, entry.q4, entry.q5,
        entry.q6, entry.q7, entry.q8, entry.q9, entry.q10,
        entry.sus_score, entry.comments || ''
      ]
    );
    if (DB_CLIENT === 'postgres') return inserted;
    const rows = await execSql('SELECT * FROM sus_responses WHERE id = ?', [inserted.insertId]);
    return rows[0];
  },

  async getStats(userId) {
    if (DB_CLIENT === 'json') {
      const store = readJsonStore();
      const susCount = store.sus_responses.length;
      const avgSus = susCount
        ? Number((store.sus_responses.reduce((acc, r) => acc + Number(r.sus_score), 0) / susCount).toFixed(1))
        : null;
      return {
        dbClient: DB_CLIENT,
        catalogCount: store.medications_catalog.filter((m) => m.verified_status === 'verified').length,
        savedCount: store.saved_medications.filter((s) => Number(s.user_id) === Number(userId)).length,
        susCount,
        averageSusScore: avgSus
      };
    }

    const [mc] = await execSql("SELECT COUNT(*) AS cnt FROM medications_catalog WHERE verified_status = 'verified'");
    const [sm] = await execSql('SELECT COUNT(*) AS cnt FROM saved_medications WHERE user_id = ?', [userId]);
    const [s] = await execSql('SELECT COUNT(*) AS cnt, AVG(sus_score) AS avg_score FROM sus_responses');

    return {
      dbClient: DB_CLIENT,
      catalogCount: Number(mc.cnt),
      savedCount: Number(sm.cnt),
      susCount: Number(s.cnt),
      averageSusScore: s.avg_score !== null ? Number(Number(s.avg_score).toFixed(1)) : null
    };
  }
};

module.exports = { db, initDatabase };
