export type ShiftType = 'morning' | 'afternoon' | 'night';

export type AcuityLevel = 'critical' | 'watch' | 'stable';

export type Gender = 'ชาย' | 'หญิง';

export interface VitalSigns {
  bt: string; // Body Temp (°C)
  pr: string; // Pulse Rate (/min)
  rr: string; // Respiratory Rate (/min)
  bp: string; // Blood Pressure (mmHg, e.g. 120/80)
  spo2: string; // SpO2 (%)
  o2Support: string; // e.g. Room Air, Nasal Cannula 3 LPM, ETT + Ventilator
  gcs: string; // e.g. E4V5M6
  painScore: string; // 0-10
  recordedAt: string; // HH:mm
}

export interface SbarNote {
  situation: string;
  background: string;
  assessment: string;
  recommendation: string;
}

export interface ShiftTask {
  id: string;
  title: string;
  dueTime: string;
  priority: 'stat' | 'routine';
  completed: boolean;
}

export interface PatientHandover {
  id: string;
  wardId: string;
  bedNumber: string;
  hn: string;
  name: string;
  age: number;
  gender: Gender;
  admitDate: string;
  attendingDoctor: string;
  diagnosis: string;
  acuity: AcuityLevel;
  allergies: string;
  precautions: string[];
  vitals: VitalSigns;
  sbar: SbarNote;
  tasks: ShiftTask[];
  handedOver: boolean;
  updatedAt: string;
}

export interface Ward {
  id: string;
  name: string;
  code: string;
  totalBeds: number;
}

export interface ShiftSessionMeta {
  wardId: string;
  shift: ShiftType;
  shiftDate: string;
  outgoingNurse: string;
  incomingNurse: string;
  wardNotes: string;
  narcoticsChecked: boolean;
  crashCartChecked: boolean;
}

export interface ShiftSignOffRecord {
  id: string;
  wardId: string;
  wardName: string;
  shift: ShiftType;
  shiftDate: string;
  outgoingNurse: string;
  incomingNurse: string;
  totalPatients: number;
  reviewedPatients: number;
  criticalCount: number;
  watchCount: number;
  stableCount: number;
  pendingTasksCount: number;
  wardNotes: string;
  narcoticsChecked: boolean;
  crashCartChecked: boolean;
  signedAt: string;
  patientSnapshots: {
    bedNumber: string;
    hn: string;
    name: string;
    diagnosis: string;
    acuity: AcuityLevel;
    bp: string;
    pr: string;
    spo2: string;
    pendingTasks: number;
  }[];
}

export const SHIFT_LABELS: Record<ShiftType, { label: string; timeRange: string }> = {
  morning: { label: 'เวรเช้า', timeRange: '08:00 – 16:00' },
  afternoon: { label: 'เวรบ่าย', timeRange: '16:00 – 00:00' },
  night: { label: 'เวรดึก', timeRange: '00:00 – 08:00' },
};

export const ACUITY_META: Record<
  AcuityLevel,
  { label: string; shortLabel: string; textClass: string; surfaceClass: string; borderClass: string }
> = {
  critical: {
    label: 'วิกฤต / เฝ้าระวังสูง',
    shortLabel: 'วิกฤต',
    textClass: 'text-red-700',
    surfaceClass: 'bg-red-50',
    borderClass: 'border-red-200',
  },
  watch: {
    label: 'เฝ้าระวังใกล้ชิด',
    shortLabel: 'เฝ้าระวัง',
    textClass: 'text-amber-700',
    surfaceClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
  },
  stable: {
    label: 'อาการคงที่',
    shortLabel: 'คงที่',
    textClass: 'text-emerald-700',
    surfaceClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
  },
};
