import {
  ACUITY_META,
  PatientHandover,
  SHIFT_LABELS,
  ShiftSessionMeta,
  ShiftSignOffRecord,
  Ward,
} from '../types/handover';
import { INITIAL_HISTORY, INITIAL_PATIENTS, INITIAL_WARDS } from '../data/initialWards';

const STORAGE_KEYS = {
  WARDS: 'wardshift_wards_v1',
  PATIENTS: 'wardshift_patients_v1',
  SESSION: 'wardshift_session_v1',
  HISTORY: 'wardshift_history_v1',
};

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultSession(): ShiftSessionMeta {
  return {
    wardId: 'med-1',
    shift: 'afternoon',
    shiftDate: getTodayIsoDate(),
    outgoingNurse: 'พว.ศิริพร ทองคำ',
    incomingNurse: 'พว.นฤมล แสงใส',
    wardNotes: '',
    narcoticsChecked: true,
    crashCartChecked: true,
  };
}

export function loadWards(): Ward[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WARDS);
    if (!raw) return INITIAL_WARDS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_WARDS;
  } catch {
    return INITIAL_WARDS;
  }
}

export function saveWards(wards: Ward[]): void {
  localStorage.setItem(STORAGE_KEYS.WARDS, JSON.stringify(wards));
}

export function loadPatients(): PatientHandover[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PATIENTS);
    if (!raw) return INITIAL_PATIENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_PATIENTS;
  } catch {
    return INITIAL_PATIENTS;
  }
}

export function savePatients(patients: PatientHandover[]): void {
  localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
}

export function loadSession(): ShiftSessionMeta {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return getDefaultSession();
    const parsed = JSON.parse(raw);
    return { ...getDefaultSession(), ...parsed };
  } catch {
    return getDefaultSession();
  }
}

export function saveSession(session: ShiftSessionMeta): void {
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
}

export function loadHistory(): ShiftSignOffRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) return INITIAL_HISTORY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_HISTORY;
  } catch {
    return INITIAL_HISTORY;
  }
}

export function saveHistory(history: ShiftSignOffRecord[]): void {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
}

export function resetAllDemoData(): {
  wards: Ward[];
  patients: PatientHandover[];
  session: ShiftSessionMeta;
  history: ShiftSignOffRecord[];
} {
  const session = getDefaultSession();
  saveWards(INITIAL_WARDS);
  savePatients(INITIAL_PATIENTS);
  saveSession(session);
  saveHistory(INITIAL_HISTORY);
  return {
    wards: INITIAL_WARDS,
    patients: INITIAL_PATIENTS,
    session,
    history: INITIAL_HISTORY,
  };
}

export function formatCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function formatThaiDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts.map(Number);
  const thaiMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ];
  const mLabel = thaiMonths[(month - 1) % 12] || '';
  return `${day} ${mLabel} ${year + 543}`;
}

export function buildWardSummaryText(
  ward: Ward,
  session: ShiftSessionMeta,
  patients: PatientHandover[]
): string {
  const shiftInfo = SHIFT_LABELS[session.shift];
  const lines: string[] = [
    `รายงานส่งเวรหอผู้ป่วย: ${ward.name} (${ward.code})`,
    `วันที่: ${formatThaiDate(session.shiftDate)} | กะ: ${shiftInfo.label} (${shiftInfo.timeRange})`,
    `ผู้ส่งเวร: ${session.outgoingNurse || '-'} -> ผู้รับเวร: ${session.incomingNurse || '-'}`,
    `ผู้ป่วยทั้งหมด: ${patients.length} ราย | ตรวจนับยาเสพติด: ${session.narcoticsChecked ? 'ครบถ้วน' : 'ยังไม่ตรวจ'} | รถฉุกเฉิน: ${session.crashCartChecked ? 'พร้อมใช้' : 'ยังไม่ตรวจ'}`,
    '------------------------------------------------------------',
  ];

  patients.forEach((p) => {
    const pending = p.tasks.filter((t) => !t.completed);
    lines.push(
      `[เตียง ${p.bedNumber}] ${p.name} (${p.age} ปี) HN: ${p.hn} | ${ACUITY_META[p.acuity].shortLabel}`,
      `Dx: ${p.diagnosis}`,
      `V/S (${p.vitals.recordedAt}): BT ${p.vitals.bt}°C, PR ${p.vitals.pr}, RR ${p.vitals.rr}, BP ${p.vitals.bp}, SpO2 ${p.vitals.spo2}% (${p.vitals.o2Support})`,
      `S: ${p.sbar.situation}`,
      `B: ${p.sbar.background}`,
      `A: ${p.sbar.assessment}`,
      `R: ${p.sbar.recommendation}`,
      pending.length > 0
        ? `งานค้าง (${pending.length}): ${pending.map((t) => `${t.title} (${t.dueTime})`).join('; ')}`
        : `งานค้าง: ไม่มี`,
      ''
    );
  });

  if (session.wardNotes.trim()) {
    lines.push(`บันทึกทั่วไปประจำหอผู้ป่วย: ${session.wardNotes.trim()}`);
  }

  return lines.join('\n');
}
