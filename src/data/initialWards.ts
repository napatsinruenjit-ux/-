import { PatientHandover, ShiftSignOffRecord, Ward } from '../types/handover';

export const INITIAL_WARDS: Ward[] = [
  { id: 'med-1', name: 'หอผู้ป่วยอายุรกรรมชาย 1', code: 'MED-M1', totalBeds: 18 },
  { id: 'icu-surg', name: 'หอผู้ป่วยวิกฤตศัลยกรรม', code: 'ICU-S1', totalBeds: 8 },
  { id: 'med-2', name: 'หอผู้ป่วยอายุรกรรมหญิง 2', code: 'MED-F2', totalBeds: 18 },
];

export const INITIAL_PATIENTS: PatientHandover[] = [
  {
    id: 'pt-101',
    wardId: 'med-1',
    bedNumber: '101',
    hn: '67-041928',
    name: 'นายสมชาย รัตนกิจ',
    age: 68,
    gender: 'ชาย',
    admitDate: '11 ธ.ค. 2569',
    attendingDoctor: 'นพ.ธีรพงษ์ วัฒนากูล',
    diagnosis: 'Acute Decompensated Heart Failure (ADHF) c̄ Pneumonia',
    acuity: 'critical',
    allergies: 'แพ้ยา Penicillin (ผื่นลมพิษ)',
    precautions: ['เฝ้าระวัง Fluid Overload', 'Record I/O q 4 hr', 'O2 Monitor'],
    vitals: {
      bt: '37.4',
      pr: '104',
      rr: '24',
      bp: '102/64',
      spo2: '94',
      o2Support: 'O2 Mask with Bag 8 LPM',
      gcs: 'E4V5M6',
      painScore: '2',
      recordedAt: '15:30',
    },
    sbar: {
      situation:
        'ผู้ป่วยชาย 68 ปี Admit ด้วยหอบเหนื่อย นอนราบไม่ได้ รับ Furosemide IV drip และปรับ O2 เป็น Mask c̄ bag 8 LPM เพื่อคง SpO2 > 94%',
      background:
        'โรคประจำตัว HT, DM type 2, CHF (EF 32%) รับยา Lasix 40 mg IV q 8 hr ร่วมกับ Ceftriaxone 2 g IV OD (Day 2)',
      assessment:
        'ฟังปอดมี Fine crepitation both lower lungs, บวมกดบุ๋มที่ขา 2+ ทั้งสองข้าง ปัสสาวะออกเวรเช้า 480 ml (Balance +120 ml) BP แนวโน้มลดลงเล็กน้อยแต่ยัง Mean > 70 mmHg',
      recommendation:
        'ติดตาม V/S และ SpO2 q 1–2 hr, ตามผล Electrolyte รอบเย็น (K+ เดิม 3.4 mEq/L) หาก BP < 90/60 mmHg หรือปัสสาวะ < 30 ml/hr รายงานแพทย์ทันที',
    },
    tasks: [
      { id: 't-101-1', title: 'ตามผล Serum Electrolyte (K+, Cr) รอบ 16:30 น.', dueTime: '16:30', priority: 'stat', completed: false },
      { id: 't-101-2', title: 'ให้ Lasix 40 mg IV push (Dose ถัดไป)', dueTime: '18:00', priority: 'routine', completed: false },
      { id: 't-101-3', title: 'ชั่งน้ำหนักผู้ป่วยเช้าพรุ่งนี้ก่อนอาหาร', dueTime: '06:00', priority: 'routine', completed: false },
    ],
    handedOver: false,
    updatedAt: '15:40',
  },
  {
    id: 'pt-102',
    wardId: 'med-1',
    bedNumber: '102',
    hn: '67-038814',
    name: 'นายวิชัย บุญประเสริฐ',
    age: 54,
    gender: 'ชาย',
    admitDate: '12 ธ.ค. 2569',
    attendingDoctor: 'พญ.กมลชนก ศรีสุวรรณ',
    diagnosis: 'Upper GI Bleeding (Post-EGD) c̄ Anemia',
    acuity: 'watch',
    allergies: 'ไม่พบประวัติแพ้ยา',
    precautions: ['NPO ยกเว้นยา', 'Fall Risk', 'Check Stool'],
    vitals: {
      bt: '36.8',
      pr: '88',
      rr: '18',
      bp: '116/72',
      spo2: '98',
      o2Support: 'Room Air',
      gcs: 'E4V5M6',
      painScore: '1',
      recordedAt: '15:00',
    },
    sbar: {
      situation:
        'ผู้ป่วยอาเจียนเป็นเลือดและถ่ายดำก่อนมา รพ. 1 วัน หลังทำ EGD ช่วงสายพบ Gastric ulcer Forrest IIb ได้รับการฉีด Adrenaline และ Hemoclip แล้ว',
      background:
        'ประวัติปวดเข่า ซื้อยาแก้ปวดกลุ่ม NSAIDs ทานเองต่อเนื่อง 3 เดือน, Hb แรกรับ 7.8 g/dL ให้ PRC 1 unit จบไปแล้วเวลา 13:30 น.',
      assessment:
        'หลังให้เลือดไม่มีไข้ ไม่หนาวสั่น ถ่ายอุจจาระดำอีก 1 ครั้งเวลา 14:00 น. ปริมาณน้อยลง ไม่มีหน้ามืดใจสั่น',
      recommendation:
        'ยังคง NPO ต่อตามแผนแพทย์, ให้ Omeprazole IV drip 8 mg/hr ต่อเนื่อง 72 ชม. และส่งตรวจ CBC (Hct) ซ้ำเวลา 20:00 น.',
    },
    tasks: [
      { id: 't-102-1', title: 'เจาะ CBC / Hct repeat หลังให้ PRC', dueTime: '20:00', priority: 'stat', completed: false },
      { id: 't-102-2', title: 'ตรวจสอบ IV fluid NSS 1000 ml + KCl 20 mEq rate 80 ml/hr', dueTime: '17:00', priority: 'routine', completed: true },
    ],
    handedOver: true,
    updatedAt: '15:25',
  },
  {
    id: 'pt-103',
    wardId: 'med-1',
    bedNumber: '103',
    hn: '67-052019',
    name: 'นายประเสริฐ มณีวงศ์',
    age: 42,
    gender: 'ชาย',
    admitDate: '13 ธ.ค. 2569',
    attendingDoctor: 'นพ.ธีรพงษ์ วัฒนากูล',
    diagnosis: 'Diabetic Ketoacidosis (DKA) — Transition Phase',
    acuity: 'watch',
    allergies: 'ไม่พบประวัติแพ้ยา',
    precautions: ['DTX q 2 hr', 'Record I/O'],
    vitals: {
      bt: '37.0',
      pr: '84',
      rr: '20',
      bp: '124/78',
      spo2: '99',
      o2Support: 'Room Air',
      gcs: 'E4V5M6',
      painScore: '0',
      recordedAt: '15:15',
    },
    sbar: {
      situation:
        'DKA ระยะฟื้นตัว ปิด Anion gap ได้แล้วและเริ่มเปลี่ยนจาก RI IV drip มาเป็น SC insulin ก่อนอาหารมื้อเย็นวันนี้',
      background:
        'DM type 1 ขาดยา 4 วัน แรกรับ DTX 482 mg/dL, pH 7.18 หลังให้ NSS และ RI drip อาการดีขึ้น ทานอาหารอ่อนได้บางส่วน',
      assessment:
        'DTX ล่าสุดเวลา 15:00 น. = 168 mg/dL รู้สึกตัวดี ถามตอบรู้เรื่อง ไม่มีอาการคลื่นไส้อาเจียน',
      recommendation:
        'เจาะ DTX ก่อนอาหารเย็น 16:30 น. และให้ Mixtard 18 units SC ตาม Order, ระวัง Hypoglycemia ช่วงดึก',
    },
    tasks: [
      { id: 't-103-1', title: 'เจาะ DTX Pre-meal และฉีด Mixtard 18 units SC', dueTime: '16:30', priority: 'stat', completed: false },
      { id: 't-103-2', title: 'Off RI IV drip หลังฉีด SC insulin 1 ชม.', dueTime: '17:30', priority: 'routine', completed: false },
    ],
    handedOver: false,
    updatedAt: '15:35',
  },
  {
    id: 'pt-104',
    wardId: 'med-1',
    bedNumber: '104',
    hn: '67-019442',
    name: 'นายอำนาจ ศิริวัฒน์',
    age: 61,
    gender: 'ชาย',
    admitDate: '10 ธ.ค. 2569',
    attendingDoctor: 'พญ.กมลชนก ศรีสุวรรณ',
    diagnosis: 'Cellulitis Right Leg (Improving)',
    acuity: 'stable',
    allergies: 'แพ้ยา Sulfa (Stevens-Johnson Risk)',
    precautions: ['Elevate Right Leg', 'Mark Border'],
    vitals: {
      bt: '36.7',
      pr: '76',
      rr: '18',
      bp: '128/80',
      spo2: '99',
      o2Support: 'Room Air',
      gcs: 'E4V5M6',
      painScore: '2',
      recordedAt: '14:45',
    },
    sbar: {
      situation:
        'ขาขวาบวมแดงลดลง ขอบเขตผื่นแดงไม่ลามเกินเส้นที่ขีดไว้ ไม่มีไข้ต่อเนื่อง 24 ชม.',
      background:
        'ได้รับ Clindamycin 600 mg IV q 8 hr (Day 4) และทำแผล NSS dressing OD แพทย์เตรียมพิจารณาเปลี่ยนเป็นยาเม็ดกลับบ้านพรุ่งนี้',
      assessment:
        'สัญญาณชีพปกติ เดินเข้าห้องน้ำได้เอง ปวดบริเวณขาน้อยลง (Pain score 2/10)',
      recommendation:
        'ให้ยาปฏิชีวนะทางหลอดเลือดดำต่อจนครบเวร และประเมินขอบเขตผื่นแดงซ้ำเวลา 20:00 น.',
    },
    tasks: [
      { id: 't-104-1', title: 'ให้ Clindamycin 600 mg IV drip', dueTime: '20:00', priority: 'routine', completed: false },
    ],
    handedOver: true,
    updatedAt: '14:55',
  },
  {
    id: 'pt-105',
    wardId: 'med-1',
    bedNumber: '105',
    hn: '67-049301',
    name: 'นายบุญมี แก้วสว่าง',
    age: 74,
    gender: 'ชาย',
    admitDate: '12 ธ.ค. 2569',
    attendingDoctor: 'นพ.ธีรพงษ์ วัฒนากูล',
    diagnosis: 'Acute Kidney Injury (Prerenal) c̄ Urinary Retention',
    acuity: 'stable',
    allergies: 'ไม่พบประวัติแพ้ยา',
    precautions: ['Foley Catheter Care', 'Fall Risk', 'Record I/O'],
    vitals: {
      bt: '36.9',
      pr: '78',
      rr: '18',
      bp: '134/82',
      spo2: '97',
      o2Support: 'Room Air',
      gcs: 'E4V5M6',
      painScore: '1',
      recordedAt: '15:00',
    },
    sbar: {
      situation:
        'ใส่สายสวนปัสสาวะ Foley catheter เพื่อระบายปัสสาวะคั่ง ค่า Cr ลดลงจาก 3.8 เหลือ 2.4 mg/dL',
      background:
        'BPH ไม่ได้ติดตามการรักษา ทานน้ำน้อย มีอาการซึมเล็กน้อยแรกรับ ปัจจุบันรู้ตัวดีขึ้นหลังได้รับ IV hydration',
      assessment:
        'ปัสสาวะสีเหลืองใส ออกสม่ำเสมอ 60–80 ml/hr ไม่มีตะกอนหรือเลือดปน สายไม่หักพับ',
      recommendation:
        'ดูแลความสะอาดสาย Foley และบันทึก I/O ต่อเวร, ส่งตรวจ BUN/Cr เช้าวันพรุ่งนี้',
    },
    tasks: [
      { id: 't-105-1', title: 'สรุปยอด I/O ประจำเวรบ่าย 23:30 น.', dueTime: '23:30', priority: 'routine', completed: false },
    ],
    handedOver: false,
    updatedAt: '15:10',
  },
  {
    id: 'pt-icu-01',
    wardId: 'icu-surg',
    bedNumber: 'ICU-01',
    hn: '67-053108',
    name: 'นายกิตติพงษ์ จันทร์เพ็ญ',
    age: 49,
    gender: 'ชาย',
    admitDate: '13 ธ.ค. 2569',
    attendingDoctor: 'นพ.อรรถพล เลิศวิไล',
    diagnosis: 'Post-op Craniotomy for Acute Subdural Hematoma (Day 1)',
    acuity: 'critical',
    allergies: 'ไม่พบประวัติแพ้ยา',
    precautions: ['Neuro Sign q 1 hr', 'Head Elevate 30°', 'On Ventilator', 'Restraint Protocol'],
    vitals: {
      bt: '37.8',
      pr: '96',
      rr: '16',
      bp: '138/84',
      spo2: '99',
      o2Support: 'ETT No.7.5 + PCV FiO2 0.4 PEEP 5',
      gcs: 'E2VTM5',
      painScore: '0',
      recordedAt: '15:45',
    },
    sbar: {
      situation:
        'หลังผ่าตัด Craniotomy เอาก้อนเลือดคั่งออกเมื่อ 09:00 น. On ETT + Ventilator และสาย Radivac drain 1 เส้น',
      background:
        'ประสบอุบัติเหตุจราจร CT Brain พบ Right Acute SDH หนา 1.2 cm, Midline shift 6 mm ไม่มีโรคประจำตัวเดิม',
      assessment:
        'Pupils 3 mm RTL both eyes, ขยับแขนขาซ้ายอ่อนแรงเล็กน้อย (Motor Gr 3/5), Radivac drain ออกสีแดงจาง 45 ml ใน 6 ชม.',
      recommendation:
        'เฝ้าระวัง Neuro sign q 1 hr, รักษา SBP 120–150 mmHg, ยกหัวสูง 30 องศา และระวังค่า Na+ สูงจาก Mannitol',
    },
    tasks: [
      { id: 't-icu-1', title: 'ประเมิน Neuro sign & Pupil reflex ทุก 1 ชม.', dueTime: '16:00', priority: 'stat', completed: false },
      { id: 't-icu-2', title: 'ดูดเสมหะ Closed suction และทำ Oral care', dueTime: '17:00', priority: 'routine', completed: false },
      { id: 't-icu-3', title: 'ให้ Levetiracetam 500 mg IV q 12 hr', dueTime: '20:00', priority: 'routine', completed: false },
    ],
    handedOver: false,
    updatedAt: '15:48',
  },
  {
    id: 'pt-icu-02',
    wardId: 'icu-surg',
    bedNumber: 'ICU-02',
    hn: '67-048220',
    name: 'นางสุภาพร วงศ์ไพบูลย์',
    age: 63,
    gender: 'หญิง',
    admitDate: '12 ธ.ค. 2569',
    attendingDoctor: 'นพ.อรรถพล เลิศวิไล',
    diagnosis: 'Septic Shock from Perforated Appendicitis (Post-Exploratory Laparotomy)',
    acuity: 'critical',
    allergies: 'แพ้ยา Aspirin (หายใจลำบาก)',
    precautions: ['Levophed Drip', 'Central Line Care', 'Strict I/O q 1 hr'],
    vitals: {
      bt: '38.3',
      pr: '112',
      rr: '20',
      bp: '98/60',
      spo2: '97',
      o2Support: 'ETT + SIMV FiO2 0.45',
      gcs: 'E3VTM6',
      painScore: '3',
      recordedAt: '15:40',
    },
    sbar: {
      situation:
        'ผู้ป่วย Septic shock หลังผ่าตัดช่องท้อง ยังต้องพึ่งยา Norepinephrine (Levophed) 0.12 mcg/kg/min เพื่อคง MAP ≥ 65 mmHg',
      background:
        'ได้รับ Meropenem 1 g IV q 8 hr ร่วมกับ Metronidazole, ผล Hemoculture กำลังรอเพาะเชื้อ',
      assessment:
        'มีไข้ 38.3°C ปัสสาวะออกชั่วโมงละ 35–40 ml แผลหน้าท้องแห้งดีไม่ซึม, Lactate ลดจาก 4.6 เหลือ 2.3 mmol/L',
      recommendation:
        'Titrate Levophed เพื่อคง MAP 65–75 mmHg ห้ามหยุดยาทันที, ให้ Paracetamol IV เมื่อไข้ > 38.0°C และตามผล Lab lactate 18:00 น.',
    },
    tasks: [
      { id: 't-icu-2-1', title: 'เจาะ Arterial Lactate & ABG ซ้ำ', dueTime: '18:00', priority: 'stat', completed: false },
      { id: 't-icu-2-2', title: 'เตรียมเปลี่ยนขวด Levophed 4 mg in D5W 100 ml สำรอง', dueTime: '17:30', priority: 'stat', completed: false },
    ],
    handedOver: false,
    updatedAt: '15:42',
  },
  {
    id: 'pt-icu-03',
    wardId: 'icu-surg',
    bedNumber: 'ICU-03',
    hn: '67-051094',
    name: 'นายธนกฤต แสนสุข',
    age: 35,
    gender: 'ชาย',
    admitDate: '11 ธ.ค. 2569',
    attendingDoctor: 'พญ.ปิยะนุช ดำรงค์',
    diagnosis: 'Right Hemopneumothorax c̄ ICD (Day 2)',
    acuity: 'watch',
    allergies: 'ไม่พบประวัติแพ้ยา',
    precautions: ['ICD Care / Check Air Leak', 'Pain Control'],
    vitals: {
      bt: '37.1',
      pr: '86',
      rr: '20',
      bp: '122/76',
      spo2: '98',
      o2Support: 'Nasal Cannula 3 LPM',
      gcs: 'E4V5M6',
      painScore: '3',
      recordedAt: '15:20',
    },
    sbar: {
      situation:
        'ใส่ท่อระบายทรวงอก (ICD) ด้านขวาต่อลงขวดสุญญากาศ อาการหายใจเหนื่อยลดลงมาก รอประเมินถอดสายพรุ่งนี้',
      background:
        'ถูกกระแทกหน้าอกขวา ซี่โครงซี่ที่ 5–6 หัก ไม่มีเลือดออกเพิ่มในช่องท้อง',
      assessment:
        'น้ำในขวด ICD ขยับตามการหายใจดี ไม่มี Air leak, ปริมาณเลือดออกในเวรเช้า 30 ml สีซีดจาง',
      recommendation:
        'กระตุ้น Triflow exercise, ระวังสาย ICD หักพับขณะพลิกตะแคงตัว และประสานส่ง CXR portable เช้าพรุ่งนี้',
    },
    tasks: [
      { id: 't-icu-3-1', title: 'ให้ Morphine 3 mg IV PRN ถ้า Pain ≥ 6', dueTime: 'PRN', priority: 'routine', completed: false },
    ],
    handedOver: true,
    updatedAt: '15:22',
  },
  {
    id: 'pt-201',
    wardId: 'med-2',
    bedNumber: '201',
    hn: '67-053012',
    name: 'นางมาลี เจริญสุข',
    age: 71,
    gender: 'หญิง',
    admitDate: '13 ธ.ค. 2569',
    attendingDoctor: 'นพ.ธีรพงษ์ วัฒนากูล',
    diagnosis: 'Acute Ischemic Stroke (Post-rtPA 12 hr)',
    acuity: 'critical',
    allergies: 'ไม่พบประวัติแพ้ยา',
    precautions: ['Post-rtPA Protocol', 'No IM / NG / Foley 24 hr', 'Swallowing Screen'],
    vitals: {
      bt: '36.8',
      pr: '80',
      rr: '18',
      bp: '148/86',
      spo2: '98',
      o2Support: 'Room Air',
      gcs: 'E4V4M6',
      painScore: '0',
      recordedAt: '15:30',
    },
    sbar: {
      situation:
        'ได้รับยาละลายลิ่มเลือด rt-PA ครบเมื่อ 04:00 น. ขณะนี้อยู่ในช่วงเฝ้าระวังเลือดออกในสมอง 24 ชั่วโมงแรก',
      background:
        'มาด้วยแขนขาซ้ายอ่อนแรงเฉียบพลัน พูดไม่ชัด (NIHSS แรกรับ 11 → หลังยา 6) มีประวัติ AF ทานยาไม่สม่ำเสมอ',
      assessment:
        'พูดสื่อสารสั้นๆ ได้มากขึ้น แขนซ้ายยกต้านแรงได้เล็กน้อย ไม่มีปวดศีรษะรุนแรงหรืออาเจียน ความดันคุมได้ต่ำกว่า 180/105 mmHg',
      recommendation:
        'วัด BP และ Neuro sign q 1 hr จนครบ 24 ชม., ห้ามเจาะเลือด/ฉีดยาเข้ากล้ามโดยไม่จำเป็น และส่ง CT Brain repeat เวลา 04:00 น.',
    },
    tasks: [
      { id: 't-201-1', title: 'ประเมิน NIHSS & BP Post-rtPA ทุก 1 ชม.', dueTime: '16:00', priority: 'stat', completed: false },
      { id: 't-201-2', title: 'ประสานส่ง CT Brain Non-contrast ครบ 24 ชม.', dueTime: '04:00', priority: 'stat', completed: false },
    ],
    handedOver: false,
    updatedAt: '15:38',
  },
  {
    id: 'pt-202',
    wardId: 'med-2',
    bedNumber: '202',
    hn: '67-050883',
    name: 'น.ส.ณัฐธิดา พรหมมา',
    age: 26,
    gender: 'หญิง',
    admitDate: '12 ธ.ค. 2569',
    attendingDoctor: 'พญ.กมลชนก ศรีสุวรรณ',
    diagnosis: 'Dengue Hemorrhagic Fever (Critical Phase)',
    acuity: 'watch',
    allergies: 'ไม่พบประวัติแพ้ยา',
    precautions: ['Hct q 6 hr', 'Bleeding Precaution', 'Record I/O'],
    vitals: {
      bt: '37.2',
      pr: '92',
      rr: '20',
      bp: '104/74',
      spo2: '99',
      o2Support: 'Room Air',
      gcs: 'E4V5M6',
      painScore: '1',
      recordedAt: '15:00',
    },
    sbar: {
      situation:
        'ไข้เริ่มลงเข้าสู่ระยะวิกฤต (Critical phase) วันนี้ Pulse pressure แคบลงเล็กน้อย (30 mmHg) ต้องเฝ้าระวัง Plasma leakage',
      background:
        'ไข้สูง 4 วัน เกล็ดเลือดล่าสุด 52,000 /cu.mm, Hct 43% (Baseline 37%) ได้รับ 0.9% NSS rate 80 ml/hr',
      assessment:
        'ปวดท้องใต้ชายโครงขวาเล็กน้อย ปลายมือเท้าอุ่นดี Capillary refill < 2 sec ไม่มีเลือดออกตามไรฟัน',
      recommendation:
        'เจาะ Hct ซ้ำทุก 6 ชม. เฝ้าระวัง Pulse pressure < 20 mmHg หรือปัสสาวะออกน้อย รายงานแพทย์ปรับ IV ทันที',
    },
    tasks: [
      { id: 't-202-1', title: 'เจาะ Capillary Hct รอบ 18:00 น.', dueTime: '18:00', priority: 'stat', completed: false },
    ],
    handedOver: false,
    updatedAt: '15:18',
  },
];

export const INITIAL_HISTORY: ShiftSignOffRecord[] = [
  {
    id: 'log-20261213-morning',
    wardId: 'med-1',
    wardName: 'หอผู้ป่วยอายุรกรรมชาย 1',
    shift: 'morning',
    shiftDate: '2026-12-13',
    outgoingNurse: 'พว.อรุณี สว่างจิตต์',
    incomingNurse: 'พว.ศิริพร ทองคำ',
    totalPatients: 5,
    reviewedPatients: 5,
    criticalCount: 1,
    watchCount: 2,
    stableCount: 2,
    pendingTasksCount: 4,
    wardNotes: 'ตู้ยาฉุกเฉินและยาเสพติด (Morphine / Pethidine) ตรวจนับครบถ้วนตามบัญชี เครื่อง Monitor เตียง 101 ใช้งานปกติ',
    narcoticsChecked: true,
    crashCartChecked: true,
    signedAt: '08:12',
    patientSnapshots: [
      { bedNumber: '101', hn: '67-041928', name: 'นายสมชาย รัตนกิจ', diagnosis: 'ADHF c̄ Pneumonia', acuity: 'critical', bp: '108/68', pr: '100', spo2: '93', pendingTasks: 2 },
      { bedNumber: '102', hn: '67-038814', name: 'นายวิชัย บุญประเสริฐ', diagnosis: 'Upper GI Bleeding', acuity: 'watch', bp: '112/70', pr: '92', spo2: '98', pendingTasks: 1 },
      { bedNumber: '103', hn: '67-052019', name: 'นายประเสริฐ มณีวงศ์', diagnosis: 'DKA Recovery', acuity: 'watch', bp: '120/76', pr: '88', spo2: '99', pendingTasks: 1 },
      { bedNumber: '104', hn: '67-019442', name: 'นายอำนาจ ศิริวัฒน์', diagnosis: 'Cellulitis Right Leg', acuity: 'stable', bp: '130/80', pr: '74', spo2: '99', pendingTasks: 0 },
      { bedNumber: '105', hn: '67-049301', name: 'นายบุญมี แก้วสว่าง', diagnosis: 'AKI / Urinary Retention', acuity: 'stable', bp: '132/80', pr: '78', spo2: '97', pendingTasks: 0 },
    ],
  },
];
