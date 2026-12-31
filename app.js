/**
 * LJVFR Watchtower — Self-Contained Root PWA Controller
 * Lake Jericho Volunteer Fire Department (6600)
 */

const APP_VERSION = 'v6.2.1';

const DEFAULT_GAS_URL =
  'https://script.google.com/macros/s/AKfycbxRgK03S_wYCL7D2EOme_spoeXx7UaVgy689gum-EXbg7BTj_1N8rDPXRbe9-V5UabP/exec';

const DEFAULT_SOLAR_COORDS = { lat: 38.35, lon: -85.37 }; // Lake Jericho / Smithfield fallback

const COMMAND_STAFF = [
  { name: 'Chief Patterson', phone: '502-743-1137' },
  { name: 'Deputy Chief Vinup', phone: '502-615-3434' },
  { name: 'Assistant Chief Mason', phone: '502-558-3452' },
  { name: 'Assistant Chief Spicer', phone: '502-224-1865' }
];

const DEPARTMENT_CONFIG = {
  appName: 'LJVFR Watchtower',
  name: 'Lake Jericho Volunteer Fire Department',
  shortName: 'LJVFR',
  station: '531 Lake Jericho Rd, Smithfield, KY',
  stationCoords: { lat: 38.4458155, lon: -85.2902995 },
  apparatus: {
    '6622': { label: 'Tanker 6622', role: 'Rural Water Supply' },
    '6635': { label: 'Engine 6635', role: '1st Due Pumper' },
    '6677': { label: 'Brush 6677', role: 'Wildland / Off-Road' },
    '6688': { label: 'Rescue 6688', role: 'Rescue' },
    '6690': { label: 'Unit 6690', role: 'Duty Chief' },
    '6691': { label: 'Utility 6691', role: 'Utility' }
  },
  personnelCodes: new Set([
    '6600', '6601', '6602', '6603', '6604',
    '6605', '6606', '6607', '6608', '6609'
  ])
};

const COMMAND_CHECKLIST_ITEM = {
  phase: 'Command',
  text: 'Consider Call of Notority to notify Command Staff.'
};

const QRH_CARDS = [
  {
    id: 'structure-fire',
    code: 'QRH-01',
    title: 'Structure Fire',
    category: 'Fire',
    cadAliases: [
      'STRUCTURE FIRE', 'RESIDENTIAL STRUCTURE FIRE', 'FIRE - RESIDENTIAL',
      'FIRE - COMMERCIAL', 'RESIDENTIAL FIRE', 'COMMERCIAL FIRE', 'HOUSE FIRE',
      'BARN FIRE', 'BUILDING FIRE', 'WORKING FIRE', 'CHIMNEY FIRE',
      'SMOKE IN RESIDENCE', 'VEHICLE FIRE/STRUCTURE'
    ],
    firstDue: '6635',
    specialConsiderations: {
      unit: '6622',
      defaultActive: true,
      condition: 'Auto-respond on all reported structure fires (non-hydranted rural water supply).'
    },
    additionalUnits: ['6691', '6677', '6688'],
    decisionMatrix: [
      { condition: 'Working fire / heavy smoke or fire showing on arrival', action: 'Announce working fire, request additional tankers; establish water shuttle & dump site, consider water supply officer.' },
      { condition: 'Long rural driveway (>300 ft) or narrow bridge / weight limit', action: 'Stage Tanker 6622 & incoming tankers at road; lay LDH supply line in with Engine 6635.' },
      { condition: 'Life hazard / trapped occupants reported by Campbellsburg (Post 5)', action: 'Prioritize VES / primary search on 1st handline; assign dedicated RIT team.' },
      { condition: 'Commercial, agricultural barn, or hazardous materials storage', action: 'Identify run-off, fertilizer/fuel tanks, and truss roof hazards; set defensive collapse zone.' }
    ],
    checklist: [
      { phase: 'Patient Care', text: 'Ensure patient privacy, comfort, and safety for any rescued or displaced occupants.' },
      COMMAND_CHECKLIST_ITEM,
      { phase: 'En Route', text: 'Confirm hydrant vs. rural tanker shuttle plan based on address.' },
      { phase: 'Size-Up', text: 'Complete 360° walk-around; identify basement/walkout, construction type, and exposures.' },
      { phase: 'Utilities', text: 'Control electric meter/disconnect and exterior LP/natural gas tanks.' },
      { phase: 'Safety', text: 'Confirm water supply (>500 gpm sustained) before interior offensive push.' }
    ]
  },
  {
    id: 'motor-vehicle-accident',
    code: 'QRH-02',
    title: 'Motor Vehicle Accident',
    category: 'Rescue/EMS',
    cadAliases: [
      'MOTOR VEHICLE ACCIDENT', 'MVA', 'MVC', 'ACCIDENT',
      'ACCIDENT - PROPERTY DAMAGE', 'ACCIDENT - WITH INJURIES',
      'ACCIDENT WITH INJURIES', 'ACCIDENT WITH POSSIBLE INJURIES',
      'ACCIDENT WITH PROPERTY DAMAGE', 'ACCIDENT-PROPERTY DAMAGE',
      'SINGLE VEHICLE ACCIDENT WITH INJURIES', 'VEHICLE ACCIDENT WITH INJURIES',
      'NON INJURY ACCIDENT', 'MVA-NON INJURY', 'TRAFFIC CONTROL FOR NON INJURY MVA',
      'FATAL ACCIDENT', 'TRAFFIC ACCIDENT', 'COLLISION', 'VEHICLE ACCIDENT',
      'ROLLOVER', 'PIN IN', 'ENTRAPMENT', 'MOTORIST ASSIST',
      'TRAFFIC HAZARD', 'TRAFFIC STOP'
    ],
    firstDue: '6688',
    specialConsiderations: null,
    additionalUnits: ['6635', '6691', '6677'],
    decisionMatrix: [
      { condition: 'I-71 corridor or high-speed state highway (KY-22 / KY-153 / KY-146)', action: 'Establish upstream blocking position with Engine 6635; deploy traffic cones, high-vis vests, consider portable speed bump.' },
      { condition: 'Confirmed entrapment / pin-in or heavy intrusion', action: 'Deploy hydraulic cutters/spreaders from Rescue 6688; pull 1¾" charged protection line.' },
      { condition: 'Critical trauma / prolonged extrication (>15 min)', action: 'Place Air Ambulance on standby early; pre-designate Landing Zone (LZ).' },
      { condition: 'Commercial semi-truck, tanker, or unknown cargo placard', action: 'Approach uphill/upwind; check DOT ERG placard before closing within 300 ft.' }
    ],
    checklist: [
      { phase: 'Patient Care', text: 'Ensure patient privacy, comfort, and safety throughout extrication, treatment, and transfer.' },
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Traffic', text: 'Position apparatus angled 30–45° upstream to shield work area.' },
      { phase: 'Stabilize', text: 'Chock wheels, deploy step-chocks/struts on rollovers, and disconnect 12V battery.' },
      { phase: 'Hazard', text: 'Check for fuel leaks, deployed/undeployed airbags, and EV/hybrid orange cables.' },
      { phase: 'Patient', text: 'Rapid trauma triage; coordinate c-spine/extrication pathway with EMS.' },
      { phase: 'Hazmat', text: 'Contain radiator/oil/fuel runoff from storm drains or waterways.' }
    ]
  },
  {
    id: 'medical-response',
    code: 'QRH-03',
    title: 'Medical Response',
    category: 'Rescue/EMS',
    cadAliases: [
      'MEDICAL', 'MEDICAL/INJURY', 'MEDICAL CALL', 'MEDICAL RESPONSE',
      'EMS', 'EMS ASSIST', 'EMS - ALL EMS / MEDICAL CALLS',
      'EMS - BREATHING PROBLEMS', 'BREATHING PROBLEM', 'CHEST PAINS',
      'CHEST PAIN', 'CARDIAC ARREST', 'STROKE/CVA', 'STROKE', 'OVERDOSE',
      'FALL/BACK INJURY', 'FALL', 'UNCONSCIOUS/UNRESPONSIVE', 'UNCONSCIOUS',
      'SEIZURES/CONVULSIONS', 'DIABETIC PROBLEMS', 'SEVERE BLEEDING',
      'TRAUMATIC INJURY', 'SICK PERSON', 'ASSAULT', 'WELFARE CHECK',
      'ATTEMPT TO LOCATE/CONTACT'
    ],
    firstDue: '6691',
    specialConsiderations: null,
    additionalUnits: ['6635', '6677'],
    decisionMatrix: [
      { condition: 'Cardiac arrest / CPR in progress', action: 'Deploy AED, LUCAS DEVICE + high-performance pit-crew CPR immediately; assign airway & compressor roles.' },
      { condition: 'Bariatric patient or difficult rural extraction (woods/ravine)', action: 'Request Brush 6677 / UTV and additional manpower early for Stokes basket carryout.' },
      { condition: 'Scene unsafe (violent party, overdose, domestic, or roadway)', action: 'Stage clear until Law Enforcement clears scene; maintain visual exit.' },
      { condition: 'Extended transport unit ETA (>15 min) on critical patient', action: 'Initiate ALS intercept / Air Ambulance standby if time-critical stroke/STEMI/trauma.' }
    ],
    checklist: [
      { phase: 'Patient Care', text: 'Ensure patient privacy, comfort, and safety throughout assessment, treatment, and transfer.' },
      COMMAND_CHECKLIST_ITEM,
      { phase: 'BSI / Scene', text: 'Don gloves/eye protection; verify scene safety and pet containment.' },
      { phase: 'Primary', text: 'Assess ABCs, mental status (AVPU), and obtain full baseline vital signs.' },
      { phase: 'Gear', text: 'Bring jump bag, O2, suction, LUCAS, and AED inside on initial entry.' },
      { phase: 'Handoff', text: 'Prepare Medications & hand-off report and assist EMS crew with stretcher load.' }
    ]
  },
  {
    id: 'vehicle-fire',
    code: 'QRH-04',
    title: 'Vehicle Fire',
    category: 'Fire',
    cadAliases: [
      'VEHICLE FIRE', 'FIRE - VEHICLE', 'CAR FIRE', 'TRUCK FIRE',
      'SEMI FIRE', 'TRACTOR FIRE', 'RV FIRE'
    ],
    firstDue: '6635',
    specialConsiderations: {
      unit: '6622',
      defaultActive: true,
      condition: 'Respond Tanker 6622 for sustained water supply on I-71 / rural roadways or commercial trucks.'
    },
    additionalUnits: ['6691', '6677', '6688'],
    decisionMatrix: [
      { condition: 'Electric Vehicle (EV) or Hybrid battery involvement', action: 'Expect sustained thermal runaway (2,000+ gal water); cool battery pack from safe distance.' },
      { condition: 'Semi-trailer, RV, or farm equipment fire', action: 'Verify cargo manifest; protect exposures/woods; utilize Tanker 6622 nurse supply.' },
      { condition: 'Vehicle parked near structure, barn, or dry brush', action: 'Deploy 1st line between vehicle and exposure before attacking main vehicle body.' }
    ],
    checklist: [
      { phase: 'Patient Care', text: 'Ensure patient privacy, comfort, and safety if any vehicle occupants require evaluation or care.' },
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Approach', text: 'Approach uphill/upwind at 45° corner angle (avoid front/rear bumper struts).' },
      { phase: 'PPE', text: 'Full structural turnout gear + SCBA required (toxic plastics/batteries).' },
      { phase: 'Attack', text: 'Pull 1¾" bumper/crosslay line; knock down exterior then pop hood/trunk.' },
      { phase: 'Overhaul', text: 'Use TIC to check battery tray, fuel tank, and nearby grass for extension.' }
    ]
  },
  {
    id: 'brush-fire',
    code: 'QRH-05',
    title: 'Brush Fire',
    category: 'Fire',
    cadAliases: [
      'BRUSH FIRE', 'FIRE - BRUSH', 'WOOD CHIP FIRE', 'GRASS FIRE',
      'WOODS FIRE', 'FIELD FIRE', 'WILDLAND', 'MULCH FIRE'
    ],
    firstDue: '6677',
    specialConsiderations: {
      unit: '6622',
      defaultActive: true,
      condition: 'Respond Tanker 6622 as mobile nurse refill point for Brush 6677.'
    },
    additionalUnits: ['6635', '6691', '6688'],
    decisionMatrix: [
      { condition: 'High wind (>15 mph) or Red Flag / dry fuel conditions', action: 'Request mutual aid brush trucks & tankers immediately; establish structure protection.' },
      { condition: 'Fire threatening homes, barns, or hay bales', action: 'Assign Engine 6635 & Tanker 6622 to structure defense; anchor flanks with 6677.' },
      { condition: 'Deep woods / steep terrain inaccessible to heavy apparatus', action: 'Deploy UTV/hand crew with rakes, flappers, and forestry packs; call KY Division of Forestry.' }
    ],
    checklist: [
      COMMAND_CHECKLIST_ITEM,
      { phase: 'L-C-E-S', text: 'Establish Lookouts, Communications, Escape Routes, and Safety Zones.' },
      { phase: 'Anchor', text: 'Anchor fire at black/roadway and work flanks toward the head.' },
      { phase: 'Water', text: 'Stage Tanker 6622 at nearest hard-surface access road for 6677 refills.' },
      { phase: 'Mop-Up', text: 'Cold-trail perimeter 10–20 ft inward; check stumps and fence posts.' }
    ]
  },
  {
    id: 'smoke-in-the-area',
    code: 'QRH-06',
    title: 'Smoke in the Area',
    category: 'Fire',
    cadAliases: [
      'SMOKE IN THE AREA', 'SMOKE/SMOKE ODOR IN THE AREA', 'SMOKE ODOR',
      'FIRE - SMOKE - ODOR', 'SMOKE INVESTIGATION', 'ODOR OF SMOKE', 'SMOKE REPORT'
    ],
    firstDue: '6635',
    specialConsiderations: {
      unit: '6677',
      defaultActive: true,
      condition: 'Respond Brush 6677 for off-road/field reconnaissance when source is unconfirmed.'
    },
    additionalUnits: ['6622', '6691'],
    decisionMatrix: [
      { condition: 'Smoke traced to an active structure or barn', action: 'Upgrade immediately to full Structure Fire response; initiate 360° size-up.' },
      { condition: 'Smoke traced to woods/field off-road', action: 'Deploy Brush 6677 to investigate; upgrade to Brush Fire if spreading.' },
      { condition: 'Controlled agricultural burn with owner on scene', action: 'Verify burn ban compliance, water source, and containment; log & clear.' }
    ],
    checklist: [
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Recon', text: 'Check wind direction and elevation vantage points to triangulate plume.' },
      { phase: 'Check-In', text: 'Contact Campbellsburg (Post 5) for any registered controlled burns in the grid.' },
      { phase: 'Verify', text: 'Do not clear until visual confirmation of source or full sector sweep.' }
    ]
  },
  {
    id: 'illegal-burn',
    code: 'QRH-07',
    title: 'Illegal Burn',
    category: 'Fire',
    cadAliases: [
      'ILLEGAL BURN', 'ILLEGAL BURN RESPONSE', 'FIRE - ILLEGAL BURN',
      'UNAUTHORIZED BURN', 'TRASH FIRE', 'BURN COMPLAINT', 'OPEN BURN'
    ],
    firstDue: '6677',
    specialConsiderations: {
      unit: '6622',
      defaultActive: true,
      condition: 'Respond Tanker 6622 if burn pile is large or lacks on-site water supply.'
    },
    additionalUnits: ['6635', '6691'],
    decisionMatrix: [
      { condition: 'Active Kentucky Burn Ban (Oct 1–Dec 15 / Feb 15–Apr 30 daytime) or county ban', action: 'Extinguish fire completely; notify Law Enforcement / Forestry if hazardous materials burned.' },
      { condition: 'Burning tires, plastics, shingles, or hazardous debris', action: 'Use SCBA upwind; extinguish and notify KY Division for Air Quality / Law Enforcement.' },
      { condition: 'Unattended fire spreading into grass or brush', action: 'Upgrade to Brush Fire; contain perimeter before extinguishment.' }
    ],
    checklist: [
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Safety', text: 'Identify what is burning before approaching without SCBA.' },
      { phase: 'Extinguish', text: 'Soak pile thoroughly and break apart hot core with hand tools.' },
      { phase: 'Document', text: 'Record property owner info and fire status for Campbellsburg (Post 5) / incident report.' }
    ]
  },
  {
    id: 'fire-alarm',
    code: 'QRH-08',
    title: 'Fire Alarm',
    category: 'Alarms/Hazards',
    cadAliases: [
      'FIRE ALARM', 'ALARM - FIRE', 'COMMERCIAL ALARM',
      'RESIDENTIAL ALARM', 'SMOKE DETECTOR', 'ALARM SOUNDING'
    ],
    firstDue: '6635',
    specialConsiderations: null,
    additionalUnits: ['6622', '6691'],
    decisionMatrix: [
      { condition: 'Smoke, heat, or waterflow alarm confirmed on arrival', action: 'Upgrade to Structure Fire immediately; spot Engine 6635 for FDC/attack.' },
      { condition: 'Keyholder en route vs. locked commercial/school building', action: 'Perform full exterior 360° window/door check; check annunciator panel through glass.' },
      { condition: 'Accidental activation (cooking, steam, dust) with no fire', action: 'Verify clear with TIC; assist occupant with system silence/reset and clear.' }
    ],
    checklist: [
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Panel', text: 'Read fire alarm control panel (FACP) zone/device description before resetting.' },
      { phase: 'Investigate', text: 'Physically inspect the exact triggered zone with Thermal Imaging Camera (TIC).' },
      { phase: 'Knox Box', text: 'Retrieve building keys if commercial/institutional facility is locked.' }
    ]
  },
  {
    id: 'gas-leak',
    code: 'QRH-09',
    title: 'Gas Leak',
    category: 'Alarms/Hazards',
    cadAliases: [
      'GAS LEAK', 'PROPANE TANK SMOKING', 'CARBON MONOXIDE ALARM',
      'TRAIN INCIDENT', 'ODOR OF GAS', 'NATURAL GAS', 'PROPANE LEAK',
      'LP LEAK', 'GAS LINE'
    ],
    firstDue: '6635',
    specialConsiderations: null,
    additionalUnits: ['6691'],
    decisionMatrix: [
      { condition: 'Ruptured underground main or high-pressure transmission line', action: 'Evacuate 330+ ft upwind; stage apparatus clear; notify LG&E / gas utility emergency.' },
      { condition: 'Indoor gas odor / >10% LEL reading on 4-gas meter', action: 'Evacuate occupants immediately; eliminate ignition sources (do NOT flip light switches).' },
      { condition: 'Exterior residential LP tank relief valve venting', action: 'Do not extinguish if burning unless fuel can be shut off; cool tank from safe distance.' }
    ],
    checklist: [
      { phase: 'Patient Care', text: 'Ensure patient privacy, comfort, and safety for any exposed or symptomatic occupants.' },
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Stage', text: 'Park uphill/upwind; do not park over manholes or storm grates.' },
      { phase: 'Monitor', text: 'Zero 4-gas monitor in clean air before entering structure.' },
      { phase: 'Control', text: 'Shut off exterior gas meter/tank valve if safe and accessible.' },
      { phase: 'Ventilate', text: 'Use intrinsically safe ventilation only after source is isolated.' }
    ]
  },
  {
    id: 'unknown-fire',
    code: 'QRH-10',
    title: 'Unknown Fire',
    category: 'Fire',
    cadAliases: [
      'UNKNOWN FIRE', 'FIRE - MISC', 'FIRE UNK',
      'OUTSIDE FIRE', 'UNSPECIFIED FIRE', 'INVESTIGATION FIRE'
    ],
    firstDue: '6635',
    specialConsiderations: {
      unit: '6622',
      defaultActive: true,
      condition: 'Respond Tanker 6622 until fire type and water needs are confirmed.'
    },
    additionalUnits: ['6691', '6677', '6688'],
    decisionMatrix: [
      { condition: 'Caller reports glow/flames but cannot confirm structure vs. brush', action: 'Treat as worst-case Structure/Brush until 1st arriving unit gives size-up.' },
      { condition: 'Located along I-71 or rural creek bottom', action: 'Split units to verify both roadway access and off-road access points.' }
    ],
    checklist: [
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Dispatch', text: 'Query Campbellsburg (Post 5) for caller callback details or cross-street landmarks.' },
      { phase: 'Size-Up', text: 'Transmit immediate on-scene report to downgrade or upgrade assignment.' }
    ]
  },
  {
    id: 'electrical-utility-hazard',
    code: 'QRH-11',
    title: 'Electrical / Utility Hazard',
    category: 'Alarms/Hazards',
    cadAliases: [
      'ELECTRICAL / UTILITY HAZARD', 'FIRE - ELECTRICAL', 'POSSIBLE DOWN LINES',
      'UTILITY TROUBLE/EMERGENCIES', 'ELECTRICAL', 'UTILITY HAZARD',
      'POWER LINE', 'WIRE DOWN', 'WIRES DOWN', 'TRANSFORMER',
      'POLE FIRE', 'ARCING WIRES'
    ],
    firstDue: '6635',
    specialConsiderations: null,
    additionalUnits: ['6691', '6677'],
    decisionMatrix: [
      { condition: 'Downed primary power line across roadway or vehicle', action: 'Establish 50+ ft exclusion zone; treat all wires as energized; call LG&E / Shelby Energy.' },
      { condition: 'Occupant trapped inside vehicle with energized wire on car', action: 'Instruct occupant to STAY INSIDE unless vehicle is on fire (jump clear, shuffle feet).' },
      { condition: 'Transformer or pole fire igniting surrounding grass/brush', action: 'Protect exposures from safe standoff distance; do NOT apply straight stream to energized gear.' }
    ],
    checklist: [
      { phase: 'Patient Care', text: 'Ensure patient privacy, comfort, and safety if any occupant or bystander is injured or shocked.' },
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Perimeter', text: 'Block roadway completely with apparatus and hazard tape at least one span away.' },
      { phase: 'Ground', text: 'Watch for ground gradient / arcing on wet asphalt or fences.' },
      { phase: 'Utility', text: 'Provide pole number and exact GPS/address to Campbellsburg (Post 5) for utility expedite.' }
    ]
  },
  {
    id: 'public-assist',
    code: 'QRH-12',
    title: 'Public Assist',
    category: 'Rescue/EMS',
    cadAliases: [
      'PUBLIC ASSIST', 'SERVICE CALL', 'LIFT ASSIST',
      'SEVERE WEATHER REPORTS/DAM', 'PHONE OUTAGES & OTHER PROBLEMS',
      'LOCKOUT', 'WATER PROBLEM', 'TREE DOWN'
    ],
    firstDue: '6691',
    specialConsiderations: null,
    additionalUnits: [],
    decisionMatrix: [
      { condition: 'Lift assist reveals underlying injury, fall, or medical complaint', action: 'Upgrade to Medical Response; complete full assessment & refusal/transport workflow.' },
      { condition: 'Tree blocking roadway with entangled power/comm lines', action: 'Reclassify to Electrical/Utility Hazard; stage back and notify utility + road dept.' }
    ],
    checklist: [
      { phase: 'Patient Care', text: 'Ensure patient privacy, comfort, and safety during lift assists or resident interactions.' },
      COMMAND_CHECKLIST_ITEM,
      { phase: 'Assess', text: 'Confirm no hidden medical emergency or structural hazard on arrival.' },
      { phase: 'Assist', text: 'Use proper body mechanics and safe equipment for lift/service task.' },
      { phase: 'Clear', text: 'Document resolution with Campbellsburg (Post 5) and return in service.' }
    ]
  }
];

const QRH_MATCH_PRIORITY = [
  'structure-fire',
  'electrical-utility-hazard',
  'vehicle-fire',
  'brush-fire',
  'gas-leak',
  'motor-vehicle-accident',
  'fire-alarm',
  'smoke-in-the-area',
  'illegal-burn',
  'unknown-fire',
  'medical-response',
  'public-assist'
];

const STORAGE_KEYS = {
  CHECKS: 'ljvfr_watchtower_checks_v1',
  GAS_URL: 'ljvfr_watchtower_gas_url_v1',
  LAST_CAD: 'ljvfr_watchtower_last_cad_v1',
  DISMISSED_CAD: 'ljvfr_watchtower_dismissed_cad_v1',
  THEME_MODE: 'ljvfr_watchtower_theme_mode_v1',
  COORDS: 'ljvfr_watchtower_coords_v1',
  RESPONDER_PROFILE: 'ljvfr_watchtower_responder_v1',
  RESPONDERS_CACHE: 'ljvfr_watchtower_responders_cache_v1'
};

const LOCAL_RESPONDER_HOLD_MS = 25 * 1000;
const RESPONDER_DISPLAY_TTL_MS = 60 * 60 * 1000;

const SHARE_APP_URL = (() => {
  try {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    return window.location.href;
  }
})();

const savedOverrideUrl = (localStorage.getItem(STORAGE_KEYS.GAS_URL) || '').trim();
const savedThemeMode = localStorage.getItem(STORAGE_KEYS.THEME_MODE) || 'auto';

const state = {
  selectedCardId: QRH_CARDS[0].id,
  categoryFilter: 'ALL',
  searchQuery: '',
  specialActive: true,
  checkedItems: safeJsonParse(localStorage.getItem(STORAGE_KEYS.CHECKS), {}),
  cadAlert: null,
  responders: [],
  localResponderOverrides: {},
  isSubmittingResponse: false,
  dismissedCadSig: localStorage.getItem(STORAGE_KEYS.DISMISSED_CAD) || '',
  gasUrl: savedOverrideUrl || DEFAULT_GAS_URL,
  themeMode: ['auto', 'dark', 'light'].includes(savedThemeMode) ? savedThemeMode : 'auto',
  pollTimer: null,
  themeTimer: null,
  swRegistration: null
};

const els = {
  searchInput: document.getElementById('searchInput'),
  categoryPills: document.getElementById('categoryPills'),
  runSelectorGrid: document.getElementById('runSelectorGrid'),
  qrhDetailContainer: document.getElementById('qrhDetailContainer'),
  cadBanner: document.getElementById('cadBanner'),
  resetChecksBtn: document.getElementById('resetChecksBtn'),
  cadSetupBtn: document.getElementById('cadSetupBtn'),
  feedStatusDot: document.getElementById('feedStatusDot'),
  swVersionBadge: document.getElementById('swVersionBadge'),
  themeModeGroup: document.getElementById('themeModeGroup'),
  themeStatusText: document.getElementById('themeStatusText'),
  cadModal: document.getElementById('cadModal'),
  closeCadModalBtn: document.getElementById('closeCadModalBtn'),
  webhookUrlInput: document.getElementById('webhookUrlInput'),
  saveWebhookBtn: document.getElementById('saveWebhookBtn'),
  testCadBtn: document.getElementById('testCadBtn'),
  clearCadBtn: document.getElementById('clearCadBtn'),
  notorietyBtn: document.getElementById('notorietyBtn'),
  notorietyModal: document.getElementById('notorietyModal'),
  closeNotorietyModalBtn: document.getElementById('closeNotorietyModalBtn'),
  notorietyMessageInput: document.getElementById('notorietyMessageInput'),
  notorietySmsLink: document.getElementById('notorietySmsLink'),
  copyNotorietyBtn: document.getElementById('copyNotorietyBtn'),
  shareAppBtn: document.getElementById('shareAppBtn'),
  shareModal: document.getElementById('shareModal'),
  closeShareModalBtn: document.getElementById('closeShareModalBtn'),
  shareQrBox: document.getElementById('shareQrBox'),
  shareUrlInput: document.getElementById('shareUrlInput'),
  smsShareLink: document.getElementById('smsShareLink'),
  copyShareUrlBtn: document.getElementById('copyShareUrlBtn'),
  nativeShareBtn: document.getElementById('nativeShareBtn'),
  toast: document.getElementById('toast')
};

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getCachedCoords() {
  const saved = safeJsonParse(localStorage.getItem(STORAGE_KEYS.COORDS), null);
  if (saved && typeof saved.lat === 'number' && typeof saved.lon === 'number' && Date.now() - saved.ts < 6 * 60 * 60 * 1000) {
    return { lat: saved.lat, lon: saved.lon, source: 'GPS' };
  }
  return { ...DEFAULT_SOLAR_COORDS, source: 'Station' };
}

function computeSolarDaylight(lat, lon, date = new Date()) {
  const rad = Math.PI / 180;
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - startOfYear) / 86400000);
  const lngHour = lon / 15;

  const calcEdge = isSunrise => {
    const t = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24;
    const M = (0.9856 * t) - 3.289;
    let L = M + (1.916 * Math.sin(M * rad)) + (0.020 * Math.sin(2 * M * rad)) + 282.634;
    L = ((L % 360) + 360) % 360;

    let RA = Math.atan(0.91764 * Math.tan(L * rad)) / rad;
    RA = ((RA % 360) + 360) % 360;
    const Lquadrant = Math.floor(L / 90) * 90;
    const RAquadrant = Math.floor(RA / 90) * 90;
    RA = (RA + (Lquadrant - RAquadrant)) / 15;

    const sinDec = 0.39782 * Math.sin(L * rad);
    const cosDec = Math.cos(Math.asin(sinDec));
    const cosH = (Math.cos(90.833 * rad) - (sinDec * Math.sin(lat * rad))) / (cosDec * Math.cos(lat * rad));
    if (cosH > 1 || cosH < -1) return null;

    const H = (isSunrise ? 360 - (Math.acos(cosH) / rad) : (Math.acos(cosH) / rad)) / 15;
    const localOffsetHours = -date.getTimezoneOffset() / 60;
    const localTime = (H + RA - (0.06571 * t) - 6.622 - lngHour + localOffsetHours + 24) % 24;
    return localTime * 60;
  };

  const sunriseMin = calcEdge(true);
  const sunsetMin = calcEdge(false);
  if (sunriseMin === null || sunsetMin === null) return true;

  const nowMin = date.getHours() * 60 + date.getMinutes();
  return nowMin >= sunriseMin && nowMin < sunsetMin;
}

function renderThemeControls(resolvedTheme, sourceLabel) {
  if (els.themeModeGroup) {
    els.themeModeGroup.querySelectorAll('button[data-theme-mode]').forEach(btn => {
      const active = btn.dataset.themeMode === state.themeMode;
      btn.className = active
        ? 'px-2.5 py-1 rounded-md text-[11px] font-bold bg-red-600 text-white'
        : 'px-2.5 py-1 rounded-md text-[11px] font-bold text-slate-300 hover:text-white';
    });
  }
  if (els.themeStatusText) {
    els.themeStatusText.textContent = state.themeMode === 'auto'
      ? `Auto (${resolvedTheme === 'light' ? 'Day' : 'Night'} • ${sourceLabel})`
      : `Manual (${resolvedTheme.toUpperCase()})`;
  }
}

function applyTheme(resolvedTheme, sourceLabel = 'Manual') {
  const root = document.documentElement;
  root.dataset.theme = resolvedTheme;
  root.classList.toggle('dark', resolvedTheme === 'dark');

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', resolvedTheme === 'dark' ? '#020617' : '#f8fafc');
  }
  renderThemeControls(resolvedTheme, sourceLabel);
}

function syncThemeMode() {
  if (state.themeMode === 'dark' || state.themeMode === 'light') {
    applyTheme(state.themeMode, 'Manual');
    return;
  }
  const coords = getCachedCoords();
  const isDay = computeSolarDaylight(coords.lat, coords.lon);
  applyTheme(isDay ? 'light' : 'dark', coords.source);
}

function refreshLocationCoords() {
  if (!('geolocation' in navigator)) return;
  navigator.geolocation.getCurrentPosition(
    pos => {
      const coords = {
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        ts: Date.now()
      };
      localStorage.setItem(STORAGE_KEYS.COORDS, JSON.stringify(coords));
      syncThemeMode();
    },
    () => {
      syncThemeMode();
    },
    { maximumAge: 3600000, timeout: 5000, enableHighAccuracy: false }
  );
}

function startThemeScheduler() {
  syncThemeMode();
  refreshLocationCoords();
  clearInterval(state.themeTimer);
  state.themeTimer = setInterval(syncThemeMode, 10 * 60 * 1000);
}

function sanitizeCadNarrative(text = '') {
  return String(text || '')
    .replace(/CALLERPHONE\s*:\s*[0-9\-().\s]+/gi, 'CALLERPHONE: [REDACTED]')
    .replace(/\b\d{3}[-.]\d{3}[-.]\d{4}\b/g, '[REDACTED]')
    .trim();
}

function extractPost5Units(text = '') {
  const matches = String(text || '').toUpperCase().match(/\b05LJ(66\d{2})\b/g) || [];
  const all = Array.from(new Set(matches.map(m => m.replace(/^05LJ/, ''))));
  const apparatus = all.filter(u => Boolean(DEPARTMENT_CONFIG.apparatus[u]));
  const personnel = all.filter(u => DEPARTMENT_CONFIG.personnelCodes.has(u));
  return { all, apparatus, personnel };
}

function extractCadNumber(text = '') {
  const m = String(text || '').match(/\bCAD\s*#?\s*[:\-]?\s*(\d{4}-\d+|\d{6,})\b/i);
  return m ? m[1] : '';
}

function getIncidentMatchKey(cad) {
  if (!cad) return '';
  if (cad.incidentId) return String(cad.incidentId).trim();
  const streetPart = String(cad.street || cad.address || '').split(',')[0].trim().toUpperCase();
  const typePart = String(cad.callType || '').trim().toUpperCase();
  if (streetPart || typePart) return `${streetPart}|${typePart}`;
  return getCadSignature(cad);
}

function parseEtaRank(eta = '') {
  const s = String(eta || '').trim().toLowerCase();
  if (s === 'at station') return 0;
  const match = s.match(/^(\d+)\s*min/);
  if (match) return parseInt(match[1], 10);
  return 999;
}

function formatRelativeAge(iso = '') {
  const ts = new Date(iso || 0).getTime();
  if (!ts) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  return `${Math.floor(diffMin / 60)}h ago`;
}

function mergeServerResponders(serverList = [], incidentKey = '') {
  const now = Date.now();
  const validCutoff = now - RESPONDER_DISPLAY_TTL_MS;
  const byName = new Map();

  (Array.isArray(serverList) ? serverList : []).forEach(r => {
    if (!r || !r.name) return;
    const ts = new Date(r.timestamp || 0).getTime();
    if (ts && ts < validCutoff) return;
    byName.set(String(r.name).trim().toLowerCase(), {
      incidentKey: String(r.incidentKey || incidentKey || '').trim(),
      name: String(r.name).trim(),
      eta: String(r.eta || 'N/A').trim() || 'N/A',
      timestamp: r.timestamp || new Date().toISOString()
    });
  });

  Object.entries(state.localResponderOverrides).forEach(([key, localEntry]) => {
    if (!localEntry || now - localEntry.savedAt > LOCAL_RESPONDER_HOLD_MS) {
      delete state.localResponderOverrides[key];
      return;
    }
    if (incidentKey && localEntry.incidentKey && localEntry.incidentKey !== incidentKey) {
      return;
    }
    byName.set(key, {
      incidentKey: localEntry.incidentKey,
      name: localEntry.name,
      eta: localEntry.eta,
      timestamp: localEntry.timestamp
    });
  });

  const merged = Array.from(byName.values()).sort((a, b) => {
    const rankDiff = parseEtaRank(a.eta) - parseEtaRank(b.eta);
    if (rankDiff !== 0) return rankDiff;
    return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
  });

  state.responders = merged;
  if (incidentKey) {
    localStorage.setItem(
      STORAGE_KEYS.RESPONDERS_CACHE,
      JSON.stringify({ incidentKey, list: merged, savedAt: now })
    );
  }
}

function restoreCachedResponders(incidentKey) {
  if (!incidentKey) return;
  const cached = safeJsonParse(localStorage.getItem(STORAGE_KEYS.RESPONDERS_CACHE), null);
  if (!cached || cached.incidentKey !== incidentKey || !Array.isArray(cached.list)) return;
  if (Date.now() - (cached.savedAt || 0) > RESPONDER_DISPLAY_TTL_MS) return;
  mergeServerResponders(cached.list, incidentKey);
}

function estimateStationEtaMinutes(lat, lon) {
  const dest = DEPARTMENT_CONFIG.stationCoords;
  const toRad = d => (d * Math.PI) / 180;
  const R = 3958.8; // miles
  const dLat = toRad(dest.lat - lat);
  const dLon = toRad(dest.lon - lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(dest.lat)) * Math.sin(dLon / 2) ** 2;
  const airMiles = 2 * R * Math.asin(Math.sqrt(a));

  if (airMiles < 0.15) return 'At Station';

  // Rural winding factor (~1.3x) at ~40 mph average response speed
  const estRoadMiles = airMiles * 1.3;
  const mins = Math.max(1, Math.round((estRoadMiles / 40) * 60));
  return `${mins} min`;
}

function getOneShotEta() {
  if (!('geolocation' in navigator)) return Promise.resolve('N/A');

  return new Promise(resolve => {
    navigator.geolocation.getCurrentPosition(
      pos => {
        localStorage.setItem(
          STORAGE_KEYS.COORDS,
          JSON.stringify({ lat: pos.coords.latitude, lon: pos.coords.longitude, ts: Date.now() })
        );
        resolve(estimateStationEtaMinutes(pos.coords.latitude, pos.coords.longitude));
      },
      () => resolve('N/A'),
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
    );
  });
}

function getSavedResponderName() {
  let name = (localStorage.getItem(STORAGE_KEYS.RESPONDER_PROFILE) || '').trim();
  if (!name) {
    const entered = window.prompt('Enter your Name or Radio # (e.g., 6603 / Smith):');
    if (!entered || !entered.trim()) return '';
    name = entered.trim();
    localStorage.setItem(STORAGE_KEYS.RESPONDER_PROFILE, name);
  }
  return name;
}

async function submitRespondingStatus(changeName = false) {
  if (!state.cadAlert || !state.gasUrl || state.isSubmittingResponse) return;

  if (changeName) {
    localStorage.removeItem(STORAGE_KEYS.RESPONDER_PROFILE);
  }
  const responderName = getSavedResponderName();
  if (!responderName) return;

  state.isSubmittingResponse = true;
  renderCadBanner();

  const eta = await getOneShotEta();
  const incidentKey = getIncidentMatchKey(state.cadAlert);
  const nowIso = new Date().toISOString();

  state.localResponderOverrides[responderName.toLowerCase()] = {
    incidentKey,
    name: responderName,
    eta,
    timestamp: nowIso,
    savedAt: Date.now()
  };

  mergeServerResponders(state.responders, incidentKey);
  state.isSubmittingResponse = false;
  renderCadBanner();

  try {
    await fetch(state.gasUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'respond',
        incidentKey,
        name: responderName,
        eta,
        timestamp: nowIso
      })
    });
    showToast(`Marked Responding (Station ETA: ${eta})`);
    setTimeout(pollGasEndpoint, 1500);
  } catch {
    showToast(`Responding logged locally (ETA: ${eta})`);
  }
}

function normalizeCadPayload(raw = {}) {
  const get = (...keys) => {
    for (const k of keys) {
      if (raw[k] !== undefined && raw[k] !== null && String(raw[k]).trim() !== '') {
        return String(raw[k]).trim();
      }
    }
    return '';
  };

  const street = get('address', 'addr', 'location', 'incident_location', 'street');
  const place = get('place');
  const city = get('city', 'town');
  const stateCode = get('state');
  const crossStreet = get('cross_street', 'cross', 'xstreet', 'crossStreet');
  const callType = get('type', 'call_type', 'title', 'incident_type', 'nature', 'description');
  const notes = sanitizeCadNarrative(
    get('notes', 'details', 'narrative', 'cad_notes', 'comments', 'post5', 'msg', 'message')
  );

  const explicitUnits = get('units', 'dispatched_units', 'assigned_units', 'apparatus', 'unit');
  const parsedUnits = extractPost5Units(`${explicitUnits} ${notes}`);
  const units = explicitUnits || parsedUnits.all.join(', ');
  const apparatus = get('apparatus') || parsedUnits.apparatus.join(', ');
  const personnel = get('lj_personnel') || parsedUnits.personnel.join(', ');

  const incidentId = get('id', 'incident_id', 'cad_id', 'run_number', 'alarm_id', 'cad_code')
    || extractCadNumber(notes);
  const lat = get('lat', 'latitude');
  const lon = get('lon', 'lng', 'longitude');
  const timestamp = get('timestamp', 'time', 'received_at') || new Date().toISOString();

  const addressParts = [street, city].filter(Boolean);
  const address = addressParts.join(', ') || street || place;

  return {
    incidentId,
    callType,
    street,
    address,
    place,
    city,
    state: stateCode,
    crossStreet,
    notes,
    units,
    apparatus,
    personnel,
    lat,
    lon,
    timestamp,
    raw
  };
}

function getCadSignature(raw = {}) {
  if (!raw) return '';
  const cad = raw.address !== undefined && raw.callType !== undefined && raw.timestamp !== undefined
    ? raw
    : normalizeCadPayload(raw);
  return JSON.stringify([
    cad.incidentId || '',
    cad.address || '',
    cad.callType || '',
    cad.units || '',
    cad.notes || ''
  ]);
}

function matchCardFromCallType(callType = '', contextText = '') {
  const normalized = String(callType || '').toUpperCase().trim();
  const combined = `${normalized} ${String(contextText || '').toUpperCase()}`.trim();
  if (!combined) return null;

  const orderedCards = QRH_MATCH_PRIORITY
    .map(id => QRH_CARDS.find(c => c.id === id))
    .filter(Boolean);

  if (normalized) {
    const exact = orderedCards.find(
      c => c.title.toUpperCase() === normalized ||
        (c.cadAliases || []).some(a => a.toUpperCase() === normalized)
    );
    if (exact) return exact;

    const substring = orderedCards.find(
      c => normalized.includes(c.title.toUpperCase()) ||
        (c.cadAliases || []).some(a => normalized.includes(a.toUpperCase()))
    );
    if (substring) return substring;
  }

  return (
    orderedCards.find(c => (c.cadAliases || []).some(a => combined.includes(a.toUpperCase()))) ||
    null
  );
}

function parseCadFromUrl() {
  try {
    const url = new URL(window.location.href);
    const params = Object.fromEntries(url.searchParams.entries());
    const cad = normalizeCadPayload(params);
    return (cad.callType || cad.address || cad.notes) ? cad : null;
  } catch {
    return null;
  }
}

function showToast(msg) {
  if (!els.toast) return;
  els.toast.textContent = msg;
  els.toast.classList.remove('opacity-0', 'translate-y-2');
  els.toast.classList.add('opacity-100', 'translate-y-0');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    els.toast.classList.remove('opacity-100', 'translate-y-0');
    els.toast.classList.add('opacity-0', 'translate-y-2');
  }, 2400);
}

function updateFeedIndicator(connected) {
  if (!els.feedStatusDot) return;
  if (!state.gasUrl) {
    els.feedStatusDot.className = 'inline-block w-2 h-2 rounded-full bg-slate-500';
  } else if (connected) {
    els.feedStatusDot.className = 'inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse';
  } else {
    els.feedStatusDot.className = 'inline-block w-2 h-2 rounded-full bg-amber-400';
  }
}

function renderSwVersion(swVersion = '', statusText = '') {
  if (!els.swVersionBadge) return;
  const reported = swVersion || APP_VERSION;
  const mismatch = swVersion && swVersion !== APP_VERSION ? ` / App ${APP_VERSION}` : '';
  const status = statusText ? ` (${statusText})` : '';
  els.swVersionBadge.textContent = `SW ${reported}${mismatch}${status}`;
}

function queryActiveSwVersion() {
  const controller = navigator.serviceWorker && navigator.serviceWorker.controller;
  if (!controller) return Promise.resolve('');

  return new Promise(resolve => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(''), 1500);
    channel.port1.onmessage = event => {
      clearTimeout(timer);
      resolve((event.data && event.data.version) || '');
    };
    controller.postMessage({ type: 'GET_VERSION' }, [channel.port2]);
  });
}

async function initServiceWorker() {
  renderSwVersion(APP_VERSION, 'checking');

  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) {
    renderSwVersion(APP_VERSION, 'local');
    return;
  }

  try {
    const reg = await navigator.serviceWorker.register('./sw.js');
    state.swRegistration = reg;

    const refreshBadge = async fallbackStatus => {
      const swVer = await queryActiveSwVersion();
      if (reg.waiting) {
        renderSwVersion(swVer || APP_VERSION, 'update ready — tap');
      } else if (reg.installing) {
        renderSwVersion(swVer || APP_VERSION, 'updating...');
      } else {
        renderSwVersion(swVer || APP_VERSION, fallbackStatus || (swVer ? 'active' : 'ready'));
      }
    };

    await refreshBadge();

    reg.addEventListener('updatefound', () => {
      const worker = reg.installing;
      if (!worker) return;
      renderSwVersion(APP_VERSION, 'updating...');
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed') {
          refreshBadge(navigator.serviceWorker.controller ? 'update ready — tap' : 'active');
        }
      });
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      refreshBadge('active');
    });
  } catch {
    renderSwVersion(APP_VERSION, 'offline');
  }
}

function getSelectedCard() {
  return QRH_CARDS.find(c => c.id === state.selectedCardId) || QRH_CARDS[0];
}

function selectCard(cardId, preserveSpecialState = false) {
  state.selectedCardId = cardId;
  const card = getSelectedCard();
  if (!preserveSpecialState) {
    state.specialActive = card.specialConsiderations ? card.specialConsiderations.defaultActive : false;
  }
  renderSelectorGrid();
  renderActiveCard();
}

function applyIncomingCad(rawPayload, sourceLabel = 'Active911 / Campbellsburg (Post 5)', options = {}) {
  const cad = normalizeCadPayload(rawPayload);
  if (!cad.callType && !cad.address && !cad.notes) return;

  const isSimulated = Boolean(options.isSimulated);
  const prevKey = getIncidentMatchKey(state.cadAlert);
  const nextKey = getIncidentMatchKey(cad);

  if (prevKey && nextKey && prevKey !== nextKey) {
    state.responders = [];
    state.localResponderOverrides = {};
  }

  state.cadAlert = { ...cad, sourceLabel, isSimulated };

  if (Array.isArray(rawPayload.responders)) {
    mergeServerResponders(rawPayload.responders, nextKey);
  } else if (state.responders.length === 0) {
    restoreCachedResponders(nextKey);
  }

  if (!isSimulated) {
    state.dismissedCadSig = '';
    localStorage.removeItem(STORAGE_KEYS.DISMISSED_CAD);
  }
  localStorage.setItem(STORAGE_KEYS.LAST_CAD, JSON.stringify(state.cadAlert));

  const matched = matchCardFromCallType(cad.callType, `${cad.notes} ${cad.units}`);
  if (matched) {
    selectCard(matched.id);
  } else {
    renderSelectorGrid();
    renderActiveCard();
  }
  renderCadBanner();
}

function renderCadBanner() {
  const cad = state.cadAlert;
  if (!cad) {
    els.cadBanner.classList.add('hidden');
    els.cadBanner.innerHTML = '';
    return;
  }

  const matched = matchCardFromCallType(cad.callType, `${cad.notes || ''} ${cad.units || ''}`);
  const mapQuery = cad.address || (cad.lat && cad.lon ? `${cad.lat},${cad.lon}` : '');
  const mapsUrl = mapQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
    : '';
  const headerBadge = cad.isSimulated
    ? 'SIMULATED CAD / CAMPBELLSBURG (POST 5) TEST'
    : 'LIVE CAD / CAMPBELLSBURG (POST 5) DISPATCH';

  els.cadBanner.classList.remove('hidden');
  els.cadBanner.innerHTML = `
    <div class="wt-cad-alert bg-red-950/80 border-2 border-red-500 rounded-xl p-3.5 shadow-lg">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-red-500/30 pb-2 mb-2.5">
        <div class="flex items-center gap-2">
          <span class="inline-flex h-2.5 w-2.5 rounded-full ${cad.isSimulated ? 'bg-amber-400' : 'bg-red-500 animate-ping'}"></span>
          <span class="text-xs font-extrabold uppercase tracking-wider text-red-300">${headerBadge}</span>
          ${cad.incidentId ? `<span class="text-xs font-mono bg-red-900/80 text-red-200 px-2 py-0.5 rounded">#${escapeHtml(cad.incidentId)}</span>` : ''}
        </div>
        <div class="flex items-center gap-2">
          <span class="text-[11px] font-mono text-slate-300">${formatTime(cad.timestamp)}</span>
          <button id="dismissCadBtn" type="button" class="text-xs text-slate-300 hover:text-white bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">Dismiss</button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
        <div class="md:col-span-5 space-y-1">
          <div class="text-[11px] uppercase tracking-wider text-red-300 font-bold">Call Nature</div>
          <div class="text-lg font-black text-white leading-tight">${escapeHtml(cad.callType || 'UNSPECIFIED CALL')}</div>
          ${matched
            ? `<div class="text-xs text-emerald-300 font-semibold">Auto-Matched: ${matched.code} — ${matched.title}</div>`
            : `<div class="text-xs text-amber-300 font-semibold">Select matching QRH card below</div>`
          }
        </div>

        <div class="md:col-span-7 space-y-1">
          <div class="text-[11px] uppercase tracking-wider text-red-300 font-bold">Incident Location / Address</div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-base font-bold text-white">${escapeHtml(cad.address || mapQuery || 'No address provided')}</span>
            ${mapsUrl ? `<a href="${mapsUrl}" target="_blank" rel="noopener" class="text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white px-2.5 py-1 rounded-md">Map ↗</a>` : ''}
          </div>
          ${cad.place && cad.place !== cad.address ? `<div class="text-xs text-slate-300">Place: <span class="font-semibold text-white">${escapeHtml(cad.place)}</span></div>` : ''}
          ${cad.crossStreet ? `<div class="text-xs text-slate-300">Cross: <span class="font-semibold text-white">${escapeHtml(cad.crossStreet)}</span></div>` : ''}
        </div>
      </div>

      ${cad.notes ? `
        <div class="mt-2.5 pt-2.5 border-t border-red-500/30">
          <div class="text-[11px] uppercase tracking-wider text-amber-300 font-bold mb-1">Campbellsburg (Post 5) / CAD Narrative & Notes</div>
          <div class="text-sm font-mono text-slate-100 bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 whitespace-pre-wrap leading-relaxed">${escapeHtml(cad.notes)}</div>
        </div>
      ` : ''}

      ${(cad.apparatus || cad.units) ? `
        <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
          ${cad.apparatus ? `<div><span class="font-bold text-slate-400 uppercase">LJ Apparatus:</span> <span class="font-mono text-emerald-300 font-semibold">${escapeHtml(cad.apparatus)}</span></div>` : ''}
          ${cad.personnel ? `<div><span class="font-bold text-slate-400 uppercase">LJ Personnel:</span> <span class="font-mono text-amber-300 font-semibold">${escapeHtml(cad.personnel)}</span></div>` : ''}
          ${cad.units ? `<div><span class="font-bold text-slate-400 uppercase">CAD Units:</span> <span class="font-mono text-cyan-300 font-semibold">${escapeHtml(cad.units)}</span></div>` : ''}
        </div>
      ` : ''}

      <div class="mt-3 pt-2.5 border-t border-red-500/30 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <button
              id="respondStationBtn"
              type="button"
              ${state.isSubmittingResponse ? 'disabled' : ''}
              class="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold px-3.5 py-2 rounded-lg shadow transition"
            >
              ${state.isSubmittingResponse ? 'Getting ETA...' : '🚒 Responding'}
            </button>
            <button
              id="changeResponderIdBtn"
              type="button"
              class="text-[11px] text-slate-300 hover:text-white underline"
              title="Change saved name or unit number"
            >
              ${escapeHtml(localStorage.getItem(STORAGE_KEYS.RESPONDER_PROFILE) || 'Set ID')}
            </button>
          </div>

          <span class="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-300">
            Station Proximity (${state.responders.length})
          </span>
        </div>

        ${state.responders.length === 0
          ? `<div class="text-xs text-slate-400 italic">No members marked responding yet</div>`
          : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
              ${state.responders.map((r, idx) => {
                const isAtStation = String(r.eta || '').toLowerCase() === 'at station';
                const age = formatRelativeAge(r.timestamp);
                return `
                  <div class="wt-responder-pill ${isAtStation ? 'wt-at-station' : ''} flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="wt-responder-rank font-mono text-[10px] opacity-80">#${idx + 1}</span>
                      <span class="wt-responder-name truncate">${escapeHtml(r.name)}</span>
                    </div>
                    <div class="flex items-center gap-1.5 flex-shrink-0 font-mono">
                      <span class="wt-responder-eta">${escapeHtml(r.eta || 'N/A')}</span>
                      ${age ? `<span class="text-[10px] opacity-75">(${escapeHtml(age)})</span>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>`
        }
      </div>
    </div>
  `;

  document.getElementById('dismissCadBtn')?.addEventListener('click', () => {
    const sig = getCadSignature(state.cadAlert);
    if (sig && !state.cadAlert?.isSimulated) {
      state.dismissedCadSig = sig;
      localStorage.setItem(STORAGE_KEYS.DISMISSED_CAD, sig);
    }
    state.cadAlert = null;
    state.responders = [];
    state.localResponderOverrides = {};
    localStorage.removeItem(STORAGE_KEYS.LAST_CAD);
    localStorage.removeItem(STORAGE_KEYS.RESPONDERS_CACHE);
    renderCadBanner();
  });

  document.getElementById('respondStationBtn')?.addEventListener('click', () => {
    submitRespondingStatus(false);
  });

  document.getElementById('changeResponderIdBtn')?.addEventListener('click', () => {
    submitRespondingStatus(true);
  });
}

function renderSelectorGrid() {
  const q = state.searchQuery.toLowerCase().trim();
  const filtered = QRH_CARDS.filter(card => {
    const matchesCat = state.categoryFilter === 'ALL' || card.category === state.categoryFilter;
    const matchesQuery = !q ||
      card.title.toLowerCase().includes(q) ||
      card.code.toLowerCase().includes(q) ||
      (card.cadAliases || []).some(a => a.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    els.runSelectorGrid.innerHTML = `
      <div class="col-span-full text-center py-6 text-slate-400 bg-slate-900/60 rounded-xl border border-slate-800">
        No QRH cards match "${escapeHtml(state.searchQuery)}".
      </div>
    `;
    return;
  }

  els.runSelectorGrid.innerHTML = filtered.map(card => {
    const active = card.id === state.selectedCardId;
    return `
      <button
        type="button"
        data-card-id="${card.id}"
        class="wt-run-tile text-left p-3 rounded-xl border transition-all active:scale-[0.98] ${
          active
            ? 'bg-red-600/20 border-red-500 ring-2 ring-red-500/40 shadow-md'
            : 'bg-slate-900 hover:bg-slate-800/90 border-slate-800'
        }"
      >
        <div class="flex items-center justify-between gap-1 mb-1">
          <span class="text-[11px] font-mono font-bold ${active ? 'text-red-300' : 'text-slate-400'}">${card.code}</span>
          <span class="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">1st: ${card.firstDue}</span>
        </div>
        <div class="font-extrabold text-sm sm:text-base leading-snug ${active ? 'text-white' : 'text-slate-100'}">
          ${escapeHtml(card.title)}
        </div>
      </button>
    `;
  }).join('');

  els.runSelectorGrid.querySelectorAll('button[data-card-id]').forEach(btn => {
    btn.addEventListener('click', () => selectCard(btn.dataset.cardId));
  });
}

function buildRunOrderString(card) {
  const parts = [`${card.title.toUpperCase()} (${card.code})`, `1ST DUE: ${card.firstDue}`];
  if (card.specialConsiderations && state.specialActive) {
    parts.push(`SPECIAL: ${card.specialConsiderations.unit}`);
  }
  if (card.additionalUnits && card.additionalUnits.length > 0) {
    parts.push(`ADDL: ${card.additionalUnits.join(', ')}`);
  }
  if (state.cadAlert?.address) {
    parts.push(`LOC: ${state.cadAlert.address}`);
  }
  return parts.join(' | ');
}

function buildNotorietyMessage() {
  const card = getSelectedCard();
  const cad = state.cadAlert;
  const parts = ['Lake Jericho Command Notification'];

  if (cad?.incidentId) parts.push(`CAD #${cad.incidentId}`);
  if (cad?.callType) {
    parts.push(cad.callType);
  } else if (card?.title) {
    parts.push(`${card.code} - ${card.title}`);
  }
  if (cad?.address) parts.push(`Loc: ${cad.address}`);
  if (cad?.apparatus || cad?.units) parts.push(`Units: ${cad.apparatus || cad.units}`);

  return parts.join(' | ');
}

function buildGroupSmsHref(phones, message) {
  const digits = phones.map(p => p.replace(/[^+\d]/g, ''));
  const encoded = encodeURIComponent(message);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  return isIOS
    ? `sms:${digits.join(',')}&body=${encoded}`
    : `sms:${digits.join(',')}?body=${encoded}`;
}

function renderActiveCard() {
  const card = getSelectedCard();
  const hasSpecial = Boolean(card.specialConsiderations);

  const unitBadge = (unitId, roleLabel, tone) => {
    const info = DEPARTMENT_CONFIG.apparatus[unitId] || { label: `Unit ${unitId}`, role: roleLabel };
    const styles = {
      red: 'bg-red-950/80 border-red-500 text-red-100',
      amber: 'bg-amber-950/80 border-amber-500 text-amber-100',
      sky: 'bg-sky-950/70 border-sky-500/70 text-sky-100',
      muted: 'bg-slate-900/60 border-slate-700 text-slate-500 line-through'
    }[tone];

    return `
      <div class="wt-unit-badge border-2 ${styles} rounded-xl px-3.5 py-2.5 flex flex-col justify-between min-w-[115px]">
        <div class="text-[10px] font-bold uppercase tracking-wider opacity-80">${escapeHtml(roleLabel)}</div>
        <div class="text-2xl font-black font-mono tracking-tight leading-none my-1">${escapeHtml(unitId)}</div>
        <div class="text-[11px] opacity-90 leading-tight">${escapeHtml(info.label)}</div>
      </div>
    `;
  };

  els.qrhDetailContainer.innerHTML = `
    <div class="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
      <div class="bg-slate-950/90 border-b border-slate-800 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-xs font-mono font-extrabold bg-red-600 text-white px-2 py-0.5 rounded">${card.code}</span>
            <span class="text-xs font-bold uppercase tracking-wider text-slate-400">${card.category}</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">${escapeHtml(card.title)}</h2>
        </div>

        <button
          id="copyRunOrderBtn"
          type="button"
          class="bg-slate-800 hover:bg-slate-700 active:bg-slate-600 text-white text-xs sm:text-sm font-bold px-3.5 py-2.5 rounded-xl border border-slate-700 flex items-center gap-2 transition"
        >
          <span>📋 Copy Run Order</span>
        </button>
      </div>

      <div class="p-4 sm:p-5 border-b border-slate-800 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-xs font-extrabold uppercase tracking-widest text-slate-400">1 // Apparatus Assignment</h3>
          ${hasSpecial ? `
            <button
              id="toggleSpecialBtn"
              type="button"
              class="text-xs font-bold px-3 py-1 rounded-lg border transition ${
                state.specialActive
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }"
            >
              Special (${card.specialConsiderations.unit}): ${state.specialActive ? 'ACTIVE' : 'BYPASSED'}
            </button>
          ` : ''}
        </div>

        <div class="flex flex-wrap gap-2.5">
          ${unitBadge(card.firstDue, '1st Due', 'red')}
          ${hasSpecial ? unitBadge(card.specialConsiderations.unit, 'Special Consid.', state.specialActive ? 'amber' : 'muted') : ''}
          ${(card.additionalUnits || []).map(u => unitBadge(u, 'Additional', 'sky')).join('')}
        </div>

        ${hasSpecial ? `
          <div class="text-xs bg-amber-950/40 border border-amber-500/40 text-amber-200 rounded-lg px-3 py-2">
            <span class="font-extrabold uppercase">Special Consideration (${card.specialConsiderations.unit}):</span>
            ${escapeHtml(card.specialConsiderations.condition)}
          </div>
        ` : ''}
      </div>

      <div class="p-4 sm:p-5 border-b border-slate-800 space-y-3">
        <h3 class="text-xs font-extrabold uppercase tracking-widest text-slate-400">2 // Tactical Decision Matrix (IF → THEN)</h3>
        <div class="space-y-2">
          ${card.decisionMatrix.map(row => `
            <div class="grid grid-cols-1 md:grid-cols-12 rounded-xl overflow-hidden border border-slate-800 bg-slate-950/60">
              <div class="md:col-span-5 p-3 bg-amber-950/25 border-b md:border-b-0 md:border-r border-slate-800">
                <span class="text-[10px] font-black uppercase tracking-wider text-amber-400 block mb-0.5">IF // Condition</span>
                <span class="text-sm font-bold text-slate-100 leading-snug">${escapeHtml(row.condition)}</span>
              </div>
              <div class="md:col-span-7 p-3 bg-emerald-950/20">
                <span class="text-[10px] font-black uppercase tracking-wider text-emerald-400 block mb-0.5">THEN // Required Action</span>
                <span class="text-sm font-semibold text-white leading-snug">${escapeHtml(row.action)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="p-4 sm:p-5 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-xs font-extrabold uppercase tracking-widest text-slate-400">3 // Size-Up & Tactical Considerations</h3>
          <span class="text-xs text-slate-400">Tap item to check off</span>
        </div>

        <div class="space-y-2">
          ${card.checklist.map((item, idx) => {
            const key = `${card.id}_${idx}`;
            const checked = Boolean(state.checkedItems[key]);
            const isPatientPriority = item.phase === 'Patient Care';
            const isCommandNotify = item.phase === 'Command';
            const badgeClass = isPatientPriority
              ? 'bg-rose-950/90 text-rose-300 border border-rose-500/50'
              : isCommandNotify
                ? 'bg-amber-950/90 text-amber-300 border border-amber-500/50'
                : 'bg-slate-800 text-cyan-300';
            return `
              <button
                type="button"
                data-check-key="${key}"
                class="wt-check-item w-full text-left p-3 rounded-xl border transition flex items-start gap-3 ${
                  checked
                    ? 'bg-emerald-950/30 border-emerald-600/50 text-slate-400'
                    : isPatientPriority
                      ? 'bg-rose-950/25 hover:bg-rose-950/40 border-rose-500/40 text-slate-100'
                      : 'bg-slate-950/70 hover:bg-slate-800/70 border-slate-800 text-slate-100'
                }"
              >
                <span class="mt-0.5 flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center text-xs font-black ${
                  checked
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                    : 'border-slate-600 text-transparent'
                }">✓</span>
                <div class="flex-1">
                  <span class="inline-block text-[10px] font-mono font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded ${badgeClass} mr-1.5">
                    ${escapeHtml(item.phase)}
                  </span>
                  <span class="text-sm font-medium ${checked ? 'line-through opacity-75' : ''}">
                    ${escapeHtml(item.text)}
                  </span>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('copyRunOrderBtn')?.addEventListener('click', async () => {
    const str = buildRunOrderString(card);
    try {
      await navigator.clipboard.writeText(str);
      showToast('Copied run order to clipboard');
    } catch {
      showToast(str);
    }
  });

  document.getElementById('toggleSpecialBtn')?.addEventListener('click', () => {
    state.specialActive = !state.specialActive;
    renderActiveCard();
  });

  els.qrhDetailContainer.querySelectorAll('button[data-check-key]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.checkKey;
      state.checkedItems[k] = !state.checkedItems[k];
      localStorage.setItem(STORAGE_KEYS.CHECKS, JSON.stringify(state.checkedItems));
      renderActiveCard();
    });
  });
}

function buildSmsShareHref(url) {
  const message = encodeURIComponent(`LJVFR Watchtower (6600 QRH & Dispatch): ${url}`);
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  return isIOS ? `sms:&body=${message}` : `sms:?body=${message}`;
}

function renderShareQr(container, url) {
  if (!container) return;
  container.innerHTML = '';

  const img = document.createElement('img');
  img.width = 180;
  img.height = 180;
  img.alt = 'QR code for LJVFR Watchtower';
  img.className = 'rounded';
  img.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}`;
  img.onerror = () => {
    container.innerHTML = '<span class="text-xs text-slate-700 font-semibold text-center">Offline — use Text Link or Copy URL below.</span>';
  };
  container.appendChild(img);
}

async function fetchGasLatest(baseUrl) {
  const url = new URL(baseUrl);
  url.searchParams.set('_ts', Date.now().toString());

  try {
    const res = await fetch(url.toString(), { method: 'GET', cache: 'no-store' });
    if (res.ok) return await res.json();
  } catch {
    // JSONP fallback for Apps Script redirect environments
  }

  return new Promise((resolve, reject) => {
    const cbName = `__ljvfrGasCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const script = document.createElement('script');
    const jsonpUrl = new URL(baseUrl);
    jsonpUrl.searchParams.set('callback', cbName);
    jsonpUrl.searchParams.set('_ts', Date.now().toString());

    const cleanup = () => {
      delete window[cbName];
      script.remove();
    };

    const timer = setTimeout(() => {
      cleanup();
      reject(new Error('Apps Script timeout'));
    }, 6000);

    window[cbName] = data => {
      clearTimeout(timer);
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      clearTimeout(timer);
      cleanup();
      reject(new Error('Apps Script load error'));
    };

    script.src = jsonpUrl.toString();
    document.body.appendChild(script);
  });
}

async function pollGasEndpoint() {
  if (!state.gasUrl) {
    updateFeedIndicator(false);
    return;
  }
  try {
    const data = await fetchGasLatest(state.gasUrl);
    updateFeedIndicator(true);
    if (!data) return;

    const hasIncomingCad = Boolean(data.callType || data.address || data.type || data.notes);
    const incomingSig = hasIncomingCad ? getCadSignature(data) : '';
    const currentSig = getCadSignature(state.cadAlert);

    if (hasIncomingCad && !state.cadAlert?.isSimulated && incomingSig !== state.dismissedCadSig && incomingSig !== currentSig) {
      applyIncomingCad(data, 'Active911 / Campbellsburg (Post 5)');
      showToast('New Campbellsburg (Post 5) / Active911 Dispatch Received');
      return;
    }

    if (Array.isArray(data.responders) && state.cadAlert) {
      const incidentKey = getIncidentMatchKey(state.cadAlert);
      mergeServerResponders(data.responders, incidentKey);
      renderCadBanner();
    }
  } catch {
    updateFeedIndicator(false);
  }
}

function startPolling() {
  clearInterval(state.pollTimer);
  if (state.gasUrl) {
    pollGasEndpoint();
    state.pollTimer = setInterval(pollGasEndpoint, 7000);
  } else {
    updateFeedIndicator(false);
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '';
  }
}

function syncNotorietyModal() {
  const msg = buildNotorietyMessage();
  els.notorietyMessageInput.value = msg;
  els.notorietySmsLink.href = buildGroupSmsHref(COMMAND_STAFF.map(c => c.phone), msg);
}

els.themeModeGroup?.querySelectorAll('button[data-theme-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.themeMode;
    if (!['auto', 'dark', 'light'].includes(mode)) return;
    state.themeMode = mode;
    localStorage.setItem(STORAGE_KEYS.THEME_MODE, mode);
    if (mode === 'auto') {
      refreshLocationCoords();
    }
    syncThemeMode();
    showToast(`Theme set to ${mode.toUpperCase()}`);
  });
});

els.swVersionBadge?.addEventListener('click', async () => {
  if (!state.swRegistration) {
    showToast(`App ${APP_VERSION} running`);
    return;
  }
  if (state.swRegistration.waiting) {
    state.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
    window.location.reload();
    return;
  }
  try {
    await state.swRegistration.update();
    showToast(`Checked for updates (${APP_VERSION})`);
  } catch {
    showToast(`Offline — ${APP_VERSION}`);
  }
});

els.notorietyBtn?.addEventListener('click', () => {
  syncNotorietyModal();
  els.notorietyModal?.classList.remove('hidden');
});

els.closeNotorietyModalBtn?.addEventListener('click', () => {
  els.notorietyModal?.classList.add('hidden');
});

els.notorietyMessageInput?.addEventListener('input', () => {
  const msg = els.notorietyMessageInput.value.trim() || buildNotorietyMessage();
  els.notorietySmsLink.href = buildGroupSmsHref(COMMAND_STAFF.map(c => c.phone), msg);
});

els.copyNotorietyBtn?.addEventListener('click', async () => {
  const numbers = COMMAND_STAFF.map(c => `${c.name}: ${c.phone}`).join('\n');
  const payload = `${els.notorietyMessageInput.value.trim()}\n\n${numbers}`;
  try {
    await navigator.clipboard.writeText(payload);
    showToast('Command staff numbers & message copied');
  } catch {
    showToast('Copy failed — select text manually');
  }
});

els.searchInput?.addEventListener('input', e => {
  state.searchQuery = e.target.value;
  renderSelectorGrid();
});

els.categoryPills?.querySelectorAll('button[data-cat]').forEach(btn => {
  btn.addEventListener('click', () => {
    state.categoryFilter = btn.dataset.cat;
    els.categoryPills.querySelectorAll('button[data-cat]').forEach(b => {
      const isAct = b.dataset.cat === state.categoryFilter;
      b.className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${
        isAct ? 'bg-red-600 text-white' : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
      }`;
    });
    renderSelectorGrid();
  });
});

els.resetChecksBtn?.addEventListener('click', () => {
  state.checkedItems = {};
  localStorage.removeItem(STORAGE_KEYS.CHECKS);
  renderActiveCard();
  showToast('All checklist items cleared');
});

els.shareAppBtn?.addEventListener('click', () => {
  els.shareUrlInput.value = SHARE_APP_URL;
  els.smsShareLink.href = buildSmsShareHref(SHARE_APP_URL);
  renderShareQr(els.shareQrBox, SHARE_APP_URL);
  if (navigator.share) {
    els.nativeShareBtn?.classList.remove('hidden');
  }
  els.shareModal?.classList.remove('hidden');
});

els.closeShareModalBtn?.addEventListener('click', () => {
  els.shareModal?.classList.add('hidden');
});

els.copyShareUrlBtn?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(SHARE_APP_URL);
    showToast('GitHub Pages URL copied');
  } catch {
    showToast(SHARE_APP_URL);
  }
});

els.nativeShareBtn?.addEventListener('click', async () => {
  try {
    await navigator.share({
      title: 'LJVFR Watchtower',
      text: 'Lake Jericho VFD tactical QRH & dispatch PWA',
      url: SHARE_APP_URL
    });
  } catch {
    // User dismissed share sheet
  }
});

els.cadSetupBtn?.addEventListener('click', () => {
  els.webhookUrlInput.value = state.gasUrl;
  syncThemeMode();
  els.cadModal.classList.remove('hidden');
});

els.closeCadModalBtn?.addEventListener('click', () => {
  els.cadModal.classList.add('hidden');
});

els.saveWebhookBtn?.addEventListener('click', () => {
  const entered = els.webhookUrlInput.value.trim();
  if (entered && entered !== DEFAULT_GAS_URL) {
    localStorage.setItem(STORAGE_KEYS.GAS_URL, entered);
    state.gasUrl = entered;
  } else {
    localStorage.removeItem(STORAGE_KEYS.GAS_URL);
    state.gasUrl = DEFAULT_GAS_URL;
  }
  startPolling();
  els.cadModal.classList.add('hidden');
  showToast('Google Apps Script Feed Connected');
});

els.testCadBtn?.addEventListener('click', () => {
  applyIncomingCad({
    id: '2026-407454',
    type: 'ACCIDENT - WITH INJURIES',
    address: '1025 Pendleton Rd',
    place: 'United States Postal Service',
    city: 'Pendleton',
    cross_street: '',
    notes: '00:24:25 new units: 05HSO111 05CFFD 05LJFD 05LJ6603 05LJ6635 05LJ6691 // AMBULANCE VS HONDA // 05LJ6635 | EXTRICATION COMPLETE',
    units: '6603, 6635, 6691',
    lat: '38.46363600',
    lon: '-85.30556230'
  }, 'Simulated Campbellsburg (Post 5) Dispatch', { isSimulated: true });
  els.cadModal.classList.add('hidden');
  showToast('Loaded sample Campbellsburg (Post 5) dispatch');
});

els.clearCadBtn?.addEventListener('click', () => {
  const sig = getCadSignature(state.cadAlert);
  if (sig && !state.cadAlert?.isSimulated) {
    state.dismissedCadSig = sig;
    localStorage.setItem(STORAGE_KEYS.DISMISSED_CAD, sig);
  }
  state.cadAlert = null;
  state.responders = [];
  state.localResponderOverrides = {};
  localStorage.removeItem(STORAGE_KEYS.LAST_CAD);
  localStorage.removeItem(STORAGE_KEYS.RESPONDERS_CACHE);
  renderCadBanner();
  els.cadModal.classList.add('hidden');
  showToast('Active CAD banner cleared');
});

(function init() {
  startThemeScheduler();

  const urlCad = parseCadFromUrl();
  if (urlCad) {
    applyIncomingCad(urlCad, 'Active911 Direct URL');
  } else {
    const savedCad = safeJsonParse(localStorage.getItem(STORAGE_KEYS.LAST_CAD), null);
    if (savedCad && (savedCad.callType || savedCad.address || savedCad.notes)) {
      state.cadAlert = normalizeCadPayload(savedCad);
      restoreCachedResponders(getIncidentMatchKey(state.cadAlert));
      const matched = matchCardFromCallType(
        state.cadAlert.callType,
        `${state.cadAlert.notes || ''} ${state.cadAlert.units || ''}`
      );
      if (matched) state.selectedCardId = matched.id;
    }
    renderCadBanner();
    renderSelectorGrid();
    renderActiveCard();
  }

  startPolling();
  initServiceWorker();
})();
