(function () {
  const api = window.CareFlowApi;
  if (!api.getToken()) {
    window.location.href = 'login.html';
    return;
  }

  const state = {
    user: api.getUser(),
    lang: (api.getUser() && api.getUser().preferred_language) || 'en',
    activeMedId: null,
    activeSummaryData: null,
    savedItems: [],
    susQuestions: [],
    mediaStream: null,
    scanTimer: null,
    isScanning: false,
    isMirroredPreview: false
  };

  const savedNoteModal = new bootstrap.Modal(document.getElementById('savedNoteModal'));
  const adminMedModal = new bootstrap.Modal(document.getElementById('adminMedModal'));
  const appToast = new bootstrap.Toast(document.getElementById('appToast'));

  function toast(message, isError = false) {
    const el = document.getElementById('appToast');
    el.className = `toast align-items-center border-0 ${isError ? 'text-bg-danger' : 'text-bg-dark'}`;
    document.getElementById('appToastBody').textContent = message;
    appToast.show();
  }

  function escapeHtml(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return 'N/A';
    return String(iso).slice(0, 10);
  }

  function normalizeScannedCode(raw) {
    const trimmed = String(raw || '').trim();
    return /^-\d{7,8}$/.test(trimmed) ? trimmed.slice(1) : trimmed;
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakText(text) {
    if (!('speechSynthesis' in window)) {
      toast('Read-aloud is not supported in this browser.', true);
      return;
    }
    stopSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = state.lang === 'de' ? 'de-DE' : 'en-US';
    utter.rate = 0.92;
    window.speechSynthesis.speak(utter);
  }

  function switchView(viewName) {
    document.querySelectorAll('.app-view').forEach((v) => v.classList.add('d-none'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.remove('d-none');

    document.querySelectorAll('.app-sidebar .nav-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.view === viewName);
    });
    document.getElementById('appSidebar').classList.remove('show');

    if (viewName === 'saved') loadSavedList();
    if (viewName === 'sus') loadSusView();
    if (viewName === 'admin') loadAdminCatalog();
  }

  async function refreshStats() {
    try {
      const stats = await api.request('/api/stats');
      document.getElementById('dbBadge').textContent = `DB: ${stats.dbClient.toUpperCase()}`;
      document.getElementById('savedCountPill').textContent = stats.savedCount;
    } catch {
      // Non-blocking badge update
    }
  }

  async function performLookup(code) {
    const trimmed = String(code || '').trim();
    if (!trimmed) return;
    document.getElementById('lookupInput').value = trimmed;
    document.getElementById('summaryArea').classList.add('d-none');

    try {
      const res = await api.request(`/api/medications/lookup?code=${encodeURIComponent(trimmed)}`);
      const confArea = document.getElementById('confirmationArea');
      const confBody = document.getElementById('confirmationMatches');
      confArea.classList.remove('d-none');

      if (!res.matches || res.matches.length === 0) {
        confBody.innerHTML = `
          <div class="alert alert-warning mb-0">
            <strong>No exact match found for "${escapeHtml(trimmed)}".</strong>
            Please check the PZN/barcode on your package or ask your pharmacist.
          </div>
        `;
        return;
      }

      confBody.innerHTML = res.matches.map((m) => `
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 border rounded mb-2 bg-light">
          <div>
            <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
              <span class="badge text-bg-dark font-monospace">PZN ${escapeHtml(m.pzn)}</span>
              <span class="badge text-bg-secondary font-monospace">GTIN ${escapeHtml(m.gtin)}</span>
              <span class="badge text-bg-${m.verified_status === 'verified' ? 'success' : 'danger'}">${escapeHtml(m.verified_status)}</span>
            </div>
            <div class="h5 fw-bold mb-0">${escapeHtml(m.name)}</div>
            <div class="small text-muted">${escapeHtml(m.active_ingredient)} | ${escapeHtml(m.strength)} | ${escapeHtml(m.dosage_form)} | ${escapeHtml(m.manufacturer)}</div>
          </div>
          <button type="button" class="btn btn-primary fw-semibold confirm-med-btn" data-id="${m.id}">
            <i class="bi bi-check-lg me-1" aria-hidden="true"></i>Yes, This Is My Medicine
          </button>
        </div>
      `).join('');
    } catch (err) {
      toast(err.message, true);
    }
  }

  async function loadMedicationSummary(medId) {
    state.activeMedId = Number(medId);
    const summaryArea = document.getElementById('summaryArea');
    summaryArea.classList.remove('d-none');
    summaryArea.innerHTML = '<div class="card med-card p-4 text-center text-muted">Checking Safety Gate and retrieving approved leaflet...</div>';

    try {
      const data = await api.request(`/api/medications/${medId}/summary?lang=${state.lang}`);
      state.activeSummaryData = data;

      if (!data.safety.passed) {
        summaryArea.innerHTML = `
          <div class="card border-danger shadow-sm">
            <div class="card-header bg-danger text-white fw-bold">
              <i class="bi bi-shield-exclamation me-2" aria-hidden="true"></i>Safety Gate Hard Stop: Pharmacist or Doctor Referral
            </div>
            <div class="card-body">
              <p class="fw-semibold text-danger mb-3">${escapeHtml(data.safety.referralMessage)}</p>
              <ul class="list-group mb-3">
                ${data.safety.checks.map((c) => `
                  <li class="list-group-item d-flex justify-content-between align-items-center">
                    <span>${escapeHtml(c.name)}</span>
                    <span class="badge text-bg-${c.passed ? 'success' : 'danger'}">${c.passed ? 'PASS' : 'FAIL'}</span>
                  </li>
                `).join('')}
              </ul>
              <div class="small text-muted">Product checked: ${escapeHtml(data.medication.name)} (PZN ${escapeHtml(data.medication.pzn)})</div>
            </div>
          </div>
        `;
        return;
      }

      const med = data.medication;
      const s = data.summary;
      const orig = data.original;
      const labels = state.lang === 'de'
        ? {
            purpose: '1. Wofuer es ist',
            how: '2. Wie Sie es einnehmen',
            warn: '3. Wichtige Warnhinweise',
            side: '4. Moegliche Nebenwirkungen',
            doc: '5. Wann zum Arzt oder Apotheker',
            origLabel: 'Originalwortlaut (Fach-/Packungsbeilage):'
          }
        : {
            purpose: '1. What it is for',
            how: '2. How to take it',
            warn: '3. Important warnings',
            side: '4. Possible side effects',
            doc: '5. When to see a doctor or pharmacist',
            origLabel: 'Original official wording:'
          };

      summaryArea.innerHTML = `
        <div class="card med-card shadow-sm mb-4">
          <div class="card-body">
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
              <div>
                <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span class="badge text-bg-success"><i class="bi bi-shield-check me-1" aria-hidden="true"></i>Safety Gate Passed</span>
                  <span class="badge text-bg-light border">Source: ${escapeHtml(med.source_name)} (${escapeHtml(med.source_date)})</span>
                  <span class="badge text-bg-dark font-monospace">PZN ${escapeHtml(med.pzn)}</span>
                </div>
                <h2 class="h4 fw-bold mb-1">${escapeHtml(med.name)}</h2>
                <div class="text-muted small">${escapeHtml(med.active_ingredient)} | ${escapeHtml(med.strength)} | ${escapeHtml(med.dosage_form)}</div>
              </div>
              <div class="d-flex flex-wrap gap-2">
                <button type="button" class="btn btn-primary btn-sm" id="readAllBtn">
                  <i class="bi bi-volume-up-fill me-1" aria-hidden="true"></i>Read Aloud
                </button>
                <button type="button" class="btn btn-outline-secondary btn-sm" id="stopReadBtn">
                  <i class="bi bi-stop-fill me-1" aria-hidden="true"></i>Stop Audio
                </button>
                <button type="button" class="btn btn-outline-primary btn-sm" id="saveMedBtn">
                  <i class="bi bi-bookmark-plus me-1" aria-hidden="true"></i>Save to My List
                </button>
                <a href="${escapeHtml(med.original_leaflet_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-sm">
                  <i class="bi bi-box-arrow-up-right me-1" aria-hidden="true"></i>Original Leaflet
                </a>
              </div>
            </div>
          </div>
        </div>

        <div class="d-flex flex-column gap-3 mb-4">
          <div class="summary-section-card p-3">
            <h3 class="h6 fw-bold mb-1">${labels.purpose}</h3>
            <p class="mb-0">${escapeHtml(s.purpose)}</p>
          </div>
          <div class="summary-section-card p-3">
            <h3 class="h6 fw-bold mb-1">${labels.how}</h3>
            <p class="mb-0">${escapeHtml(s.how_to_take)}</p>
          </div>
          <div class="summary-section-card warning-card p-3">
            <h3 class="h6 fw-bold text-danger mb-2">${labels.warn}</h3>
            <div class="row g-3">
              <div class="col-md-6"><div class="small fw-semibold text-muted mb-1">Plain Language</div><p class="mb-0">${escapeHtml(s.warnings)}</p></div>
              <div class="col-md-6"><div class="small fw-semibold text-muted mb-1">${labels.origLabel}</div><p class="small text-muted mb-0">${escapeHtml(orig.warnings)}</p></div>
            </div>
          </div>
          <div class="summary-section-card warning-card p-3">
            <h3 class="h6 fw-bold text-danger mb-2">${labels.side}</h3>
            <div class="row g-3">
              <div class="col-md-6"><div class="small fw-semibold text-muted mb-1">Plain Language</div><p class="mb-0">${escapeHtml(s.side_effects)}</p></div>
              <div class="col-md-6"><div class="small fw-semibold text-muted mb-1">${labels.origLabel}</div><p class="small text-muted mb-0">${escapeHtml(orig.side_effects)}</p></div>
            </div>
          </div>
          <div class="summary-section-card p-3">
            <h3 class="h6 fw-bold mb-1">${labels.doc}</h3>
            <p class="mb-0">${escapeHtml(s.when_to_see_doctor)}</p>
          </div>
        </div>

        <div class="card med-card shadow-sm">
          <div class="card-body">
            <h3 class="h6 fw-bold mb-2"><i class="bi bi-chat-left-text me-1 text-primary-ms" aria-hidden="true"></i>Ask About This Medicine (Leaflet-Only)</h3>
            <form id="askLeafletForm" class="d-flex gap-2 mb-2">
              <label class="visually-hidden" for="askLeafletInput">Question about this medicine</label>
              <input type="text" class="form-control" id="askLeafletInput" placeholder="e.g., Can I take this with alcohol or food, or what if I miss a dose?" required />
              <button type="submit" class="btn btn-primary fw-semibold">Ask</button>
            </form>
            <div id="askLeafletAnswer" class="small text-muted">Answers are retrieved strictly from this medicine's approved leaflet sections.</div>
          </div>
        </div>
      `;

      document.getElementById('readAllBtn').addEventListener('click', () => {
        const script = `${med.name}. ${labels.purpose}: ${s.purpose}. ${labels.how}: ${s.how_to_take}. ${labels.warn}: ${s.warnings}. ${labels.side}: ${s.side_effects}. ${labels.doc}: ${s.when_to_see_doctor}`;
        speakText(script);
      });
      document.getElementById('stopReadBtn').addEventListener('click', stopSpeech);

      document.getElementById('saveMedBtn').addEventListener('click', async () => {
        try {
          await api.request('/api/saved', {
            method: 'POST',
            body: JSON.stringify({ medication_id: med.id, schedule_label: 'Daily', personal_note: '' })
          });
          toast(`${med.name} saved to your medication list.`);
          refreshStats();
        } catch (err) {
          toast(err.message, true);
        }
      });

      document.getElementById('askLeafletForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const q = document.getElementById('askLeafletInput').value.trim();
        const ansBox = document.getElementById('askLeafletAnswer');
        ansBox.textContent = 'Checking approved leaflet...';
        try {
          const res = await api.request(`/api/medications/${med.id}/ask`, {
            method: 'POST',
            body: JSON.stringify({ question: q, lang: state.lang })
          });
          ansBox.innerHTML = `<div class="alert alert-${res.answered ? 'info' : 'light border'} py-2 mb-0">${escapeHtml(res.answer)}</div>`;
        } catch (err) {
          ansBox.textContent = err.message;
        }
      });
    } catch (err) {
      summaryArea.innerHTML = `<div class="alert alert-danger">${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadSavedList() {
    const container = document.getElementById('savedListContainer');
    container.innerHTML = '<div class="col-12 text-center text-muted py-4">Loading your saved medications...</div>';
    try {
      const res = await api.request('/api/saved');
      state.savedItems = res.items || [];
      document.getElementById('savedCountPill').textContent = state.savedItems.length;

      if (state.savedItems.length === 0) {
        container.innerHTML = '<div class="col-12"><div class="card med-card p-5 text-center text-muted">No medicines saved yet. Scan or look up a medicine to add it here.</div></div>';
        return;
      }

      container.innerHTML = state.savedItems.map((item) => `
        <div class="col-md-6">
          <div class="card med-card h-100 shadow-sm">
            <div class="card-body d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <span class="badge text-bg-dark font-monospace">PZN ${escapeHtml(item.medication.pzn)}</span>
                  <h2 class="h5 fw-bold mt-2 mb-0">${escapeHtml(item.medication.name)}</h2>
                  <div class="small text-muted">${escapeHtml(item.medication.active_ingredient)} | ${escapeHtml(item.medication.strength)}</div>
                </div>
                <span class="badge text-bg-light border">${escapeHtml(item.schedule_label || 'As prescribed')}</span>
              </div>
              <p class="small mb-3"><strong>Personal Note:</strong> ${escapeHtml(item.personal_note || 'None added')}</p>
              <div class="mt-auto d-flex flex-wrap gap-2 no-print">
                <button type="button" class="btn btn-sm btn-primary view-saved-summary-btn" data-med-id="${item.medication.id}">
                  <i class="bi bi-file-text me-1" aria-hidden="true"></i>Open Guide
                </button>
                <button type="button" class="btn btn-sm btn-outline-secondary edit-saved-btn" data-id="${item.id}">
                  <i class="bi bi-pencil me-1" aria-hidden="true"></i>Edit Note
                </button>
                <button type="button" class="btn btn-sm btn-outline-danger delete-saved-btn" data-id="${item.id}">
                  <i class="bi bi-trash me-1" aria-hidden="true"></i>Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      `).join('');
    } catch (err) {
      container.innerHTML = `<div class="col-12"><div class="alert alert-danger">${escapeHtml(err.message)}</div></div>`;
    }
  }

  async function loadSusView() {
    try {
      if (state.susQuestions.length === 0) {
        const qRes = await api.request('/api/sus/questions');
        state.susQuestions = qRes.questions || [];
        document.getElementById('susQuestionsContainer').innerHTML = state.susQuestions.map((q, idx) => `
          <div class="sus-question-row">
            <div class="small fw-semibold mb-2">${idx + 1}. ${escapeHtml(q.text)}</div>
            <div class="d-flex justify-content-between align-items-center gap-2">
              <span class="small text-muted">Disagree</span>
              <div class="btn-group btn-group-sm" role="group">
                ${[1, 2, 3, 4, 5].map((n) => `
                  <input type="radio" class="btn-check" name="${q.id}" id="${q.id}_${n}" value="${n}" ${n === 4 ? 'checked' : ''} required />
                  <label class="btn btn-outline-primary" for="${q.id}_${n}">${n}</label>
                `).join('')}
              </div>
              <span class="small text-muted">Agree</span>
            </div>
          </div>
        `).join('');
      }

      const data = await api.request('/api/sus');
      const avg = data.averageScore;
      document.getElementById('susAvgScore').textContent = avg !== null ? avg : '--';
      document.getElementById('susCountBadge').textContent = data.count;
      const bar = document.getElementById('susProgressBar');
      if (avg !== null) {
        const interp = data.interpretation;
        document.getElementById('susSummaryLabel').textContent =
          `Grade ${interp.grade} | ${interp.adjective} (${interp.deltaFromBenchmark >= 0 ? '+' : ''}${interp.deltaFromBenchmark} vs 68)`;
        bar.style.width = `${Math.min(100, Math.max(0, avg))}%`;
        bar.className = `progress-bar ${avg >= 68 ? 'bg-success' : 'bg-warning'}`;
      } else {
        document.getElementById('susSummaryLabel').textContent = 'Submit a response to calculate the SUS score vs. 68 benchmark';
        bar.style.width = '0%';
      }

      document.getElementById('susHistoryTbody').innerHTML = (data.responses || []).map((r) => `
        <tr>
          <td class="small fw-semibold">${escapeHtml(r.respondent_name)}</td>
          <td class="small">${escapeHtml(r.respondent_role)}</td>
          <td><span class="badge text-bg-${r.sus_score >= 68 ? 'success' : 'warning'}">${r.sus_score}</span></td>
          <td class="small">${formatDate(r.created_at)}</td>
        </tr>
      `).join('') || '<tr><td colspan="4" class="text-center text-muted py-3">No SUS responses recorded yet.</td></tr>';
    } catch (err) {
      toast(err.message, true);
    }
  }

  async function loadAdminCatalog() {
    const tbody = document.getElementById('adminCatalogTbody');
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">Loading catalog...</td></tr>';
    try {
      const res = await api.request('/api/medications');
      tbody.innerHTML = (res.medications || []).map((m) => `
        <tr>
          <td class="font-monospace small">${escapeHtml(m.pzn)}</td>
          <td class="font-monospace small">${escapeHtml(m.gtin)}</td>
          <td>
            <div class="fw-semibold">${escapeHtml(m.name)}</div>
            <div class="small text-muted">${escapeHtml(m.active_ingredient)} | ${escapeHtml(m.strength)}</div>
          </td>
          <td class="small">${escapeHtml(m.source_name)} (${escapeHtml(m.source_date || 'N/A')})</td>
          <td><span class="badge text-bg-${m.verified_status === 'verified' ? 'success' : 'danger'}">${escapeHtml(m.verified_status)}</span></td>
          <td class="text-end">
            <button type="button" class="btn btn-sm btn-outline-danger admin-del-med-btn" data-id="${m.id}" title="Delete"><i class="bi bi-trash" aria-hidden="true"></i></button>
          </td>
        </tr>
      `).join('');
    } catch (err) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-3">${escapeHtml(err.message)}</td></tr>`;
    }
  }

  const ZXING_FORMATS = ['PZN', 'Code39', 'EAN13', 'EAN8', 'Code128', 'UPCA', 'UPCE', 'QRCode', 'DataMatrix', 'Aztec', 'PDF417'];
  let zxingReady = false;

  if (typeof window.ZXingWASM !== 'undefined') {
    window.ZXingWASM.prepareZXingModule({
      overrides: {
        locateFile: (file, prefix) => (file.endsWith('.wasm') ? `/vendor/zxing-wasm/reader/${file}` : prefix + file)
      },
      fireImmediately: true
    }).then(() => {
      zxingReady = true;
    }).catch(() => {
      zxingReady = false;
    });
  }

  // Camera & Image 1D/2D scanning powered by ZXing-C++ WebAssembly (zxing-wasm) with native BarcodeDetector fallback.
  // Tests normal and horizontally-flipped frames plus a center reticle crop for small blister-pack codes.
  async function decodeCanvasDualPass(canvas, ctx, sourceEl, width, height) {
    const regions = [
      { sx: 0, sy: 0, sw: width, sh: height, dw: width, dh: height },
      {
        sx: Math.floor(width * 0.14),
        sy: Math.floor(height * 0.2),
        sw: Math.floor(width * 0.72),
        sh: Math.floor(height * 0.6),
        dw: Math.floor(width * 0.72),
        dh: Math.floor(height * 0.6)
      }
    ];

    for (const region of regions) {
      if (region.dw < 40 || region.dh < 40) continue;
      canvas.width = region.dw;
      canvas.height = region.dh;

      for (const flip of [false, true]) {
        ctx.save();
        ctx.clearRect(0, 0, region.dw, region.dh);
        if (flip) {
          ctx.translate(region.dw, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(sourceEl, region.sx, region.sy, region.sw, region.sh, 0, 0, region.dw, region.dh);
        ctx.restore();

        if (typeof window.ZXingWASM !== 'undefined') {
          try {
            const imgData = ctx.getImageData(0, 0, region.dw, region.dh);
            const results = await window.ZXingWASM.readBarcodes(imgData, {
              formats: ZXING_FORMATS,
              tryHarder: true,
              tryRotate: true,
              tryInvert: true,
              tryDownscale: true,
              maxNumberOfSymbols: 1
            });
            if (results && results.length > 0 && results[0].text) {
              zxingReady = true;
              return { text: results[0].text, format: results[0].format || 'Barcode' };
            }
          } catch {
            // Fall through to BarcodeDetector if WASM is still initializing
          }
        }

        if ('BarcodeDetector' in window) {
          try {
            const detector = new window.BarcodeDetector({
              formats: ['qr_code', 'data_matrix', 'code_39', 'ean_13', 'ean_8', 'code_128', 'upc_a', 'upc_e']
            });
            const codes = await detector.detect(canvas);
            if (codes && codes.length > 0 && codes[0].rawValue) {
              return { text: codes[0].rawValue, format: codes[0].format || 'Barcode' };
            }
          } catch {
            // Continue to next pass
          }
        }
      }
    }
    return null;
  }

  async function startCameraScan() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('Camera API not available. Use Scan Photo or type the PZN.', true);
      return;
    }

    const video = document.getElementById('scannerVideo');
    const canvas = document.getElementById('scannerCanvas');
    const placeholder = document.getElementById('scannerPlaceholder');
    const statusEl = document.getElementById('scannerStatus');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    try {
      state.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      video.srcObject = state.mediaStream;
      await video.play();

      placeholder.classList.add('d-none');
      video.classList.remove('d-none');
      document.getElementById('scannerGuideOverlay').classList.remove('d-none');
      document.getElementById('startCameraBtn').classList.add('d-none');
      document.getElementById('stopCameraBtn').classList.remove('d-none');
      document.getElementById('flipCameraBtn').classList.remove('d-none');
      statusEl.textContent = 'Scanning... Align barcode/QR inside the green box (15-20 cm away).';
      state.isScanning = true;

      let busy = false;
      state.scanTimer = window.setInterval(async () => {
        if (!state.isScanning || busy || video.readyState < 2) return;
        busy = true;
        try {
          const w = video.videoWidth || 640;
          const h = video.videoHeight || 480;
          const hit = await decodeCanvasDualPass(canvas, ctx, video, w, h);
          if (hit && hit.text) {
            const decoded = normalizeScannedCode(hit.text);
            stopCameraScan();
            statusEl.textContent = `Scanned (${hit.format}): ${decoded}`;
            toast(`Scanned ${hit.format}: ${decoded}`);
            performLookup(decoded);
          }
        } finally {
          busy = false;
        }
      }, 450);
    } catch (err) {
      toast(`Camera unavailable: ${err.message || err}. Use Scan Photo or type the PZN.`, true);
      stopCameraScan();
    }
  }

  function stopCameraScan() {
    state.isScanning = false;
    if (state.scanTimer) {
      window.clearInterval(state.scanTimer);
      state.scanTimer = null;
    }
    if (state.mediaStream) {
      state.mediaStream.getTracks().forEach((t) => t.stop());
      state.mediaStream = null;
    }
    const video = document.getElementById('scannerVideo');
    if (video) {
      video.srcObject = null;
      video.classList.add('d-none');
    }
    const guide = document.getElementById('scannerGuideOverlay');
    if (guide) guide.classList.add('d-none');
    const placeholder = document.getElementById('scannerPlaceholder');
    if (placeholder) placeholder.classList.remove('d-none');
    document.getElementById('startCameraBtn').classList.remove('d-none');
    document.getElementById('stopCameraBtn').classList.add('d-none');
    document.getElementById('flipCameraBtn').classList.add('d-none');
    document.getElementById('scannerStatus').textContent = 'Ready to scan.';
  }

  // Event Bindings
  document.getElementById('navUserName').textContent = state.user ? state.user.full_name : 'Patient';
  document.getElementById('navUserRole').textContent = state.user ? state.user.role : 'patient';
  if (state.user && state.user.role === 'admin') {
    document.getElementById('adminNavSection').classList.remove('d-none');
  }

  document.getElementById('sidebarToggleBtn').addEventListener('click', () => {
    document.getElementById('appSidebar').classList.toggle('show');
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    stopSpeech();
    stopCameraScan();
    api.clearSession();
    window.location.href = 'login.html';
  });

  document.querySelectorAll('.app-sidebar .nav-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      switchView(link.dataset.view);
    });
  });

  document.querySelectorAll('.text-size-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.text-size-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.documentElement.classList.remove('text-size-lg', 'text-size-xl');
      if (btn.dataset.size === 'lg') document.documentElement.classList.add('text-size-lg');
      if (btn.dataset.size === 'xl') document.documentElement.classList.add('text-size-xl');
    });
  });

  document.getElementById('contrastToggleBtn').addEventListener('click', () => {
    document.body.classList.toggle('high-contrast');
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lang-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.lang = btn.dataset.lang;
      if (state.activeMedId && !document.getElementById('summaryArea').classList.contains('d-none')) {
        loadMedicationSummary(state.activeMedId);
      }
    });
  });

  document.getElementById('startCameraBtn').addEventListener('click', startCameraScan);
  document.getElementById('stopCameraBtn').addEventListener('click', stopCameraScan);
  document.getElementById('flipCameraBtn').addEventListener('click', () => {
    state.isMirroredPreview = !state.isMirroredPreview;
    document.getElementById('scannerVideo').style.transform = state.isMirroredPreview ? 'scaleX(-1)' : 'none';
  });

  document.getElementById('qrImageInput').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const statusEl = document.getElementById('scannerStatus');
    statusEl.textContent = 'Decoding image...';
    const img = new Image();
    img.onload = async () => {
      try {
        const canvas = document.getElementById('scannerCanvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const hit = await decodeCanvasDualPass(canvas, ctx, img, img.naturalWidth, img.naturalHeight);
        if (hit && hit.text) {
          const decoded = normalizeScannedCode(hit.text);
          statusEl.textContent = `Decoded (${hit.format}): ${decoded}`;
          toast(`Decoded ${hit.format}: ${decoded}`);
          performLookup(decoded);
        } else {
          statusEl.textContent = 'No barcode or QR code detected in photo.';
          toast('Could not detect a barcode or QR code in that image. Try typing the PZN.', true);
        }
      } finally {
        URL.revokeObjectURL(img.src);
      }
    };
    img.src = URL.createObjectURL(file);
  });

  document.getElementById('lookupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    performLookup(document.getElementById('lookupInput').value);
  });

  document.querySelectorAll('.sample-code-btn').forEach((btn) => {
    btn.addEventListener('click', () => performLookup(btn.dataset.code));
  });

  document.getElementById('printSavedBtn').addEventListener('click', () => window.print());
  document.getElementById('addMoreMedBtn').addEventListener('click', () => switchView('scan'));
  document.getElementById('adminAddMedBtn').addEventListener('click', () => adminMedModal.show());

  document.body.addEventListener('click', async (e) => {
    const confirmBtn = e.target.closest('.confirm-med-btn');
    if (confirmBtn) return loadMedicationSummary(confirmBtn.dataset.id);

    const viewSavedBtn = e.target.closest('.view-saved-summary-btn');
    if (viewSavedBtn) {
      switchView('scan');
      return loadMedicationSummary(viewSavedBtn.dataset.medId);
    }

    const editSavedBtn = e.target.closest('.edit-saved-btn');
    if (editSavedBtn) {
      const item = state.savedItems.find((s) => Number(s.id) === Number(editSavedBtn.dataset.id));
      if (item) {
        document.getElementById('snSavedId').value = item.id;
        document.getElementById('snSchedule').value = item.schedule_label || '';
        document.getElementById('snNote').value = item.personal_note || '';
        savedNoteModal.show();
      }
      return;
    }

    const delSavedBtn = e.target.closest('.delete-saved-btn');
    if (delSavedBtn) {
      if (!window.confirm('Remove this medicine from your list?')) return;
      try {
        await api.request(`/api/saved/${delSavedBtn.dataset.id}`, { method: 'DELETE' });
        toast('Removed from your medication list.');
        loadSavedList();
        refreshStats();
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }

    const adminDelBtn = e.target.closest('.admin-del-med-btn');
    if (adminDelBtn) {
      if (!window.confirm('Delete this medicine from the catalog?')) return;
      try {
        await api.request(`/api/medications/${adminDelBtn.dataset.id}`, { method: 'DELETE' });
        toast('Medication removed from catalog.');
        loadAdminCatalog();
      } catch (err) {
        toast(err.message, true);
      }
    }
  });

  document.getElementById('savedNoteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('snSavedId').value;
    try {
      await api.request(`/api/saved/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          schedule_label: document.getElementById('snSchedule').value.trim(),
          personal_note: document.getElementById('snNote').value.trim()
        })
      });
      savedNoteModal.hide();
      toast('Personal reminder updated.');
      loadSavedList();
    } catch (err) {
      toast(err.message, true);
    }
  });

  document.getElementById('adminMedForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const sections = {
      purpose: document.getElementById('amPurpose').value.trim(),
      how_to_take: document.getElementById('amHow').value.trim(),
      warnings: document.getElementById('amWarn').value.trim(),
      side_effects: document.getElementById('amSide').value.trim(),
      when_to_see_doctor: document.getElementById('amDoctor').value.trim()
    };
    try {
      await api.request('/api/medications', {
        method: 'POST',
        body: JSON.stringify({
          pzn: document.getElementById('amPzn').value.trim(),
          gtin: document.getElementById('amGtin').value.trim(),
          strength: document.getElementById('amStrength').value.trim(),
          name: document.getElementById('amName').value.trim(),
          active_ingredient: document.getElementById('amIngredient').value.trim(),
          dosage_form: document.getElementById('amForm').value.trim(),
          source_name: document.getElementById('amSource').value.trim(),
          source_date: document.getElementById('amDate').value,
          original_leaflet_url: 'https://www.pharmnet-bund.de/',
          verified_status: 'verified',
          sections_en: sections,
          sections_de: sections,
          original_warnings: sections.warnings,
          original_side_effects: sections.side_effects
        })
      });
      adminMedModal.hide();
      document.getElementById('adminMedForm').reset();
      toast('Medication added to catalog.');
      loadAdminCatalog();
    } catch (err) {
      toast(err.message, true);
    }
  });

  document.getElementById('susForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = {
      respondent_name: document.getElementById('susName').value.trim(),
      respondent_role: document.getElementById('susRole').value,
      comments: document.getElementById('susComments').value.trim()
    };
    for (let i = 1; i <= 10; i += 1) {
      payload[`q${i}`] = Number(formData.get(`q${i}`));
    }
    try {
      const res = await api.request('/api/sus', { method: 'POST', body: JSON.stringify(payload) });
      toast(`SUS saved! Score: ${res.response.sus_score} (${res.interpretation.adjective})`);
      document.getElementById('susName').value = '';
      document.getElementById('susComments').value = '';
      loadSusView();
    } catch (err) {
      toast(err.message, true);
    }
  });

  refreshStats();
})();
