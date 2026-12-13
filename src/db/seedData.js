const bcrypt = require('bcryptjs');

function getSeedData() {
  const defaultPasswordHash = bcrypt.hashSync('MediScan2026!', 10);

  return {
    users: [
      {
        id: 1,
        email: 'patient.weber@mediscan.de',
        full_name: 'Heinrich Weber',
        role: 'patient',
        preferred_language: 'en',
        password_hash: defaultPasswordHash,
        created_at: '2026-11-16T08:00:00.000Z'
      },
      {
        id: 2,
        email: 'admin@mediscan.de',
        full_name: 'Pharmacy Catalog Admin',
        role: 'admin',
        preferred_language: 'en',
        password_hash: defaultPasswordHash,
        created_at: '2026-11-16T08:10:00.000Z'
      }
    ],
    medications_catalog: [
      {
        id: 1,
        pzn: '04829103',
        gtin: '04150048291034',
        name: 'Ramipril-ratiopharm 5 mg',
        active_ingredient: 'Ramipril',
        strength: '5 mg',
        dosage_form: 'Tablets',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-08-15',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Lowers high blood pressure and reduces strain on the heart and blood vessels.',
          how_to_take: 'Swallow the tablet whole with water at the same time each day, with or without food. Follow your doctor\'s prescribed dose.',
          warnings: 'Do not take if pregnant or if you ever had swelling of the face, lips, or throat (angioedema). Tell your doctor if you have kidney problems or take potassium supplements.',
          side_effects: 'Common: dry cough, mild dizziness when standing up, headache. Rare but urgent: swelling of lips, tongue, or throat.',
          when_to_see_doctor: 'Seek immediate medical help if your face, lips, or throat swell, or if you have trouble breathing.'
        },
        sections_de: {
          purpose: 'Senkt hohen Blutdruck und entlastet Herz und Blutgefaesse.',
          how_to_take: 'Schlucken Sie die Tablette unzerkaut mit Wasser jeden Tag zur gleichen Zeit, unabhaengig von den Mahlzeiten. Halten Sie sich an die verordnete Dosis.',
          warnings: 'Nicht einnehmen in der Schwangerschaft oder nach frueheren Schwellungen von Gesicht, Lippen oder Rachen (Angiooedem). Informieren Sie Ihren Arzt bei Nierenproblemen.',
          side_effects: 'Haeufig: trockener Reizhusten, leichter Schwindel beim Aufstehen, Kopfschmerzen. Selten aber dringend: Schwellung von Lippen oder Zunge.',
          when_to_see_doctor: 'Rufen Sie sofort aerztliche Hilfe, wenn Gesicht, Lippen oder Hals anschwellen oder Atemnot auftritt.'
        },
        original_warnings: 'Contraindicated in pregnancy (2nd and 3rd trimester) and history of ACE-inhibitor-induced angioedema. Monitor renal function and serum potassium. Avoid potassium-sparing diuretics unless supervised.',
        original_side_effects: 'Common (>=1/100 to <1/10): non-productive tickling cough, hypotension, dizziness, headache. Rare: angioedema, hyperkalaemia.',
        qa_entries: [
          { keywords: ['alcohol', 'drink', 'wine', 'beer'], answer_en: 'Leaflet note: Alcohol can increase the blood-pressure-lowering effect and cause dizziness or lightheadedness.', answer_de: 'Hinweis aus der Packungsbeilage: Alkohol kann die blutdrucksenkende Wirkung verstaerken und Schwindel ausloesen.' },
          { keywords: ['food', 'meal', 'eat', 'stomach'], answer_en: 'Leaflet note: Ramipril 5 mg tablets can be taken before, during, or after a meal with water.', answer_de: 'Hinweis: Ramipril 5 mg kann vor, waehrend oder nach einer Mahlzeit mit Wasser eingenommen werden.' },
          { keywords: ['miss', 'forgot', 'missed'], answer_en: 'Leaflet note: Do not take a double dose to make up for a forgotten tablet. Take the next dose at the usual time.', answer_de: 'Hinweis: Nehmen Sie nicht die doppelte Menge ein, wenn Sie die vorherige Einnahme vergessen haben.' }
        ]
      },
      {
        id: 2,
        pzn: '01928374',
        gtin: '04150019283749',
        name: 'Metformin HEXAL 850 mg',
        active_ingredient: 'Metformin hydrochloride',
        strength: '850 mg',
        dosage_form: 'Film-coated tablets',
        manufacturer: 'Hexal AG',
        source_name: 'PharmNet.Bund',
        source_date: '2026-07-20',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Helps lower blood sugar levels in adults with Type 2 diabetes mellitus.',
          how_to_take: 'Take 850 mg tablets during or right after a meal with a glass of water to reduce stomach upset.',
          warnings: 'Do not take if you have severe kidney disease or heavy alcohol use. Inform hospital staff before X-ray or CT scans using contrast dye.',
          side_effects: 'Very common at start: nausea, mild stomach pain, loose stools (often improves after a few days).',
          when_to_see_doctor: 'Stop and contact a doctor urgently if you feel unusually weak, cold, or have fast breathing and severe stomach pain (possible lactic acidosis).'
        },
        sections_de: {
          purpose: 'Senkt den Blutzuckerspiegel bei Erwachsenen mit Typ-2-Diabetes.',
          how_to_take: 'Nehmen Sie die 850-mg-Tabletten waehrend oder direkt nach einer Mahlzeit mit Wasser ein, um den Magen zu schonen.',
          warnings: 'Nicht einnehmen bei schwerer Nierenschwaeche oder starkem Alkoholkonsum. Informieren Sie vor Roentgen- oder CT-Untersuchungen mit Kontrastmittel das Personal.',
          side_effects: 'Sehr haeufig zu Beginn: Uebelkeit, leichte Bauchschmerzen, Durchfall (bessert sich meist nach einigen Tagen).',
          when_to_see_doctor: 'Bei starker Schwaeche, Kaeltegefuehl, schneller Atmung und starken Bauchschmerzen sofort aerztliche Hilfe suchen.'
        },
        original_warnings: 'Contraindicated in severe renal failure (eGFR < 30 mL/min) and acute conditions altering renal function. Temporarily discontinue before iodinated contrast imaging.',
        original_side_effects: 'Very common (>=1/10): gastrointestinal symptoms (nausea, vomiting, diarrhoea, abdominal pain). Very rare (<1/10,000): lactic acidosis.',
        qa_entries: [
          { keywords: ['alcohol', 'drink', 'wine', 'beer'], answer_en: 'Leaflet note: Avoid excessive alcohol while taking Metformin 850 mg because it raises the risk of lactic acidosis.', answer_de: 'Hinweis: Vermeiden Sie uebermaessigen Alkoholkonsum, da dies das Risiko einer Laktatazidose erhoeht.' },
          { keywords: ['food', 'meal', 'eat'], answer_en: 'Leaflet note: Always take Metformin 850 mg with or right after a meal to protect your stomach.', answer_de: 'Hinweis: Nehmen Sie Metformin 850 mg immer zu oder direkt nach einer Mahlzeit ein.' }
        ]
      },
      {
        id: 3,
        pzn: '03382910',
        gtin: '04150033829105',
        name: 'L-Thyroxin Henning 75 ug',
        active_ingredient: 'Levothyroxine sodium',
        strength: '75 ug',
        dosage_form: 'Tablets',
        manufacturer: 'Sanofi-Aventis Deutschland GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-09-02',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Replaces missing thyroid hormone when the thyroid gland does not produce enough (hypothyroidism).',
          how_to_take: 'Take 1 tablet (75 ug) in the morning on an empty stomach, at least 30 minutes before breakfast, with plain water.',
          warnings: 'Keep at least 2 hours apart from calcium, iron supplements, or antacids, as they block absorption. Do not stop without speaking to your doctor.',
          side_effects: 'Usually well tolerated at the right dose. Signs of too high a dose: racing heart, trembling, sweating, trouble sleeping.',
          when_to_see_doctor: 'Contact your doctor if you notice a fast or irregular heartbeat, chest pain, or persistent anxiety.'
        },
        sections_de: {
          purpose: 'Ersetzt fehlendes Schilddruesenhormon bei einer Schilddruesenunterfunktion.',
          how_to_take: 'Nehmen Sie morgens nuechtern mindestens 30 Minuten vor dem Fruehstueck mit einem Glas Leitungswasser ein.',
          warnings: 'Halten Sie mindestens 2 Stunden Abstand zu Kalzium-, Eisenpraeparaten oder Magensaeurebindern. Nicht eigenmaechtig absetzen.',
          side_effects: 'Bei passender Dosis gut vertraeglich. Zeichen einer Ueberdosierung: Herzrasen, Zittern, Schwitzen, Schlafstoerungen.',
          when_to_see_doctor: 'Wenden Sie sich an Ihren Arzt bei schnellem oder unregelmaessigem Herzschlag oder Brustschmerzen.'
        },
        original_warnings: 'Take fasting 30 minutes prior to breakfast. Polyvalent cations (iron, calcium, aluminium) reduce intestinal absorption by up to 40%. Monitor TSH periodically.',
        original_side_effects: 'When dosed appropriately, adverse reactions are uncommon. Excessive dosage may cause tachycardia, palpitations, tremor, hyperhidrosis, insomnia.',
        qa_entries: [
          { keywords: ['coffee', 'breakfast', 'eat', 'food'], answer_en: 'Leaflet note: Wait at least 30 minutes after taking L-Thyroxin 75 ug before eating breakfast or drinking coffee.', answer_de: 'Hinweis: Warten Sie nach der Einnahme mindestens 30 Minuten bis zum Fruehstueck oder Kaffee.' },
          { keywords: ['calcium', 'iron', 'supplement'], answer_en: 'Leaflet note: Leave at least 2 hours between L-Thyroxin and calcium or iron supplements.', answer_de: 'Hinweis: Halten Sie mindestens 2 Stunden Abstand zu Kalzium- oder Eisenpraeparaten.' }
        ]
      },
      {
        id: 4,
        pzn: '07741290',
        gtin: '04150077412901',
        name: 'Salbutamol-ratiopharm N 100 ug',
        active_ingredient: 'Salbutamol sulfate',
        strength: '100 ug / puff',
        dosage_form: 'Pressurised inhalation',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'EMA / PharmNet.Bund',
        source_date: '2026-06-10',
        original_leaflet_url: 'https://www.ema.europa.eu/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Quick-relief inhaler that opens narrowed airways during asthma attacks or sudden shortness of breath.',
          how_to_take: 'Shake well before use. Breathe out gently, place the mouthpiece between your lips, press down once while breathing in deeply, and hold your breath for 10 seconds.',
          warnings: 'If you need this rescue inhaler more than 2 days a week, your asthma may not be well controlled. Tell your doctor.',
          side_effects: 'Common: mild trembling of the hands, slightly faster heartbeat, headache shortly after inhaling.',
          when_to_see_doctor: 'Call emergency services if your breathing does not improve after using the inhaler or gets worse quickly.'
        },
        sections_de: {
          purpose: 'Akutspray zum schnellen Oeffnen verengter Atemwege bei Asthma oder ploetzlicher Atemnot.',
          how_to_take: 'Vor Gebrauch kraeftig schuetteln. Langsam ausatmen, Mundstueck umschliessen, beim tiefen Einatmen einmal druecken und den Atem 10 Sekunden anhalten.',
          warnings: 'Wenn Sie das Notfallspray mehr als zweimal pro Woche brauchen, sprechen Sie mit Ihrem Arzt ueber Ihre Dauertherapie.',
          side_effects: 'Haeufig: leichtes Haendezittern, etwas schnellerer Puls, leichte Kopfschmerzen kurz nach der Inhalation.',
          when_to_see_doctor: 'Rufen Sie den Notruf, wenn sich die Atemnot nach der Inhalation nicht bessert oder rasch verschlechtert.'
        },
        original_warnings: 'Increasing use of short-acting beta-2 agonists indicates deterioration of asthma control. Paradoxical bronchospasm may occur rarely.',
        original_side_effects: 'Common (>=1/100 to <1/10): tremor, headache, tachycardia. Uncommon: palpitations, mouth and throat irritation.',
        qa_entries: [
          { keywords: ['often', 'many', 'limit', 'max'], answer_en: 'Leaflet note: If symptoms do not ease or you need puffs more often than prescribed, contact a doctor promptly.', answer_de: 'Hinweis: Wenn die Beschwerden nicht nachlassen oder Sie das Spray haeufiger als verordnet benoetigen, kontaktieren Sie Ihren Arzt.' }
        ]
      },
      {
        id: 6,
        pzn: '00266040',
        alt_pzns: ['00266011', '10019621'],
        gtin: '04150002660407',
        name: 'Ibu-ratiopharm 400 mg akut',
        active_ingredient: 'Ibuprofen',
        strength: '400 mg',
        dosage_form: 'Film-coated tablets',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-09-10',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Relieves mild to moderate pain (headache, toothache, period pain) and reduces fever.',
          how_to_take: 'Adults and adolescents >= 40 kg: 1/2 to 1 tablet (200-400 mg) per dose, max 3 tablets (1,200 mg) per day, with plenty of water during or after a meal. Do not use > 3 days for fever or > 4 days for pain without a doctor.',
          warnings: 'Do not take if you have stomach ulcers or bleeding, severe liver/kidney/heart failure, past NSAID asthma, or in the last 3 months of pregnancy.',
          side_effects: 'Common: heartburn, stomach pain, nausea, diarrhoea. Uncommon: headache, dizziness, skin rash.',
          when_to_see_doctor: 'Stop and seek medical care if you notice black stools, vomiting blood, severe stomach pain, or trouble breathing.'
        },
        sections_de: {
          purpose: 'Lindert leichte bis maessig starke Schmerzen (Kopf-, Zahn-, Regelschmerzen) und senkt Fieber.',
          how_to_take: 'Erwachsene und Jugendliche ab 40 kg: 1/2 bis 1 Tablette (200-400 mg) als Einzeldosis, maximal 3 Tabletten (1.200 mg) pro Tag, unzerkaut mit Wasser waehrend oder nach einer Mahlzeit. Ohne Arzt nicht laenger als 3 Tage bei Fieber bzw. 4 Tage bei Schmerzen.',
          warnings: 'Nicht einnehmen bei Magen-Darm-Geschwueren oder Blutungen, schwerer Leber-/Nieren-/Herzschaeche, frueheren NSAR-Asthmaanfaellen oder im letzten Drittel der Schwangerschaft.',
          side_effects: 'Haeufig: Sodbrennen, Bauchschmerzen, Uebelkeit, Durchfall. Gelegentlich: Kopfschmerzen, Schwindel, Hautausschlag.',
          when_to_see_doctor: 'Sofort absetzen und Arzt aufsuchen bei schwarzem Stuhl, Bluterbrechen, starken Bauchschmerzen oder Atemnot.'
        },
        original_warnings: 'Contraindicated in active/recurrent peptic ulcer or GI bleeding, severe hepatic/renal/cardiac failure, NSAID-induced bronchospasm, and third trimester of pregnancy.',
        original_side_effects: 'Common: dyspepsia, abdominal pain, nausea, diarrhoea, flatulence. Uncommon: hypersensitivity reactions, headache, dizziness, GI ulceration.',
        qa_entries: [
          { keywords: ['food', 'meal', 'stomach', 'eat'], answer_en: 'Leaflet note: Take Ibu-ratiopharm 400 mg during or after a meal with plenty of water to protect your stomach.', answer_de: 'Hinweis: Nehmen Sie die Tabletten am besten waehrend oder nach einer Mahlzeit mit reichlich Fluessigkeit ein.' },
          { keywords: ['pregnant', 'pregnancy'], answer_en: 'Leaflet note: Contraindicated in the last third of pregnancy. Ask a doctor before use in earlier months.', answer_de: 'Hinweis: Im letzten Drittel der Schwangerschaft nicht einnehmen; vorher nur nach aerztlicher Ruecksprache.' }
        ]
      },
      {
        id: 7,
        pzn: '01126111',
        gtin: '04150011261119',
        name: 'Paracetamol-ratiopharm 500 mg',
        active_ingredient: 'Paracetamol',
        strength: '500 mg',
        dosage_form: 'Tablets',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-08-22',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Relieves mild to moderate pain (headache, toothache, period pain) and lowers fever.',
          how_to_take: 'Adults and adolescents >= 43 kg: 1 to 2 tablets (500-1,000 mg) per dose, at least 6 hours apart, max 8 tablets (4,000 mg) per day. Do not use longer than 3 days without medical advice.',
          warnings: 'Never exceed the maximum daily dose (risk of severe liver damage). Chronic alcohol use lowers the liver safety limit. Check other medicines so you do not double-dose paracetamol.',
          side_effects: 'Rare: slight rise in liver enzymes, allergic skin rash or redness.',
          when_to_see_doctor: 'Contact a doctor immediately if you accidentally took too many tablets, even if you feel well.'
        },
        sections_de: {
          purpose: 'Lindert leichte bis maessig starke Schmerzen (z. B. Kopf-, Zahn-, Regelschmerzen) und senkt Fieber.',
          how_to_take: 'Erwachsene und Jugendliche ab 43 kg: 1 bis 2 Tabletten (500-1.000 mg) als Einzeldosis im Abstand von mindestens 6 Stunden, maximal 8 Tabletten (4.000 mg) pro Tag. Ohne Arzt nicht laenger als 3 Tage anwenden.',
          warnings: 'Maximale Tagesdosis keinesfalls ueberschreiten (Gefahr schwerer Leberschaeden). Chronischer Alkoholkonsum erhoeht das Risiko. Auf Doppel-Einnahme in Kombipraeparaten achten.',
          side_effects: 'Selten: leichter Anstieg der Leberwerte, allergische Hautreaktionen.',
          when_to_see_doctor: 'Bei Verdacht auf Ueberdosierung sofort einen Arzt verstaendigen, auch wenn noch keine Beschwerden bestehen.'
        },
        original_warnings: 'Exceeding the maximum daily dose (4,000 mg in adults) may cause severe hepatotoxicity. Caution in chronic alcohol consumption, hepatic impairment, or Gilbert syndrome.',
        original_side_effects: 'Rare: elevated transaminases. Very rare: thrombocytopenia, bronchospasm in analgesic-sensitive asthma, severe skin reactions.',
        qa_entries: [
          { keywords: ['alcohol', 'drink', 'liver'], answer_en: 'Leaflet note: Chronic alcohol use increases the risk of severe liver damage with paracetamol.', answer_de: 'Hinweis: Chronischer Alkoholkonsum senkt die Leberschwelle und erhoeht das Risiko von Leberschaeden.' }
        ]
      },
      {
        id: 8,
        pzn: '05520856',
        gtin: '04150055208562',
        name: 'Pantoprazol-ratiopharm SK 20 mg',
        active_ingredient: 'Pantoprazole',
        strength: '20 mg',
        dosage_form: 'Gastro-resistant tablets',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-09-05',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Reduces stomach acid to treat short-term heartburn and acid reflux in adults.',
          how_to_take: 'Take 1 tablet (20 mg) once daily, swallowed whole with water before a meal. Do not chew or crush. Do not take for more than 4 weeks without a doctor.',
          warnings: 'Not for adults under 18 (OTC SK pack). Tell your doctor if you take HIV medicines (like atazanavir) or blood thinners.',
          side_effects: 'Uncommon: headache, dizziness, diarrhoea, nausea, bloating, dry mouth, sleep disturbance.',
          when_to_see_doctor: 'See a doctor if symptoms do not improve after 2 weeks, or urgently if you have unintended weight loss, trouble swallowing, or vomiting.'
        },
        sections_de: {
          purpose: 'Verringert die Magensaeure zur kurzzeitigen Behandlung von Sodbrennen und saurem Aufstossen bei Erwachsenen.',
          how_to_take: '1 Tablette (20 mg) taeglich unzerkaut mit Wasser vor einer Mahlzeit einnehmen. Nicht zerkauen oder zerkleinern. Ohne Arzt nicht laenger als 4 Wochen.',
          warnings: 'Die rezeptfreie SK-Packung ist erst ab 18 Jahren zugelassen. Informieren Sie Ihren Arzt bei Einnahme von HIV-Mitteln (z. B. Atazanavir) oder Blutverduennern.',
          side_effects: 'Gelegentlich: Kopfschmerzen, Schwindel, Durchfall, Uebelkeit, Blaehungen, Mundtrockenheit, Schlafstoerungen.',
          when_to_see_doctor: 'Arzt aufsuchen, wenn nach 2 Wochen keine Besserung eintritt, oder sofort bei Gewichtsverlust, Schluckbeschwerden oder Erbrechen.'
        },
        original_warnings: 'Do not crush or chew gastro-resistant tablets. Avoid co-administration with atazanavir. Exclude malignancy if alarm symptoms (weight loss, dysphagia, haematemesis) occur.',
        original_side_effects: 'Uncommon: sleep disorders, headache, dizziness, diarrhoea, nausea/vomiting, abdominal distension, constipation, dry mouth, rash.',
        qa_entries: [
          { keywords: ['chew', 'crush', 'split', 'food'], answer_en: 'Leaflet note: Swallow the tablet whole with water before a meal; do not chew or crush it.', answer_de: 'Hinweis: Schlucken Sie die Tablette unzerkaut vor einer Mahlzeit; nicht kauen oder zerdruecken.' }
        ]
      },
      {
        id: 9,
        pzn: '10203603',
        gtin: '04150102036031',
        name: 'Aspirin 500 mg',
        active_ingredient: 'Acetylsalicylic acid (ASS)',
        strength: '500 mg',
        dosage_form: 'Coated tablets',
        manufacturer: 'Bayer Vital GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-08-30',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Treats mild to moderate pain (headache, toothache, muscle pain, cold symptoms) and fever in adults and adolescents >= 12 years.',
          how_to_take: 'Adults and adolescents >= 16 years: 1 to 2 tablets (500-1,000 mg) every 4-8 hours, max 6 tablets (3,000 mg) per day, swallowed whole with water (best after a meal). Max 3-4 days without a doctor.',
          warnings: 'Do not take if under 12, in the last 3 months of pregnancy, or if you have stomach ulcers, bleeding disorders, or ASS-triggered asthma. Tell your doctor before any surgery.',
          side_effects: 'Common: heartburn, nausea, stomach pain. Uncommon/rare: stomach bleeding, ringing in the ears (tinnitus), allergic reactions.',
          when_to_see_doctor: 'Seek urgent care for ringing in the ears, black stools, vomiting blood, or breathing difficulty.'
        },
        sections_de: {
          purpose: 'Behandelt leichte bis maessig starke Schmerzen (Kopf-, Zahn-, Muskelschmerzen, Erkaeltungsschmerzen) und Fieber ab 12 Jahren.',
          how_to_take: 'Erwachsene und Jugendliche ab 16 Jahren: 1 bis 2 Tabletten (500-1.000 mg) alle 4-8 Stunden, maximal 6 Tabletten (3.000 mg) pro Tag, unzerkaut mit Wasser (am besten nach dem Essen). Ohne Arzt hoechstens 3-4 Tage.',
          warnings: 'Nicht fuer Kinder unter 12 Jahren, im letzten Schwangerschaftsdrittel, bei Magen-Darm-Geschwueren, Blutungsneigung oder ASS-Asthma. Vor Operationen Arzt informieren.',
          side_effects: 'Haeufig: Sodbrennen, Uebelkeit, Bauchschmerzen. Gelegentlich/selten: Magenblutungen, Ohrenklingen (Tinnitus), Ueberempfindlichkeitsreaktionen.',
          when_to_see_doctor: 'Sofort Arzt aufsuchen bei Ohrenklingen, schwarzem Stuhl, Bluterbrechen oder Atemnot.'
        },
        original_warnings: 'Contraindicated in acute GI ulcers, haemorrhagic diathesis, third trimester of pregnancy, children < 12 years (Reye syndrome risk), and methotrexate >= 15 mg/week.',
        original_side_effects: 'Common: dyspepsia, nausea, vomiting, abdominal pain. Rare: severe GI haemorrhage, hypersensitivity, tinnitus (overdose sign).',
        qa_entries: [
          { keywords: ['surgery', 'operation', 'dentist', 'bleeding'], answer_en: 'Leaflet note: Inform your doctor or dentist before any surgery because ASS slows blood clotting.', answer_de: 'Hinweis: Informieren Sie vor Operationen (auch Zahneingriffen) Ihren Arzt wegen der blutverduennenden Wirkung.' }
        ]
      },
      {
        id: 10,
        pzn: '02158142',
        alt_pzns: ['02158136', '02158159', '02158165'],
        gtin: '04150021581428',
        name: 'Cetirizin-ratiopharm 10 mg',
        active_ingredient: 'Cetirizine dihydrochloride',
        strength: '10 mg',
        dosage_form: 'Film-coated tablets',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-09-12',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Relieves nasal and eye symptoms of seasonal or year-round allergies (hay fever) and chronic hives (urticaria) in adults and children >= 6 years.',
          how_to_take: 'Adults and adolescents > 12 years: 1 tablet (10 mg) once daily swallowed whole with a glass of water. Children 6-12 years: 1/2 tablet (5 mg) twice daily.',
          warnings: 'Do not take if you have severe kidney disease (dialysis / eGFR < 15 mL/min). Contains lactose (~64 mg per tablet).',
          side_effects: 'Common: mild drowsiness/fatigue, dry mouth, headache, dizziness, mild stomach upset.',
          when_to_see_doctor: 'Seek medical care if you develop severe skin rash, swelling, or difficulty breathing.'
        },
        sections_de: {
          purpose: 'Lindert Nasen- und Augensymptome bei Heuschnupfen (allergischer Rhinitis) sowie chronischer Nesselsucht ab 6 Jahren.',
          how_to_take: 'Erwachsene und Jugendliche ueber 12 Jahre: 1-mal taeglich 1 Tablette (10 mg) unzerkaut mit einem Glas Wasser. Kinder 6-12 Jahre: 2-mal taeglich 1/2 Tablette.',
          warnings: 'Nicht einnehmen bei schwerer Nierenschwaeche (eGFR < 15 ml/min). Enthaelt Lactose (ca. 64 mg pro Tablette).',
          side_effects: 'Haeufig: leichte Muedigkeit, Mundtrockenheit, Kopfschmerzen, Schwindel, leichte Magenbeschwerden.',
          when_to_see_doctor: 'Arzt aufsuchen bei starkem Hautausschlag, Schwellungen oder Atemnot.'
        },
        original_warnings: 'Contraindicated in severe renal impairment (creatinine clearance < 10-15 mL/min). Contains lactose monohydrate.',
        original_side_effects: 'Common: somnolence, fatigue, dry mouth, headache, dizziness, pharyngitis, nausea.',
        qa_entries: [
          { keywords: ['drowsy', 'sleepy', 'drive', 'car'], answer_en: 'Leaflet note: Cetirizine can cause mild drowsiness in some people. Check how you react before driving.', answer_de: 'Hinweis: Cetirizin kann leichte Muedigkeit ausloesen; pruefen Sie Ihre Reaktion vor dem Autofahren.' }
        ]
      },
      {
        id: 11,
        pzn: '00010808',
        alt_pzns: ['06197481', '03294723', '00520917'],
        gtin: '04150000108086',
        name: 'ACC akut 600 mg Hustenloeser',
        active_ingredient: 'Acetylcysteine',
        strength: '600 mg',
        dosage_form: 'Effervescent tablets',
        manufacturer: 'Hexal AG',
        source_name: 'PharmNet.Bund',
        source_date: '2026-08-18',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Loosens thick mucus in the airways to make coughing easier during colds and bronchitis (adults and adolescents >= 14 years).',
          how_to_take: 'Dissolve 1 effervescent tablet once daily (or 1/2 tablet twice daily) in a glass of water and drink after a meal. Drink plenty of fluids during the day. Max 4-5 days without a doctor.',
          warnings: 'Do not combine with cough suppressants (risk of dangerous mucus buildup). Caution if you have asthma. Contains sodium, lactose, and sorbitol.',
          side_effects: 'Uncommon: headache, fever, allergic skin reactions, stomach pain, nausea, heartburn.',
          when_to_see_doctor: 'See a doctor if cough lasts > 4-5 days, worsens, or if you have fever, chest pain, or shortness of breath.'
        },
        sections_de: {
          purpose: 'Loest zaehen Schleim in den Atemwegen und erleichtert das Abhusten bei Erkaeltung und Bronchitis (ab 14 Jahren).',
          how_to_take: '1-mal taeglich 1 Brausetablette (oder 2-mal 1/2) nach dem Essen in einem Glas Wasser aufloesen und trinken. Viel trinken. Ohne Arzt hoechstens 4-5 Tage.',
          warnings: 'Nicht gleichzeitig mit Hustenstillern einnehmen (Gefahr von Sekretstau). Vorsicht bei Asthma. Enthaelt Natrium, Lactose und Sorbitol.',
          side_effects: 'Gelegentlich: Kopfschmerzen, Fieber, allergische Hautreaktionen, Bauchschmerzen, Uebelkeit, Sodbrennen.',
          when_to_see_doctor: 'Arzt aufsuchen, wenn der Husten nach 4-5 Tagen nicht besser wird oder Fieber/Atemnot auftreten.'
        },
        original_warnings: 'Not for children under 14 years. Avoid concomitant antitussives due to secretion retention risk. Monitor patients with bronchial asthma.',
        original_side_effects: 'Uncommon: hypersensitivity, headache, tinnitus, tachycardia, vomiting, diarrhoea, stomatitis, abdominal pain.',
        qa_entries: [
          { keywords: ['cough', 'suppressant', 'night'], answer_en: 'Leaflet note: Do not take cough suppressants together with ACC akut 600 unless advised by a doctor, because loosened mucus must be coughed up.', answer_de: 'Hinweis: Keine Hustenstiller gleichzeitig einnehmen, da der geloeste Schleim abgehustet werden muss.' }
        ]
      },
      {
        id: 12,
        pzn: '06865959',
        alt_pzns: ['06865965', '06865971'],
        gtin: '04150068659590',
        name: 'Bisoprolol-ratiopharm 5 mg',
        active_ingredient: 'Bisoprolol fumarate',
        strength: '5 mg',
        dosage_form: 'Tablets',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-09-01',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Beta-blocker that slows heart rate and lowers blood pressure; used for hypertension, angina, and stable chronic heart failure.',
          how_to_take: 'Take in the morning with water, with or without food, exactly as prescribed by your doctor. Never stop taking it suddenly.',
          warnings: 'Do not take if you have very slow heart rate, very low blood pressure, severe asthma/COPD, or acute heart failure. Stopping abruptly can worsen heart symptoms.',
          side_effects: 'Common: tiredness, dizziness, headache, cold hands/feet, nausea, diarrhoea, constipation.',
          when_to_see_doctor: 'Contact your doctor if your pulse becomes very slow, you feel faint, or breathing becomes harder.'
        },
        sections_de: {
          purpose: 'Betablocker zur Senkung von Blutdruck und Herzfrequenz; angewendet bei Bluthochdruck, Angina pectoris und stabiler Herzschwaeche.',
          how_to_take: 'Morgens mit Wasser unabhaengig von den Mahlzeiten genau nach aerztlicher Verordnung einnehmen. Niemals abrupt absetzen.',
          warnings: 'Nicht einnehmen bei stark verlangsamtem Puls, sehr niedrigem Blutdruck, schwerem Asthma/COPD oder akuter Herzschwaeche.',
          side_effects: 'Haeufig: Muedigkeit, Schwindel, Kopfschmerzen, kalte Haende/Fuesse, Uebelkeit, Durchfall, Verstopfung.',
          when_to_see_doctor: 'Arzt kontaktieren bei stark verlangsamtem Puls, Ohnmachtsgefuehl oder Atemnot.'
        },
        original_warnings: 'Do not discontinue abruptly (taper gradually). Contraindicated in acute heart failure, cardiogenic shock, AV block II/III, symptomatic bradycardia, severe asthma/COPD.',
        original_side_effects: 'Common: bradycardia (in heart failure), dizziness, headache, coldness/numbness in extremities, GI complaints, asthenia, fatigue.',
        qa_entries: [
          { keywords: ['stop', 'quit', 'discontinue'], answer_en: 'Leaflet note: Never stop Bisoprolol abruptly; your doctor will lower the dose step by step.', answer_de: 'Hinweis: Bisoprolol niemals ploetzlich absetzen; die Dosis wird schrittweise nach Arztanweisung reduziert.' }
        ]
      },
      {
        id: 13,
        pzn: '02634097',
        alt_pzns: ['02634223'],
        gtin: '04150026340976',
        name: 'Amlodipin-ratiopharm 5 mg N',
        active_ingredient: 'Amlodipine besilate',
        strength: '5 mg',
        dosage_form: 'Tablets',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-08-25',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Relaxes blood vessels to treat high blood pressure (hypertension) and chest pain (angina pectoris).',
          how_to_take: 'Take 1 tablet (5 mg) once daily with a glass of water, with or without food, at the same time each day.',
          warnings: 'Do not take if you have very low blood pressure, cardiogenic shock, or severe narrowing of the aortic heart valve.',
          side_effects: 'Common: swollen ankles/feet, tiredness, dizziness, headache, flushing, palpitations, stomach pain.',
          when_to_see_doctor: 'Seek urgent medical help if you experience sudden chest pain, severe dizziness, or swelling of face/throat.'
        },
        sections_de: {
          purpose: 'Erweitert Blutgefaesse zur Behandlung von Bluthochdruck und Brustschmerzen (Angina pectoris).',
          how_to_take: '1-mal taeglich zur gleichen Zeit mit einem Glas Wasser einnehmen, unabhaengig von den Mahlzeiten.',
          warnings: 'Nicht einnehmen bei sehr niedrigem Blutdruck, Schock oder hochgradiger Aortenklappenstenose.',
          side_effects: 'Haeufig: Knoechelschwellungen (Oedeme), Muedigkeit, Schwindel, Kopfschmerzen, Hitzewallungen, Herzklopfen, Bauchschmerzen.',
          when_to_see_doctor: 'Sofort aerztliche Hilfe bei ploetzlichen Brustschmerzen, starkem Schwindel oder Gesichtsschwellung.'
        },
        original_warnings: 'Contraindicated in severe hypotension, shock, obstruction of the outflow tract of the left ventricle (high-grade aortic stenosis), and haemodynamically unstable heart failure after acute MI.',
        original_side_effects: 'Very common: oedema. Common: somnolence, dizziness, headache, palpitations, flushing, abdominal pain, nausea, ankle swelling, fatigue.',
        qa_entries: [
          { keywords: ['ankle', 'swelling', 'feet', 'edema'], answer_en: 'Leaflet note: Ankle swelling is a common side effect of Amlodipine; mention it to your doctor at your next visit.', answer_de: 'Hinweis: Knoechelschwellungen sind eine haeufige Nebenwirkung; sprechen Sie beim naechsten Arztbesuch darueber.' }
        ]
      },
      {
        id: 14,
        pzn: '02394428',
        alt_pzns: ['02394411', '00427715', '07356272'],
        gtin: '04150023944285',
        name: 'Amoxicillin-ratiopharm 1000 mg',
        active_ingredient: 'Amoxicillin trihydrate',
        strength: '1000 mg',
        dosage_form: 'Film-coated tablets',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-09-08',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Penicillin antibiotic that treats bacterial infections (ear, throat, sinus, chest, urinary tract, and skin infections).',
          how_to_take: 'Take exactly as prescribed and finish the full course even if you feel better. Swallow whole with water.',
          warnings: 'Do not take if you are allergic to penicillin or cephalosporin antibiotics. May reduce effectiveness of hormonal birth control pills.',
          side_effects: 'Common: diarrhoea, nausea, skin rash.',
          when_to_see_doctor: 'Stop and seek immediate medical help if you develop hives, swelling of face/throat, breathing trouble, or severe watery diarrhoea.'
        },
        sections_de: {
          purpose: 'Penicillin-Antibiotikum gegen bakterielle Infektionen (Hals-Nasen-Ohren, Atemwege, Harnwege, Haut).',
          how_to_take: 'Genau nach Verordnung einnehmen und die gesamte Behandlung zu Ende fuehren, auch wenn Sie sich besser fuehlen.',
          warnings: 'Nicht einnehmen bei Penicillin- oder Cephalosporin-Allergie. Kann die Wirkung der Antibabypille beeintraechtigen.',
          side_effects: 'Haeufig: Durchfall, Uebelkeit, Hautausschlag.',
          when_to_see_doctor: 'Sofort absetzen und Arzt/Notruf kontaktieren bei Nesselsucht, Gesichtsschwellung, Atemnot oder starkem waessrigem Durchfall.'
        },
        original_warnings: 'Contraindicated in hypersensitivity to penicillins or beta-lactam antibiotics. Serious and occasionally fatal anaphylactic reactions reported.',
        original_side_effects: 'Common: diarrhoea, nausea, skin rash. Uncommon: vomiting, urticaria, pruritus. Very rare: pseudomembranous colitis, anaphylaxis.',
        qa_entries: [
          { keywords: ['pill', 'contraceptive', 'birth control'], answer_en: 'Leaflet note: Amoxicillin may reduce the reliability of hormonal contraceptive pills; use additional barrier protection if advised.', answer_de: 'Hinweis: Die Wirkung hormoneller Verhuetungsmittel (Pille) kann beeintraechtigt werden.' }
        ]
      },
      {
        id: 15,
        pzn: '00913893',
        alt_pzns: ['00183578'],
        gtin: '04150009138936',
        name: 'Omeprazol-ratiopharm NT 20 mg',
        active_ingredient: 'Omeprazole',
        strength: '20 mg',
        dosage_form: 'Gastro-resistant capsules',
        manufacturer: 'ratiopharm GmbH',
        source_name: 'PharmNet.Bund',
        source_date: '2026-08-19',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Reduces stomach acid to treat acid reflux (GERD), stomach/duodenal ulcers, and protect the stomach during NSAID painkiller therapy.',
          how_to_take: 'Take in the morning, swallowed whole with water. Do not chew or crush the capsules (or pellets inside).',
          warnings: 'Do not take together with the HIV medicine nelfinavir. Tell your doctor about all other medicines you take.',
          side_effects: 'Common: headache, abdominal pain, constipation, diarrhoea, bloating, nausea/vomiting.',
          when_to_see_doctor: 'Contact your doctor if you have unintended weight loss, trouble swallowing, or persistent vomiting.'
        },
        sections_de: {
          purpose: 'Verringert die Magensaeure bei Refluxkrankheit (Sodbrennen), Magen-/Zwoelffingerdarmgeschwueren und als Magenschutz bei NSAR.',
          how_to_take: 'Morgens unzerkaut mit ausreichend Wasser einnehmen. Kapseln oder Pellets nicht zerkauen oder zerdruecken.',
          warnings: 'Nicht zusammen mit Nelfinavir (HIV-Medikament) einnehmen. Informieren Sie Ihren Arzt ueber weitere Medikamente.',
          side_effects: 'Haeufig: Kopfschmerzen, Bauchschmerzen, Verstopfung, Durchfall, Blaehungen, Uebelkeit/Erbrechen.',
          when_to_see_doctor: 'Arzt aufsuchen bei ungewolltem Gewichtsverlust, Schluckbeschwerden oder anhaltendem Erbrechen.'
        },
        original_warnings: 'Co-administration with nelfinavir is contraindicated. Do not chew or crush enteric-coated pellets.',
        original_side_effects: 'Common: headache, abdominal pain, constipation, diarrhoea, flatulence, nausea/vomiting, fundic gland polyps.',
        qa_entries: [
          { keywords: ['swallow', 'open', 'capsule'], answer_en: 'Leaflet note: If you have trouble swallowing, you may open the capsule and swallow the pellets with still water or applesauce without chewing them.', answer_de: 'Hinweis: Bei Schluckbeschwerden koennen Sie die Kapsel oeffnen und die Pellets unzerkaut mit Wasser oder Apfelmus schlucken.' }
        ]
      },
      {
        id: 16,
        pzn: '16568205',
        gtin: '04150165682057',
        name: 'IBUPROFEN Filmtabletten 400 mg Apondium',
        active_ingredient: 'Ibuprofen',
        strength: '400 mg',
        dosage_form: 'Film-coated tablets',
        manufacturer: 'Apondium',
        source_name: 'PharmNet.Bund',
        source_date: '2026-09-10',
        original_leaflet_url: 'https://www.pharmnet-bund.de/',
        verified_status: 'verified',
        sections_en: {
          purpose: 'Relieves mild to moderate pain (headache, toothache, period pain) and reduces fever.',
          how_to_take: 'Adults and adolescents >= 40 kg: 1/2 to 1 tablet (200-400 mg) per dose, max 3 tablets (1,200 mg) per day, swallowed whole with plenty of water during or after a meal. Do not use > 3 days for fever or > 4 days for pain without a doctor.',
          warnings: 'Do not take if you have stomach ulcers or bleeding, severe liver/kidney/heart failure, past NSAID asthma, or in the last 3 months of pregnancy.',
          side_effects: 'Common: heartburn, stomach pain, nausea, diarrhoea. Uncommon: headache, dizziness, skin rash.',
          when_to_see_doctor: 'Stop and seek medical care if you notice black stools, vomiting blood, severe stomach pain, or trouble breathing.'
        },
        sections_de: {
          purpose: 'Lindert leichte bis maessig starke Schmerzen (Kopf-, Zahn-, Regelschmerzen) und senkt Fieber.',
          how_to_take: 'Erwachsene und Jugendliche ab 40 kg: 1/2 bis 1 Tablette (200-400 mg) als Einzeldosis, maximal 3 Tabletten (1.200 mg) pro Tag, unzerkaut mit Wasser waehrend oder nach einer Mahlzeit. Ohne Arzt nicht laenger als 3 Tage bei Fieber bzw. 4 Tage bei Schmerzen.',
          warnings: 'Nicht einnehmen bei Magen-Darm-Geschwueren oder Blutungen, schwerer Leber-/Nieren-/Herzschaeche, frueheren NSAR-Asthmaanfaellen oder im letzten Drittel der Schwangerschaft.',
          side_effects: 'Haeufig: Sodbrennen, Bauchschmerzen, Uebelkeit, Durchfall. Gelegentlich: Kopfschmerzen, Schwindel, Hautausschlag.',
          when_to_see_doctor: 'Sofort absetzen und Arzt aufsuchen bei schwarzem Stuhl, Bluterbrechen, starken Bauchschmerzen oder Atemnot.'
        },
        original_warnings: 'Contraindicated in active/recurrent peptic ulcer or GI bleeding, severe hepatic/renal/cardiac failure, NSAID-induced bronchospasm, and third trimester of pregnancy.',
        original_side_effects: 'Common: dyspepsia, abdominal pain, nausea, diarrhoea, flatulence. Uncommon: hypersensitivity reactions, headache, dizziness, GI ulceration.',
        qa_entries: [
          { keywords: ['food', 'meal', 'stomach', 'eat'], answer_en: 'Leaflet note: Take Ibuprofen 400 mg during or after a meal with plenty of water to protect your stomach.', answer_de: 'Hinweis: Nehmen Sie die Tabletten am besten waehrend oder nach einer Mahlzeit mit reichlich Fluessigkeit ein.' },
          { keywords: ['pregnant', 'pregnancy'], answer_en: 'Leaflet note: Contraindicated in the last third of pregnancy. Ask a doctor before use in earlier months.', answer_de: 'Hinweis: Im letzten Drittel der Schwangerschaft nicht einnehmen; vorher nur nach aerztlicher Ruecksprache.' }
        ]
      },
      {
        id: 5,
        pzn: '99999999',
        gtin: '04999999999999',
        name: 'Unverified Sample Pack (Demo Safety Gate)',
        active_ingredient: 'Unknown / Pending Source',
        strength: '500 mg',
        dosage_form: 'Tablets',
        manufacturer: 'Unverified Source',
        source_name: 'Unverified Web Snippet',
        source_date: '',
        original_leaflet_url: '',
        verified_status: 'unverified',
        sections_en: {
          purpose: 'Draft text without official leaflet verification.',
          how_to_take: 'See package.',
          warnings: '',
          side_effects: '',
          when_to_see_doctor: ''
        },
        sections_de: {
          purpose: 'Ungepruefter Entwurf ohne offizielle Packungsbeilage.',
          how_to_take: 'Siehe Packung.',
          warnings: '',
          side_effects: '',
          when_to_see_doctor: ''
        },
        original_warnings: '',
        original_side_effects: '',
        qa_entries: []
      }
    ],
    saved_medications: [
      {
        id: 1,
        user_id: 1,
        medication_id: 1,
        personal_note: 'Take every morning with breakfast.',
        schedule_label: 'Morning (08:00)',
        saved_at: '2026-12-10T08:15:00.000Z'
      },
      {
        id: 2,
        user_id: 1,
        medication_id: 2,
        personal_note: 'With breakfast and dinner.',
        schedule_label: 'Morning & Evening',
        saved_at: '2026-12-10T08:20:00.000Z'
      }
    ],
    sus_responses: []
  };
}

module.exports = { getSeedData };
