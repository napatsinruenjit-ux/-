import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardPlus,
  Edit3,
  Plus,
  Trash2,
  UserMinus,
} from 'lucide-react';
import { ACUITY_META, PatientHandover, SbarNote, ShiftTask, VitalSigns } from '../types/handover';
import { AcuityIndicator } from './PatientListPanel';
import { formatCurrentTimeHHMM } from '../utils/storage';

interface PatientSbarDetailProps {
  patient: PatientHandover | null;
  onToggleHandedOver: (patientId: string) => void;
  onUpdateVitals: (patientId: string, vitals: VitalSigns) => void;
  onUpdateSbar: (patientId: string, sbar: SbarNote) => void;
  onAddTask: (patientId: string, task: Omit<ShiftTask, 'id'>) => void;
  onToggleTask: (patientId: string, taskId: string) => void;
  onDeleteTask: (patientId: string, taskId: string) => void;
  onOpenEditModal: (patient: PatientHandover) => void;
  onDischargePatient: (patientId: string) => void;
}

export default function PatientSbarDetail({
  patient,
  onToggleHandedOver,
  onUpdateVitals,
  onUpdateSbar,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onOpenEditModal,
  onDischargePatient,
}: PatientSbarDetailProps) {
  const [editingVitals, setEditingVitals] = useState(false);
  const [vitalsDraft, setVitalsDraft] = useState<VitalSigns | null>(null);

  const [editingSbar, setEditingSbar] = useState(false);
  const [sbarDraft, setSbarDraft] = useState<SbarNote | null>(null);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('18:00');
  const [newTaskPriority, setNewTaskPriority] = useState<'stat' | 'routine'>('routine');

  const [confirmDischargeId, setConfirmDischargeId] = useState<string | null>(null);

  useEffect(() => {
    setEditingVitals(false);
    setVitalsDraft(null);
    setEditingSbar(false);
    setSbarDraft(null);
    setConfirmDischargeId(null);
  }, [patient?.id]);

  if (!patient) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center flex flex-col items-center justify-center min-h-[420px]">
        <Activity className="w-8 h-8 text-slate-300 mb-3" aria-hidden="true" />
        <p className="text-base font-semibold text-slate-800">เลือกผู้ป่วยจากรายชื่อด้านซ้าย</p>
        <p className="text-sm text-slate-500 mt-1 max-w-sm">
          เพื่อดูรายละเอียด SBAR สัญญาณชีพล่าสุด ประวัติแพ้ยา และรายการงานค้างส่งต่อเวร
        </p>
      </div>
    );
  }

  const hasAllergy =
    patient.allergies.trim() !== '' &&
    !patient.allergies.includes('ไม่พบ') &&
    patient.allergies.trim() !== '-';

  const startEditVitals = () => {
    setVitalsDraft({ ...patient.vitals });
    setEditingVitals(true);
  };

  const saveVitals = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vitalsDraft) return;
    onUpdateVitals(patient.id, {
      ...vitalsDraft,
      recordedAt: formatCurrentTimeHHMM(),
    });
    setEditingVitals(false);
    setVitalsDraft(null);
  };

  const startEditSbar = () => {
    setSbarDraft({ ...patient.sbar });
    setEditingSbar(true);
  };

  const saveSbar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sbarDraft) return;
    onUpdateSbar(patient.id, sbarDraft);
    setEditingSbar(false);
    setSbarDraft(null);
  };

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddTask(patient.id, {
      title: trimmed,
      dueTime: newTaskTime.trim() || '-',
      priority: newTaskPriority,
      completed: false,
    });
    setNewTaskTitle('');
    setNewTaskPriority('routine');
  };

  const pendingTasks = patient.tasks.filter((t) => !t.completed);
  const completedTasks = patient.tasks.filter((t) => t.completed);

  return (
    <article
      aria-label={`บันทึกส่งเวรเตียง ${patient.bedNumber}`}
      className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200"
    >
      {/* Header Section */}
      <div className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
              <span className="font-mono tabular-nums font-semibold text-slate-900">
                เตียง {patient.bedNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">HN {patient.hn}</span>
              <span aria-hidden="true">·</span>
              <AcuityIndicator acuity={patient.acuity} />
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">อัปเดต {patient.updatedAt} น.</span>
            </div>

            <h2 className="mt-1.5 text-xl font-bold text-slate-900 tracking-tight">
              {patient.name}
              <span className="ml-2 text-sm font-normal text-slate-500">
                ({patient.gender} · {patient.age} ปี)
              </span>
            </h2>

            <p className="mt-1 text-sm font-medium text-slate-800">{patient.diagnosis}</p>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>แพทย์เจ้าของไข้: {patient.attendingDoctor}</span>
              <span aria-hidden="true">·</span>
              <span>รับไว้: {patient.admitDate}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleHandedOver(patient.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                patient.handedOver
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-teal-700 border-teal-700 text-white hover:bg-teal-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              {patient.handedOver ? 'ตรวจทานส่งเวรแล้ว' : 'ยืนยันส่งเวรเตียงนี้'}
            </button>

            <button
              type="button"
              onClick={() => onOpenEditModal(patient)}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              แก้ไขข้อมูล
            </button>

            {confirmDischargeId === patient.id ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onDischargePatient(patient.id);
                    setConfirmDischargeId(null);
                  }}
                  className="px-3 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  ยืนยันจำหน่าย
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDischargeId(null)}
                  className="px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-md whitespace-nowrap cursor-pointer"
                >
                  ยกเลิก
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDischargeId(patient.id)}
                className="px-3 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:text-red-700 hover:border-red-200 hover:bg-red-50 rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <UserMinus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                จำหน่าย/ย้าย
              </button>
            )}
          </div>
        </div>

        {/* Allergies & Precautions Strip (No thick left bar, no pill clutter) */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className={`inline-flex items-center gap-1.5 font-medium ${hasAllergy ? 'text-red-700' : 'text-slate-600'}`}>
            {hasAllergy && <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span>ประวัติแพ้ยา: {patient.allergies || 'ไม่พบประวัติแพ้ยา'}</span>
          </div>

          {patient.precautions.length > 0 && (
            <div className="text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-slate-800">ข้อควรระวัง:</span>
              {patient.precautions.map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true" className="text-slate-300">·</span>}
                  <span>{item}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Vital Signs Section */}
      <div className="p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              สัญญาณชีพล่าสุด (Vital Signs)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              บันทึกเวลา <span className="font-mono tabular-nums">{patient.vitals.recordedAt}</span> น. · ออกซิเจน: {patient.vitals.o2Support}
            </p>
          </div>
          {!editingVitals && (
            <button
              type="button"
              onClick={startEditVitals}
              className="px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              อัปเดต V/S
            </button>
          )}
        </div>

        {editingVitals && vitalsDraft ? (
          <form onSubmit={saveVitals} className="space-y-3 bg-slate-50 p-4 rounded-md border border-slate-200">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-600">BT (°C)</span>
                <input
                  type="text"
                  value={vitalsDraft.bt}
                  onChange={(e) => setVitalsDraft({ ...vitalsDraft, bt: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">PR (/min)</span>
                <input
                  type="text"
                  value={vitalsDraft.pr}
                  onChange={(e) => setVitalsDraft({ ...vitalsDraft, pr: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">RR (/min)</span>
                <input
                  type="text"
                  value={vitalsDraft.rr}
                  onChange={(e) => setVitalsDraft({ ...vitalsDraft, rr: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">BP (mmHg)</span>
                <input
                  type="text"
                  value={vitalsDraft.bp}
                  onChange={(e) => setVitalsDraft({ ...vitalsDraft, bp: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">SpO₂ (%)</span>
                <input
                  type="text"
                  value={vitalsDraft.spo2}
                  onChange={(e) => setVitalsDraft({ ...vitalsDraft, spo2: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">GCS</span>
                <input
                  type="text"
                  value={vitalsDraft.gcs}
                  onChange={(e) => setVitalsDraft({ ...vitalsDraft, gcs: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Pain (0–10)</span>
                <input
                  type="text"
                  value={vitalsDraft.painScore}
                  onChange={(e) => setVitalsDraft({ ...vitalsDraft, painScore: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">O₂ Support</span>
                <input
                  type="text"
                  value={vitalsDraft.o2Support}
                  onChange={(e) => setVitalsDraft({ ...vitalsDraft, o2Support: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-700"
                />
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setEditingVitals(false);
                  setVitalsDraft(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded cursor-pointer"
              >
                บันทึกสัญญาณชีพ
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-6 border border-slate-200 rounded-md divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50/50">
            <div className="p-3">
              <div className="text-[11px] font-medium text-slate-500">BT (°C)</div>
              <div className={`mt-0.5 text-base font-semibold font-mono tabular-nums ${Number(patient.vitals.bt) >= 38 ? 'text-red-700' : 'text-slate-900'}`}>
                {patient.vitals.bt}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] font-medium text-slate-500">PR (/min)</div>
              <div className={`mt-0.5 text-base font-semibold font-mono tabular-nums ${Number(patient.vitals.pr) >= 100 ? 'text-amber-700' : 'text-slate-900'}`}>
                {patient.vitals.pr}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] font-medium text-slate-500">RR (/min)</div>
              <div className={`mt-0.5 text-base font-semibold font-mono tabular-nums ${Number(patient.vitals.rr) >= 24 ? 'text-amber-700' : 'text-slate-900'}`}>
                {patient.vitals.rr}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] font-medium text-slate-500">BP (mmHg)</div>
              <div className="mt-0.5 text-base font-semibold font-mono tabular-nums text-slate-900">
                {patient.vitals.bp}
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] font-medium text-slate-500">SpO₂ (%)</div>
              <div className={`mt-0.5 text-base font-semibold font-mono tabular-nums ${Number(patient.vitals.spo2) < 95 ? 'text-red-700' : 'text-slate-900'}`}>
                {patient.vitals.spo2}%
              </div>
            </div>
            <div className="p-3">
              <div className="text-[11px] font-medium text-slate-500">GCS / Pain</div>
              <div className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900">
                {patient.vitals.gcs} · {patient.vitals.painScore}/10
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SBAR Handover Notes Section */}
      <div className="p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">บันทึกส่งเวรมาตรฐาน SBAR</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ระดับความรุนแรง: {ACUITY_META[patient.acuity].label}
            </p>
          </div>
          {!editingSbar && (
            <button
              type="button"
              onClick={startEditSbar}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              แก้ไข SBAR
            </button>
          )}
        </div>

        {editingSbar && sbarDraft ? (
          <form onSubmit={saveSbar} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                S — Situation (สถานการณ์ปัจจุบัน)
              </label>
              <textarea
                rows={2}
                value={sbarDraft.situation}
                onChange={(e) => setSbarDraft({ ...sbarDraft, situation: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                B — Background (ประวัติและความเป็นมา)
              </label>
              <textarea
                rows={2}
                value={sbarDraft.background}
                onChange={(e) => setSbarDraft({ ...sbarDraft, background: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                A — Assessment (การประเมินอาการพยาบาล)
              </label>
              <textarea
                rows={2}
                value={sbarDraft.assessment}
                onChange={(e) => setSbarDraft({ ...sbarDraft, assessment: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                R — Recommendation (ข้อแนะนำและแผนดูแลต่อ)
              </label>
              <textarea
                rows={2}
                value={sbarDraft.recommendation}
                onChange={(e) => setSbarDraft({ ...sbarDraft, recommendation: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingSbar(false);
                  setSbarDraft(null);
                }}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 rounded cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md cursor-pointer"
              >
                บันทึก SBAR
              </button>
            </div>
          </form>
        ) : (
          <dl className="divide-y divide-slate-100">
            <div className="py-3 first:pt-0 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-3 text-xs font-semibold text-teal-800">
                S · Situation
                <span className="block font-normal text-slate-500">สถานการณ์ปัจจุบัน</span>
              </dt>
              <dd className="sm:col-span-9 text-sm text-slate-800 leading-relaxed">
                {patient.sbar.situation}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-3 text-xs font-semibold text-teal-800">
                B · Background
                <span className="block font-normal text-slate-500">ประวัติและความเป็นมา</span>
              </dt>
              <dd className="sm:col-span-9 text-sm text-slate-800 leading-relaxed">
                {patient.sbar.background}
              </dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-3 text-xs font-semibold text-teal-800">
                A · Assessment
                <span className="block font-normal text-slate-500">การประเมินอาการ</span>
              </dt>
              <dd className="sm:col-span-9 text-sm text-slate-800 leading-relaxed">
                {patient.sbar.assessment}
              </dd>
            </div>
            <div className="py-3 last:pb-0 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
              <dt className="sm:col-span-3 text-xs font-semibold text-teal-800">
                R · Recommendation
                <span className="block font-normal text-slate-500">แผนดูแลต่อเวรถัดไป</span>
              </dt>
              <dd className="sm:col-span-9 text-sm text-slate-800 leading-relaxed">
                {patient.sbar.recommendation}
              </dd>
            </div>
          </dl>
        )}
      </div>

      {/* Shift Tasks Checklist Section */}
      <div className="p-6">
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <ClipboardPlus className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-slate-900">
              งานค้างและคำสั่งส่งต่อเวร
            </h3>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            คงค้าง {pendingTasks.length} / {patient.tasks.length} รายการ
          </span>
        </div>

        {/* Task List */}
        {patient.tasks.length === 0 ? (
          <p className="text-xs text-slate-500 py-3">ยังไม่มีรายการงานค้างส่งต่อสำหรับเตียงนี้</p>
        ) : (
          <ul className="divide-y divide-slate-100 mb-4">
            {[...pendingTasks, ...completedTasks].map((task) => (
              <li key={task.id} className="py-2.5 flex items-center justify-between gap-3 group">
                <button
                  type="button"
                  onClick={() => onToggleTask(patient.id, task.id)}
                  className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                >
                  <span
                    className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      task.completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 group-hover:border-teal-700'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3" aria-hidden="true" />}
                  </span>
                  <span
                    className={`text-sm truncate ${
                      task.completed ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                    }`}
                  >
                    {task.title}
                  </span>
                </button>

                <div className="flex items-center gap-3 shrink-0">
                  {task.priority === 'stat' && !task.completed && (
                    <span className="text-[11px] font-semibold text-red-700 whitespace-nowrap">
                      เร่งด่วน (STAT)
                    </span>
                  )}
                  <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                    {task.dueTime === 'PRN' ? 'PRN' : `${task.dueTime} น.`}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(patient.id, task.id)}
                    aria-label={`ลบงาน ${task.title}`}
                    className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Add Task Inline Form */}
        <form onSubmit={handleAddTaskSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="เพิ่มงานค้างส่งต่อ เช่น เจาะ DTX, ตามผล Lab..."
            aria-label="ชื่องานค้างส่งต่อ"
            className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600/20 focus:border-teal-700"
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newTaskTime}
              onChange={(e) => setNewTaskTime(e.target.value)}
              placeholder="18:00"
              aria-label="เวลาที่ต้องทำ"
              className="w-20 px-2.5 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-teal-700"
            />
            <select
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value as 'stat' | 'routine')}
              aria-label="ระดับความเร่งด่วน"
              className="px-2.5 py-2 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md text-slate-700 focus:outline-none focus:border-teal-700"
            >
              <option value="routine">ปกติ</option>
              <option value="stat">STAT</option>
            </select>
            <button
              type="submit"
              className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              เพิ่มงาน
            </button>
          </div>
        </form>
      </div>
    </article>
  );
}
