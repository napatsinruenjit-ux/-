import { useState } from 'react';
import { ChevronDown, ChevronUp, FileCheck2 } from 'lucide-react';
import { SHIFT_LABELS, ShiftSignOffRecord } from '../types/handover';
import { AcuityIndicator } from './PatientListPanel';
import { formatThaiDate } from '../utils/storage';

interface ShiftHistoryViewProps {
  history: ShiftSignOffRecord[];
}

export default function ShiftHistoryView({ history }: ShiftHistoryViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(history[0]?.id ?? null);

  if (history.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center">
        <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto mb-3" aria-hidden="true" />
        <p className="text-sm font-semibold text-slate-800">ยังไม่มีประวัติการลงนามส่งเวร</p>
        <p className="text-xs text-slate-500 mt-1">
          เมื่อยืนยันลงนามรับ-ส่งเวรในหน้าสรุปส่งเวร รายการจะถูกบันทึกไว้ที่นี่เพื่อใช้อ้างอิงย้อนหลัง
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg px-6 py-4">
        <h2 className="text-lg font-bold text-slate-900">ประวัติการลงนามรับ-ส่งเวร</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          บันทึกย้อนหลังทั้งหมด {history.length} รอบเวร (เรียงจากล่าสุด)
        </p>
      </div>

      <div className="space-y-3">
        {history.map((record) => {
          const isExpanded = expandedId === record.id;
          const shiftInfo = SHIFT_LABELS[record.shift];
          return (
            <div
              key={record.id}
              className="bg-white border border-slate-200 rounded-lg overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : record.id)}
                className="w-full px-6 py-4 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">{record.wardName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{shiftInfo.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatThaiDate(record.shiftDate)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">ลงนามเวลา {record.signedAt} น.</span>
                  </div>
                  <div className="mt-1.5 text-sm font-medium text-slate-900">
                    ผู้ส่งเวร: {record.outgoingNurse} <span className="text-slate-400 mx-1">→</span> ผู้รับเวร: {record.incomingNurse}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-xs font-mono tabular-nums text-slate-600">
                  <span>ผู้ป่วย {record.totalPatients} ราย</span>
                  <span className="text-red-700 font-semibold">วิกฤต {record.criticalCount}</span>
                  <span>งานค้าง {record.pendingTasksCount}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-slate-200 px-6 py-4 bg-slate-50/40 space-y-4">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>ตรวจนับยาเสพติด: {record.narcoticsChecked ? 'ครบถ้วน' : 'ไม่ระบุ'}</span>
                    <span aria-hidden="true">·</span>
                    <span>รถฉุกเฉิน: {record.crashCartChecked ? 'พร้อมใช้' : 'ไม่ระบุ'}</span>
                    <span aria-hidden="true">·</span>
                    <span>ตรวจทานรายเตียง: {record.reviewedPatients}/{record.totalPatients}</span>
                  </div>

                  {record.wardNotes && (
                    <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded p-3">
                      <span className="font-semibold text-slate-900">บันทึกหอผู้ป่วย: </span>
                      {record.wardNotes}
                    </p>
                  )}

                  {record.patientSnapshots.length > 0 && (
                    <div className="overflow-x-auto bg-white border border-slate-200 rounded">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                            <th className="py-2 px-3">เตียง</th>
                            <th className="py-2 px-3">ผู้ป่วย</th>
                            <th className="py-2 px-3">การวินิจฉัย</th>
                            <th className="py-2 px-3">ระดับอาการ</th>
                            <th className="py-2 px-3 text-right">V/S ขณะส่งเวร</th>
                            <th className="py-2 px-3 text-right">งานค้าง</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {record.patientSnapshots.map((snap, i) => (
                            <tr key={`${snap.hn}-${i}`}>
                              <td className="py-2 px-3 font-mono tabular-nums font-semibold text-slate-900">{snap.bedNumber}</td>
                              <td className="py-2 px-3 text-slate-900 font-medium">
                                {snap.name} <span className="text-slate-400 font-mono">({snap.hn})</span>
                              </td>
                              <td className="py-2 px-3 text-slate-700">{snap.diagnosis}</td>
                              <td className="py-2 px-3"><AcuityIndicator acuity={snap.acuity} /></td>
                              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-600">
                                {snap.bp} · P {snap.pr} · SpO₂ {snap.spo2}%
                              </td>
                              <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-700">{snap.pendingTasks}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
