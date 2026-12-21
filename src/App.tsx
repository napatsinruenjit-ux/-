import { useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  FileText,
  History,
  Menu,
  Plus,
  RotateCcw,
  Stethoscope,
  X,
} from 'lucide-react';
import PatientFormModal from './components/PatientFormModal';
import PatientListPanel, { PatientFilter } from './components/PatientListPanel';
import PatientSbarDetail from './components/PatientSbarDetail';
import ShiftHistoryView from './components/ShiftHistoryView';
import ShiftSignOffView from './components/ShiftSignOffView';
import {
  PatientHandover,
  SbarNote,
  SHIFT_LABELS,
  ShiftSessionMeta,
  ShiftSignOffRecord,
  ShiftTask,
  ShiftType,
  VitalSigns,
  Ward,
} from './types/handover';
import {
  formatCurrentTimeHHMM,
  formatThaiDate,
  loadHistory,
  loadPatients,
  loadSession,
  loadWards,
  resetAllDemoData,
  saveHistory,
  savePatients,
  saveSession,
  saveWards,
} from './utils/storage';

type WorkspaceTab = 'board' | 'signoff' | 'history';

export default function App() {
  const [wards, setWards] = useState<Ward[]>(() => loadWards());
  const [patients, setPatients] = useState<PatientHandover[]>(() => loadPatients());
  const [session, setSession] = useState<ShiftSessionMeta>(() => loadSession());
  const [history, setHistory] = useState<ShiftSignOffRecord[]>(() => loadHistory());

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('board');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<PatientFilter>('all');

  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<PatientHandover | null>(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const [addingWard, setAddingWard] = useState(false);
  const [newWardName, setNewWardName] = useState('');
  const [newWardCode, setNewWardCode] = useState('');
  const [newWardBeds, setNewWardBeds] = useState('16');

  // Persist state changes
  useEffect(() => {
    saveWards(wards);
  }, [wards]);

  useEffect(() => {
    savePatients(patients);
  }, [patients]);

  useEffect(() => {
    saveSession(session);
  }, [session]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  const activeWard = useMemo(
    () => wards.find((w) => w.id === session.wardId) ?? wards[0],
    [wards, session.wardId]
  );

  const wardPatients = useMemo(
    () =>
      patients
        .filter((p) => p.wardId === activeWard.id)
        .sort((a, b) => a.bedNumber.localeCompare(b.bedNumber, 'th', { numeric: true })),
    [patients, activeWard.id]
  );

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wardPatients.filter((p) => {
      if (activeFilter === 'critical' && p.acuity !== 'critical') return false;
      if (activeFilter === 'watch' && p.acuity !== 'watch') return false;
      if (activeFilter === 'stable' && p.acuity !== 'stable') return false;
      if (activeFilter === 'pending_tasks' && p.tasks.filter((t) => !t.completed).length === 0) {
        return false;
      }

      if (!q) return true;
      return (
        p.bedNumber.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.hn.toLowerCase().includes(q) ||
        p.diagnosis.toLowerCase().includes(q)
      );
    });
  }, [wardPatients, searchQuery, activeFilter]);

  // Keep selected patient valid within current ward
  useEffect(() => {
    if (wardPatients.length === 0) {
      setSelectedPatientId(null);
      return;
    }
    const existsInWard = wardPatients.some((p) => p.id === selectedPatientId);
    if (!existsInWard) {
      setSelectedPatientId(wardPatients[0].id);
    }
  }, [wardPatients, selectedPatientId]);

  const selectedPatient = useMemo(
    () => wardPatients.find((p) => p.id === selectedPatientId) ?? null,
    [wardPatients, selectedPatientId]
  );

  // KPI metrics for current ward
  const criticalCount = wardPatients.filter((p) => p.acuity === 'critical').length;
  const watchCount = wardPatients.filter((p) => p.acuity === 'watch').length;
  const pendingTasksCount = wardPatients.reduce(
    (sum, p) => sum + p.tasks.filter((t) => !t.completed).length,
    0
  );
  const statTasksCount = wardPatients.reduce(
    (sum, p) => sum + p.tasks.filter((t) => !t.completed && t.priority === 'stat').length,
    0
  );
  const reviewedCount = wardPatients.filter((p) => p.handedOver).length;

  const handleUpdateSession = (partial: Partial<ShiftSessionMeta>) => {
    setSession((prev) => ({ ...prev, ...partial }));
  };

  const handleToggleHandedOver = (patientId: string) => {
    const nowTime = formatCurrentTimeHHMM();
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId ? { ...p, handedOver: !p.handedOver, updatedAt: nowTime } : p
      )
    );
  };

  const handleUpdateVitals = (patientId: string, vitals: VitalSigns) => {
    const nowTime = formatCurrentTimeHHMM();
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId ? { ...p, vitals, updatedAt: nowTime } : p
      )
    );
  };

  const handleUpdateSbar = (patientId: string, sbar: SbarNote) => {
    const nowTime = formatCurrentTimeHHMM();
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId ? { ...p, sbar, updatedAt: nowTime } : p
      )
    );
  };

  const handleAddTask = (patientId: string, task: Omit<ShiftTask, 'id'>) => {
    const nowTime = formatCurrentTimeHHMM();
    const newTask: ShiftTask = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, tasks: [...p.tasks, newTask], updatedAt: nowTime }
          : p
      )
    );
  };

  const handleToggleTask = (patientId: string, taskId: string) => {
    const nowTime = formatCurrentTimeHHMM();
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? {
              ...p,
              tasks: p.tasks.map((t) =>
                t.id === taskId ? { ...t, completed: !t.completed } : t
              ),
              updatedAt: nowTime,
            }
          : p
      )
    );
  };

  const handleDeleteTask = (patientId: string, taskId: string) => {
    const nowTime = formatCurrentTimeHHMM();
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId
          ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId), updatedAt: nowTime }
          : p
      )
    );
  };

  const handleSavePatient = (patient: PatientHandover, isNew: boolean) => {
    if (isNew) {
      setPatients((prev) => [...prev, patient]);
      setSelectedPatientId(patient.id);
      setActiveTab('board');
    } else {
      setPatients((prev) => prev.map((p) => (p.id === patient.id ? patient : p)));
    }
  };

  const handleDischargePatient = (patientId: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== patientId));
  };

  const handleConfirmSignOff = () => {
    const record: ShiftSignOffRecord = {
      id: `log-${Date.now()}`,
      wardId: activeWard.id,
      wardName: activeWard.name,
      shift: session.shift,
      shiftDate: session.shiftDate,
      outgoingNurse: session.outgoingNurse.trim(),
      incomingNurse: session.incomingNurse.trim(),
      totalPatients: wardPatients.length,
      reviewedPatients: reviewedCount,
      criticalCount,
      watchCount,
      stableCount: wardPatients.filter((p) => p.acuity === 'stable').length,
      pendingTasksCount,
      wardNotes: session.wardNotes.trim(),
      narcoticsChecked: session.narcoticsChecked,
      crashCartChecked: session.crashCartChecked,
      signedAt: formatCurrentTimeHHMM(),
      patientSnapshots: wardPatients.map((p) => ({
        bedNumber: p.bedNumber,
        hn: p.hn,
        name: p.name,
        diagnosis: p.diagnosis,
        acuity: p.acuity,
        bp: p.vitals.bp,
        pr: p.vitals.pr,
        spo2: p.vitals.spo2,
        pendingTasks: p.tasks.filter((t) => !t.completed).length,
      })),
    };
    setHistory((prev) => [record, ...prev]);

    // Advance shift context cleanly for incoming nurse
    const nextShiftMap: Record<ShiftType, ShiftType> = {
      morning: 'afternoon',
      afternoon: 'night',
      night: 'morning',
    };
    setSession((prev) => ({
      ...prev,
      shift: nextShiftMap[prev.shift],
      outgoingNurse: prev.incomingNurse,
      incomingNurse: '',
      wardNotes: '',
    }));

    // Reset per-bed handover reviewed checkmarks for the new incoming shift
    setPatients((prev) =>
      prev.map((p) => (p.wardId === activeWard.id ? { ...p, handedOver: false } : p))
    );
  };

  const handleAddWard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWardName.trim()) return;
    const newWard: Ward = {
      id: `ward-${Date.now()}`,
      name: newWardName.trim(),
      code: newWardCode.trim().toUpperCase() || 'WARD',
      totalBeds: Math.max(1, Number(newWardBeds) || 12),
    };
    setWards((prev) => [...prev, newWard]);
    handleUpdateSession({ wardId: newWard.id });
    setNewWardName('');
    setNewWardCode('');
    setNewWardBeds('16');
    setAddingWard(false);
  };

  const handleResetDemo = () => {
    const fresh = resetAllDemoData();
    setWards(fresh.wards);
    setPatients(fresh.patients);
    setSession(fresh.session);
    setHistory(fresh.history);
    setConfirmReset(false);
    setActiveTab('board');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Zone */}
      <div className="px-5 h-16 border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <Stethoscope className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            WardShift
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
          aria-label="ปิดเมนู"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Navigation Views */}
      <div className="p-3 space-y-1 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            setActiveTab('board');
            setMobileMenuOpen(false);
          }}
          className={`w-full px-3 py-2.5 text-sm font-medium rounded-md flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'board'
              ? 'bg-teal-50 text-teal-900 font-semibold'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>กระดานส่งเวร (SBAR)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('signoff');
            setMobileMenuOpen(false);
          }}
          className={`w-full px-3 py-2.5 text-sm font-medium rounded-md flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'signoff'
              ? 'bg-teal-50 text-teal-900 font-semibold'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>สรุปและลงนามส่งเวร</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('history');
            setMobileMenuOpen(false);
          }}
          className={`w-full px-3 py-2.5 text-sm font-medium rounded-md flex items-center gap-2.5 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'history'
              ? 'bg-teal-50 text-teal-900 font-semibold'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>ประวัติการส่งเวร</span>
        </button>
      </div>

      {/* Ward Selector */}
      <div className="p-3 flex-1 overflow-y-auto">
        <div className="px-2 mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">หอผู้ป่วย (Wards)</span>
          <button
            type="button"
            onClick={() => setAddingWard(!addingWard)}
            className="text-xs font-medium text-teal-700 hover:text-teal-900 cursor-pointer whitespace-nowrap"
          >
            {addingWard ? 'ยกเลิก' : '+ เพิ่มหอ'}
          </button>
        </div>

        {addingWard && (
          <form onSubmit={handleAddWard} className="mb-3 p-2.5 bg-slate-50 border border-slate-200 rounded-md space-y-2">
            <input
              type="text"
              value={newWardName}
              onChange={(e) => setNewWardName(e.target.value)}
              placeholder="ชื่อหอผู้ป่วย"
              required
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newWardCode}
                onChange={(e) => setNewWardCode(e.target.value)}
                placeholder="รหัส (SURG-1)"
                className="w-1/2 px-2 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
              />
              <input
                type="number"
                min={1}
                value={newWardBeds}
                onChange={(e) => setNewWardBeds(e.target.value)}
                placeholder="เตียง"
                className="w-1/2 px-2 py-1.5 text-xs font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
              />
            </div>
            <button
              type="submit"
              className="w-full py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded cursor-pointer"
            >
              สร้างหอผู้ป่วย
            </button>
          </form>
        )}

        <div className="space-y-1">
          {wards.map((ward) => {
            const count = patients.filter((p) => p.wardId === ward.id).length;
            const isActive = ward.id === activeWard.id;
            return (
              <button
                key={ward.id}
                type="button"
                onClick={() => {
                  handleUpdateSession({ wardId: ward.id });
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-semibold truncate">{ward.name}</div>
                <div
                  className={`mt-0.5 flex items-center justify-between text-[11px] font-mono tabular-nums ${
                    isActive ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  <span>{ward.code}</span>
                  <span>
                    {count}/{ward.totalBeds} เตียง
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Shift Date & Demo Reset Footer */}
      <div className="p-4 border-t border-slate-200 space-y-3 bg-slate-50/50">
        <label className="block">
          <span className="text-xs font-medium text-slate-600">วันที่ประจำเวร</span>
          <input
            type="date"
            value={session.shiftDate}
            onChange={(e) => handleUpdateSession({ shiftDate: e.target.value })}
            className="mt-1 w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-md text-slate-800 focus:outline-none focus:border-teal-700"
          />
        </label>

        {confirmReset ? (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleResetDemo}
              className="flex-1 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded cursor-pointer"
            >
              ยืนยันรีเซ็ต
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              ยกเลิก
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="w-full py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 inline-flex items-center justify-center gap-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>คืนค่าข้อมูลตัวอย่าง</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (3-zone contract: Breadcrumb — Shift Tabs — Primary CTA) */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="เปิดเมนูหอผู้ป่วย"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {activeWard.name}
                <span className="hidden sm:inline font-normal text-slate-400 mx-2">/</span>
                <span className="hidden sm:inline font-medium text-slate-600 text-sm">
                  {formatThaiDate(session.shiftDate)}
                </span>
              </h1>
            </div>
          </div>

          {/* Shift Segmented Tabs */}
          <div
            className="hidden md:flex items-center gap-1 p-1 bg-slate-100 rounded-md shrink-0"
            role="group"
            aria-label="เลือกเวรปฏิบัติงาน"
          >
            {(['morning', 'afternoon', 'night'] as ShiftType[]).map((sKey) => {
              const active = session.shift === sKey;
              return (
                <button
                  key={sKey}
                  type="button"
                  onClick={() => handleUpdateSession({ shift: sKey })}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {SHIFT_LABELS[sKey].label}
                </button>
              );
            })}
          </div>

          {/* Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingPatient(null);
                setIsPatientModalOpen(true);
              }}
              className="px-3.5 sm:px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>รับผู้ป่วยใหม่</span>
            </button>
          </div>
        </header>

        {/* Mobile Shift Selector Row (visible only below md) */}
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-2 no-print">
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
            {formatThaiDate(session.shiftDate)}
          </span>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded">
            {(['morning', 'afternoon', 'night'] as ShiftType[]).map((sKey) => {
              const active = session.shift === sKey;
              return (
                <button
                  key={sKey}
                  type="button"
                  onClick={() => handleUpdateSession({ shift: sKey })}
                  className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
                    active ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {SHIFT_LABELS[sKey].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Viewport Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-6">
          {/* 4-Column KPI Summary Strip (Flat hairline grid) */}
          <section
            aria-label="ภาพรวมประจำเวร"
            className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 no-print"
          >
            <div className="p-4 sm:px-5">
              <div className="text-xs font-medium text-slate-500">ผู้ป่วยในความดูแล</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                  {wardPatients.length}
                </span>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  / {activeWard.totalBeds} เตียง
                </span>
              </div>
            </div>

            <div className="p-4 sm:px-5">
              <div className="text-xs font-medium text-slate-500">อาการวิกฤต / เฝ้าระวังสูง</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span
                  className={`text-2xl font-bold font-mono tabular-nums ${
                    criticalCount > 0 ? 'text-red-700' : 'text-slate-900'
                  }`}
                >
                  {criticalCount}
                </span>
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  ราย · เฝ้าระวัง {watchCount}
                </span>
              </div>
            </div>

            <div className="p-4 sm:px-5">
              <div className="text-xs font-medium text-slate-500">งานค้างส่งต่อเวร</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                  {pendingTasksCount}
                </span>
                <span
                  className={`text-xs font-mono tabular-nums ${
                    statTasksCount > 0 ? 'text-red-700 font-semibold' : 'text-slate-500'
                  }`}
                >
                  รายการ {statTasksCount > 0 ? `(STAT ${statTasksCount})` : ''}
                </span>
              </div>
            </div>

            <div className="p-4 sm:px-5">
              <div className="text-xs font-medium text-slate-500">ความคืบหน้าส่งเวรรายเตียง</div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold font-mono tabular-nums text-teal-800">
                    {reviewedCount}
                  </span>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    / {wardPatients.length} เตียง
                  </span>
                </div>
                {activeTab === 'board' && wardPatients.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('signoff')}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    ไปหน้าลงนาม →
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Active Workspace Content */}
          {activeTab === 'board' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                <PatientListPanel
                  patients={filteredPatients}
                  selectedPatientId={selectedPatientId}
                  searchQuery={searchQuery}
                  activeFilter={activeFilter}
                  onSelectPatient={(id) => {
                    setSelectedPatientId(id);
                    if (window.innerWidth < 1024) {
                      document.getElementById('sbar-detail-anchor')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start',
                      });
                    }
                  }}
                  onSearchChange={setSearchQuery}
                  onFilterChange={setActiveFilter}
                  onOpenAddModal={() => {
                    setEditingPatient(null);
                    setIsPatientModalOpen(true);
                  }}
                />
              </div>

              <div id="sbar-detail-anchor" className="lg:col-span-7">
                <PatientSbarDetail
                  patient={selectedPatient}
                  onToggleHandedOver={handleToggleHandedOver}
                  onUpdateVitals={handleUpdateVitals}
                  onUpdateSbar={handleUpdateSbar}
                  onAddTask={handleAddTask}
                  onToggleTask={handleToggleTask}
                  onDeleteTask={handleDeleteTask}
                  onOpenEditModal={(pt) => {
                    setEditingPatient(pt);
                    setIsPatientModalOpen(true);
                  }}
                  onDischargePatient={handleDischargePatient}
                />
              </div>
            </div>
          )}

          {activeTab === 'signoff' && (
            <ShiftSignOffView
              ward={activeWard}
              session={session}
              patients={wardPatients}
              onUpdateSession={handleUpdateSession}
              onTogglePatientReviewed={handleToggleHandedOver}
              onConfirmSignOff={handleConfirmSignOff}
            />
          )}

          {activeTab === 'history' && <ShiftHistoryView history={history} />}
        </main>
      </div>

      {/* Admit / Edit Patient Modal */}
      <PatientFormModal
        isOpen={isPatientModalOpen}
        wardId={activeWard.id}
        editingPatient={editingPatient}
        onClose={() => {
          setIsPatientModalOpen(false);
          setEditingPatient(null);
        }}
        onSave={handleSavePatient}
      />
    </div>
  );
}
