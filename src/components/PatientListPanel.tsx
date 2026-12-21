import { AlertTriangle, CheckCircle2, ClipboardList, Eye, Search, ShieldCheck } from 'lucide-react';
import { ACUITY_META, AcuityLevel, PatientHandover } from '../types/handover';

export type PatientFilter = 'all' | AcuityLevel | 'pending_tasks';

interface PatientListPanelProps {
  patients: PatientHandover[];
  selectedPatientId: string | null;
  searchQuery: string;
  activeFilter: PatientFilter;
  onSelectPatient: (id: string) => void;
  onSearchChange: (q: string) => void;
  onFilterChange: (filter: PatientFilter) => void;
  onOpenAddModal: () => void;
}

const FILTER_OPTIONS: { id: PatientFilter; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'critical', label: 'วิกฤต' },
  { id: 'watch', label: 'เฝ้าระวัง' },
  { id: 'stable', label: 'คงที่' },
  { id: 'pending_tasks', label: 'มีงานค้าง' },
];

export function AcuityIndicator({ acuity }: { acuity: AcuityLevel }) {
  const meta = ACUITY_META[acuity];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${meta.textClass}`}>
      {acuity === 'critical' && <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {acuity === 'watch' && <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {acuity === 'stable' && <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{meta.shortLabel}</span>
    </span>
  );
}

export default function PatientListPanel({
  patients,
  selectedPatientId,
  searchQuery,
  activeFilter,
  onSelectPatient,
  onSearchChange,
  onFilterChange,
  onOpenAddModal,
}: PatientListPanelProps) {
  return (
    <section aria-label="รายชื่อผู้ป่วยในหอผู้ป่วย" className="flex flex-col bg-white border border-slate-200 rounded-lg overflow-hidden">
      {/* Search & Filter Toolbar */}
      <div className="p-4 border-b border-slate-200 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาเตียง, ชื่อผู้ป่วย, HN, หรือการวินิจฉัย..."
            aria-label="ค้นหาผู้ป่วย"
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700 transition-colors"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md overflow-x-auto" role="tablist" aria-label="กรองตามระดับความรุนแรง">
          {FILTER_OPTIONS.map((opt) => {
            const active = activeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(opt.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Patient Rows */}
      {patients.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">ไม่พบข้อมูลผู้ป่วยตามเงื่อนไขที่เลือก</p>
          <p className="text-xs text-slate-500 mt-1">ลองเปลี่ยนคำค้นหา หรือรับผู้ป่วยใหม่เข้าหอผู้ป่วย</p>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            รับผู้ป่วยใหม่เข้าเตียง
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 max-h-[calc(100vh-340px)] min-h-[360px] overflow-y-auto">
          {patients.map((patient) => {
            const isSelected = patient.id === selectedPatientId;
            const pendingCount = patient.tasks.filter((t) => !t.completed).length;
            const statCount = patient.tasks.filter((t) => !t.completed && t.priority === 'stat').length;
            const hasAllergy =
              patient.allergies.trim() !== '' &&
              !patient.allergies.includes('ไม่พบ') &&
              patient.allergies.trim() !== '-';

            return (
              <button
                key={patient.id}
                type="button"
                onClick={() => onSelectPatient(patient.id)}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 ${
                  isSelected ? 'bg-teal-50/70' : 'bg-white hover:bg-slate-50'
                }`}
              >
                {/* Row 1: Bed + Name + Acuity */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-baseline gap-2.5 min-w-0">
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 shrink-0">
                      เตียง {patient.bedNumber}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {patient.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <AcuityIndicator acuity={patient.acuity} />
                  </div>
                </div>

                {/* Row 2: Unboxed clinical metadata */}
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">HN {patient.hn}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {patient.gender} {patient.age} ปี
                  </span>
                  {hasAllergy && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-red-700 font-medium">แพ้ยา</span>
                    </>
                  )}
                </div>

                {/* Row 3: Diagnosis */}
                <p className="mt-1.5 text-xs text-slate-700 truncate font-medium">
                  {patient.diagnosis}
                </p>

                {/* Row 4: Compact Vitals + Tasks + Review State */}
                <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                  <div className="font-mono tabular-nums text-slate-600 truncate">
                    BP {patient.vitals.bp} · PR {patient.vitals.pr} · SpO₂ {patient.vitals.spo2}%
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {pendingCount > 0 && (
                      <span
                        className={`inline-flex items-center gap-1 font-medium tabular-nums whitespace-nowrap ${
                          statCount > 0 ? 'text-red-700' : 'text-amber-700'
                        }`}
                      >
                        <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {pendingCount} งาน{statCount > 0 ? ` (STAT ${statCount})` : ''}
                      </span>
                    )}
                    {patient.handedOver ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ตรวจทานแล้ว
                      </span>
                    ) : (
                      <span className="text-slate-400 whitespace-nowrap">รอส่งเวร</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
