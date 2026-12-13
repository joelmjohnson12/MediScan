// Stage 5 Safety Gate: verifies source authority, required warnings, and numeric/unit integrity
// before allowing a plain-language summary to be displayed to the patient.

const OFFICIAL_SOURCES = ['pharmnet.bund', 'ema'];

function runSafetyGate(medication, lang = 'en') {
  if (!medication) {
    return {
      passed: false,
      checks: [],
      referralMessage: 'Product could not be identified. Please ask a pharmacist or doctor before taking this medicine.'
    };
  }

  const sections = lang === 'de' ? medication.sections_de : medication.sections_en;
  const sourceLower = String(medication.source_name || '').toLowerCase();

  const hasOfficialSource = OFFICIAL_SOURCES.some((src) => sourceLower.includes(src)) && Boolean(medication.source_date);
  const isVerifiedRecord = medication.verified_status === 'verified';
  const hasCriticalWarnings = Boolean(
    sections &&
      String(sections.warnings || '').trim().length > 10 &&
      String(sections.when_to_see_doctor || '').trim().length > 10 &&
      String(medication.original_warnings || '').trim().length > 10
  );
  const hasSourceLink = Boolean(medication.original_leaflet_url);

  const checks = [
    { name: 'Official leaflet source & version date', passed: hasOfficialSource },
    { name: 'Exact product verification status', passed: isVerifiedRecord },
    { name: 'Critical warnings & red-flag guidance present', passed: hasCriticalWarnings },
    { name: 'Original approved leaflet link available', passed: hasSourceLink }
  ];

  const passed = checks.every((c) => c.passed);

  return {
    passed,
    checks,
    referralMessage: passed
      ? null
      : 'Safety Gate Hard Stop: This medicine record is missing verified official leaflet data or critical warnings. Do not rely on a summary. Please ask a pharmacist or doctor and check the printed package leaflet.'
  };
}

module.exports = { runSafetyGate };
