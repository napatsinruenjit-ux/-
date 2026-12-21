import { useState } from 'react';
import { CheckCircle2, Copy, Printer, ShieldAlert } from 'lucide-react';
import {
  PatientHandover,
  SHIFT_LABELS,
  ShiftSessionMeta,
  Ward,
} from '../types/handover';
import { AcuityIndicator } from './PatientListPanel';
import { buildWardSummaryText, formatThaiDate } from '../utils/storage';

interface ShiftSignOffViewProps {
  ward: Ward;
  session: ShiftSessionMeta;
  patients: PatientHandover[];
  onUpdateSession: (partial: Partial<ShiftSessionMeta>) => void;
  onTogglePatientReviewed: (patientId: string) => void;
  onConfirmSignOff: () => void;
}

export default function ShiftSignOffView({
  ward,
  session,
  patients,
  onUpdateSession,
  onTogglePatientReviewed,
  onConfirmSignOff,
}: ShiftSignOffViewProps) {
  const [copied, setCopied] = useState(false);
  const [signError, setSignError] = useState('');
  const [signedSuccess, setSignedSuccess] = useState(false);

  const reviewedCount = patients.filter((p) => p.handedOver).length;
  const unreviewedCount = patients.length - reviewedCount;
  const pendingTasksTotal = patients.reduce(
    (sum, p) => sum + p.tasks.filter((t) => !t.completed).length,
    0
  );

  const handleCopySummary = async () => {
    const text = buildWardSummaryText(ward, session, patients);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmitSignOff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session.outgoingNurse.trim() || !session.incomingNurse.trim()) {
      setSignError('กรุณาระบุชื่อพยาบาลผู้ส่งเวรและผู้รับเวรให้ครบถ้วน');
      return;
    }
    setSignError('');
    onConfirmSignOff();
    setSignedSuccess(true);
    setTimeout(() => setSignedSuccess(false), 4000);
  };

  const shiftInfo = SHIFT_LABELS[session.shift];

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            สรุปรายงานส่งเวรและลงนามรับ-ส่งเวร
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {ward.name} ({ward.code}) · {shiftInfo.label} ({shiftInfo.timeRange}) · วันที่ {formatThaiDate(session.shiftDate)}
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={handleCopySummary}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            {copied ? 'คัดลอกข้อความแล้ว' : 'คัดลอกรายงาน SBAR'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            พิมพ์ใบส่งเวร
          </button>
        </div>
      </div>

      {/* Patient Checklist Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              ตรวจสอบความครบถ้วนรายเตียง
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ตรวจทานแล้ว <span className="font-mono tabular-nums font-semibold text-slate-800">{reviewedCount}/{patients.length}</span> เตียง · งานค้างรวม <span className="font-mono tabular-nums font-semibold text-slate-800">{pendingTasksTotal}</span> รายการ
            </p>
          </div>
          {unreviewedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              ยังเหลือ {unreviewedCount} เตียงที่ยังไม่ได้ติ๊กตรวจทาน
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">เตียง</th>
                <th className="py-3 px-4">ผู้ป่วย / HN</th>
                <th className="py-3 px-4">การวินิจฉัย (Dx)</th>
                <th className="py-3 px-4">ระดับอาการ</th>
                <th className="py-3 px-4 text-right">V/S ล่าสุด</th>
                <th className="py-3 px-4 text-right">งานค้าง</th>
                <th className="py-3 px-4 text-right">สถานะส่งเวร</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {patients.map((p) => {
                const pendingCount = p.tasks.filter((t) => !t.completed).length;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                      {p.bedNumber}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{p.name}</div>
                      <div className="text-xs font-mono tabular-nums text-slate-500">HN {p.hn}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 max-w-xs truncate">
                      {p.diagnosis}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <AcuityIndicator acuity={p.acuity} />
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {p.vitals.bp} · P {p.vitals.pr} · SpO₂ {p.vitals.spo2}%
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                      {pendingCount}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onTogglePatientReviewed(p.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                          p.handedOver
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-teal-700'
                        }`}
                      >
                        {p.handedOver ? 'ตรวจทานแล้ว' : 'ยังไม่ตรวจทาน'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ward Safety & Nurse Sign-Off Form */}
      <form onSubmit={handleSubmitSignOff} className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-sm font-semibold text-slate-900">
            ตรวจสอบอุปกรณ์ประจำหอผู้ป่วยและการลงนามรับ-ส่งเวร
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            บันทึกการลงนามจะถูกจัดเก็บในประวัติการส่งเวรของหอผู้ป่วยทันที
          </p>
        </div>

        {signError && (
          <div className="p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md">
            {signError}
          </div>
        )}

        {signedSuccess && (
          <div className="p-3 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ลงนามรับ-ส่งเวรเรียบร้อยแล้ว และบันทึกลงในประวัติการส่งเวรแล้ว
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">พยาบาลผู้ส่งเวร (Outgoing Nurse) *</span>
            <input
              type="text"
              value={session.outgoingNurse}
              onChange={(e) => onUpdateSession({ outgoingNurse: e.target.value })}
              placeholder="พว. ..."
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-700">พยาบาลผู้รับเวร (Incoming Nurse) *</span>
            <input
              type="text"
              value={session.incomingNurse}
              onChange={(e) => onUpdateSession({ incomingNurse: e.target.value })}
              placeholder="พว. ..."
              className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={session.narcoticsChecked}
              onChange={(e) => onUpdateSession({ narcoticsChecked: e.target.checked })}
              className="w-4 h-4 accent-teal-700 rounded cursor-pointer"
            />
            <span>ตรวจนับยาเสพติด / ยาควบคุมพิเศษครบถ้วนตรงบัญชี</span>
          </label>

          <label className="inline-flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={session.crashCartChecked}
              onChange={(e) => onUpdateSession({ crashCartChecked: e.target.checked })}
              className="w-4 h-4 accent-teal-700 rounded cursor-pointer"
            />
            <span>รถฉุกเฉิน (Emergency Crash Cart) และเครื่องกระตุกหัวใจพร้อมใช้งาน</span>
          </label>
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-slate-700">บันทึกเพิ่มเติมประจำหอผู้ป่วย (ถ้ามี)</span>
          <textarea
            rows={3}
            value={session.wardNotes}
            onChange={(e) => onUpdateSession({ wardNotes: e.target.value })}
            placeholder="เช่น เตียงว่างพร้อมรับผู้ป่วยใหม่, อุปกรณ์ส่งซ่อม, ข้อความประสานงานเวรถัดไป..."
            className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
          />
        </label>

        <div className="flex items-center justify-end gap-3 pt-2 no-print">
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors cursor-pointer"
          >
            ยืนยันลงนามรับ-ส่งเวรประจำกะ
          </button>
        </div>
      </form>
    </div>
  );
}
