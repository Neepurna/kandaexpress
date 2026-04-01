export const DURBAR_CASE = {
  id: 'durbar-hatya-kanda',
  ref: 'REF · 2001-NP-08 · CLASSIFIED',
  title: 'Durbar Hatya Kanda',
  subtitle: 'Royal Massacre · Jun 2001',
  location: 'Narayanhiti Palace · Kathmandu',
  date: '01 June 2001',
  status: 'open',
}

export const EVIDENCE = [
  { id: 'ballistics',  type: 'Forensics · Ballistics',      title: 'Ballistic forensics report',           status: 'key',        desc: 'Entry angles inconsistent with single shooter. Multiple weapon types. Army-issue .38 and 5.56mm casings recovered.' },
  { id: 'autopsy',    type: 'Medical · Autopsy',            title: 'Royal autopsy — Crown Prince',         status: 'key',        desc: 'Three gunshot wounds. High blood alcohol + sedative compounds. Disputed self-infliction finding.' },
  { id: 'witness1',   type: 'Testimony · Witness',          title: 'Witness statement — Guard #1',         status: 'key',        desc: 'Guard heard multiple shooters before Crown Prince entered billiard room. Testimony suppressed 3 months.' },
  { id: 'commission', type: 'Official · Commission',        title: 'Parliament commission report',         status: 'key',        desc: 'Official 3-member inquiry, 13 days. Concluded sole perpetrator: Crown Prince Dipendra.' },
  { id: 'floorplan',  type: 'Spatial · Map',                title: 'Palace floor plan — Tribhuvan Sadan',  status: 'unreviewed', desc: 'Layout of billiard room, entry/exit points, guard post sightlines.' },
  { id: 'weapons',    type: 'Physical · Weapons',           title: 'Weapon inventory log',                 status: 'unreviewed', desc: 'Crown Prince armoury: M16, HK G3, SPAS-12. Custody chain unverified.' },
  { id: 'letters',    type: 'Documentary · Letters',        title: 'Dipendra-Devyani correspondence',      status: 'reviewed',   desc: '18 months of letters. Marriage demand. Royal family opposition documented.' },
  { id: 'security',   type: 'Security · Access',            title: 'Security protocol breach log',         status: 'reviewed',   desc: 'Armed escort absent. Anomalous gate entries. Three protocol deviations unexplained.' },
  { id: 'paras',      type: 'Testimony · Survivor',         title: 'Survivor interview — Prince Paras',    status: 'reviewed',   desc: 'Only adult male survivor. Three contradictory accounts across interviews.' },
  { id: 'intercept',  type: 'Intelligence · Intercept',     title: 'Telephone intercept — 1 Jun 2001',     status: 'unreviewed', desc: 'Partially declassified. Mentions "the matter will be resolved tonight." Source unverified.' },
  { id: 'tox',        type: 'Medical · Toxicology',         title: 'Toxicology — Crown Prince blood',      status: 'reviewed',   desc: 'Blood alcohol 0.19. Diazepam + cannabis. Disputed shooting accuracy at this level.' },
  { id: 'maoist',     type: 'Political · Intelligence',     title: 'Maoist intel briefing — May 2001',     status: 'unreviewed', desc: 'Threats against monarchy documented. Palace security response: no action taken.' },
]

export const SUSPECTS = [
  {
    id: 'dipendra',
    num: '01',
    tier: 'primary',
    name: 'Crown Prince Dipendra',
    role: 'Crown Prince of Nepal · Age 29',
    motive: 'Official perpetrator per parliament commission. Allegedly shot family after parents refused his marriage to Devyani Rana. Found comatose, died 4 June. Briefly crowned king while in coma.',
    tags: ['Official verdict', 'Disputed', 'Deceased'],
    threat: 'Primary suspect',
  },
  {
    id: 'gyanendra',
    num: '02',
    tier: 'secondary',
    name: 'Prince Gyanendra',
    role: "King's brother · Became King 4 Jun 2001",
    motive: 'Direct beneficiary. Absent from palace that night. Became king within days. No alibi independently verified. Widely suspected in public discourse.',
    tags: ['Beneficiary', 'Absent', 'No alibi'],
    threat: 'Person of interest',
  },
  {
    id: 'paras',
    num: '03',
    tier: 'secondary',
    name: 'Prince Paras',
    role: 'Son of Gyanendra · Only adult male survivor',
    motive: 'Changed account three times. Known for violent temperament. Some theories place him as active participant.',
    tags: ['Survivor', 'Contradictions', 'Present'],
    threat: 'Unreliable witness',
  },
  {
    id: 'unknown',
    num: '04',
    tier: 'unknown',
    name: 'Unknown Third Party',
    role: 'External agent · Unidentified',
    motive: 'Intelligence intercept references prior knowledge. Security protocol failures suggest inside access. Geopolitical theories: RAW, palace insiders, political faction.',
    tags: ['Intelligence', 'Protocol breach', 'Unverified'],
    threat: 'Unidentified',
  },
]

export const TIMELINE = [
  { time: '18:00 — 1 Jun 2001', color: 'gray',  title: 'Royal family dinner convenes',                    detail: 'Monthly gathering at Tribhuvan Sadan. ~20 family members present. Alcohol served. Atmosphere tense.',                                                                          tag: 'Confirmed' },
  { time: '20:30 — 1 Jun 2001', color: 'amber', title: 'Crown Prince intoxicated, removed from hall',      detail: 'Heavily intoxicated, escorted to bedroom. Argument with Queen Aishwarya reportedly overheard regarding Devyani Rana.',                                                     tag: 'Witnessed' },
  { time: '21:45 — 1 Jun 2001', color: 'red',   title: 'First shots fired — billiard room',               detail: 'Guard reports automatic fire. Official account: Dipendra returns in combat fatigues carrying M16 and SPAS-12.',                                                            tag: 'Disputed' },
  { time: '21:50–22:05',        color: 'red',   title: 'Massacre — 10 family members killed',             detail: 'King Birendra, Queen Aishwarya, Prince Nirajan, Princess Shruti and six others killed. Prince Gyanendra and family absent. Paras present and unharmed.',                  tag: 'Critical window' },
  { time: '22:15 — 1 Jun 2001', color: 'amber', title: 'Security delay — palace locked down late',        detail: 'Army response took 25 minutes after first shots. Standard protocol not followed. Three security officers later transferred.',                                              tag: 'Anomaly' },
  { time: '02 Jun 2001 — dawn', color: 'amber', title: 'State announcement — 12-hour delay',              detail: 'Official statement released 12+ hours after event. Vague: "accidental discharge." Public not informed of royal deaths until afternoon of 2 June.',                         tag: 'Suspicious delay' },
  { time: '04 Jun 2001',        color: 'gray',  title: 'Dipendra dies — Gyanendra crowned',               detail: 'Dipendra never regained consciousness. Gyanendra crowned King. Commission inquiry opened same day.',                                                                        tag: 'Confirmed' },
  { time: '14 Jun 2001',        color: 'gray',  title: 'Commission verdict — sole perpetrator: Dipendra', detail: '3-member commission concludes in 13 days. No independent forensic review. International observers denied access. Case officially closed.',                                  tag: 'Official closing' },
]

export const DIFFICULTY = { tier: 'HARD', label: 'Hard', color: 'thread' }

export const ACHIEVEMENTS = [
  {
    id: 'first_open',
    label: 'First File Opened',
    unlocked: (state) => Object.keys(state.evidenceState || {}).length > 0,
  },
  {
    id: 'all_reviewed',
    label: 'All Evidence Reviewed',
    unlocked: (state) => {
      const ev = state.evidenceState?.['durbar-hatya-kanda'] || {}
      return EVIDENCE.every(e => ev[e.id] === 'reviewed' || ev[e.id] === 'key')
    },
  },
  {
    id: 'conspiracy',
    label: 'Conspiracy Uncovered',
    unlocked: (state) =>
      state.verdicts?.['durbar-hatya-kanda']?.stamp?.includes('CONSPIRACY'),
  },
]

export const PRELOADED_FILES = [
  { name: 'parliament_commission_report_2001.pdf', type: 'PDF', size: '2.4 MB', status: 'indexed' },
  { name: 'ballistic_forensics_report.pdf',        type: 'PDF', size: '1.1 MB', status: 'indexed' },
  { name: 'witness_statements_compiled.doc',       type: 'DOC', size: '890 KB', status: 'indexed' },
  { name: 'palace_floor_plan_narayanhiti.jpg',     type: 'IMG', size: '4.2 MB', status: 'indexed' },
  { name: 'royal_autopsy_restricted.pdf',          type: 'PDF', size: '3.7 MB', status: 'restricted' },
  { name: 'telephone_intercept_june01.txt',        type: 'TXT', size: '12 KB',  status: 'pending' },
]
