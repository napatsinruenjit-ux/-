import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AcuityLevel, Gender, PatientHandover } from '../types/handover';
import { formatCurrentTimeHHMM } from '../utils/storage';

interface PatientFormModalProps {
  isOpen: boolean;
  wardId: string;
  editingPatient: PatientHandover | null;
  onClose: () => void;
  onSave: (patient: PatientHandover, isNew: boolean) => void;
}

export default function PatientFormModal({
  isOpen,
  wardId,
  editingPatient,
  onClose,
  onSave,
}: PatientFormModalProps) {
  const [bedNumber, setBedNumber] = useState('');
  const [hn, setHn] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('50');
  const [gender, setGender] = useState<Gender>('ชาย');
  const [admitDate, setAdmitDate] = useState('13 ธ.ค. 2569');
  const [attendingDoctor, setAttendingDoctor] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [acuity, setAcuity] = useState<AcuityLevel>('watch');
  const [allergies, setAllergies] = useState('ไม่พบประวัติแพ้ยา');
  const [precautionsText, setPrecautionsText] = useState('');

  const [bt, setBt] = useState('37.0');
  const [pr, setPr] = useState('82');
  const [rr, setRr] = useState('18');
  const [bp, setBp] = useState('120/80');
  const [spo2, setSpo2] = useState('98');
  const [o2Support, setO2Support] = useState('Room Air');
  const [gcs, setGcs] = useState('E4V5M6');
  const [painScore, setPainScore] = useState('0');

  const [situation, setSituation] = useState('');
  const [background, setBackground] = useState('');
  const [assessment, setAssessment] = useState('');
  const [recommendation, setRecommendation] = useState('');

  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFormError('');
    if (editingPatient) {
      setBedNumber(editingPatient.bedNumber);
      setHn(editingPatient.hn);
      setName(editingPatient.name);
      setAge(String(editingPatient.age));
      setGender(editingPatient.gender);
      setAdmitDate(editingPatient.admitDate);
      setAttendingDoctor(editingPatient.attendingDoctor);
      setDiagnosis(editingPatient.diagnosis);
      setAcuity(editingPatient.acuity);
      setAllergies(editingPatient.allergies);
      setPrecautionsText(editingPatient.precautions.join(', '));
      setBt(editingPatient.vitals.bt);
      setPr(editingPatient.vitals.pr);
      setRr(editingPatient.vitals.rr);
      setBp(editingPatient.vitals.bp);
      setSpo2(editingPatient.vitals.spo2);
      setO2Support(editingPatient.vitals.o2Support);
      setGcs(editingPatient.vitals.gcs);
      setPainScore(editingPatient.vitals.painScore);
      setSituation(editingPatient.sbar.situation);
      setBackground(editingPatient.sbar.background);
      setAssessment(editingPatient.sbar.assessment);
      setRecommendation(editingPatient.sbar.recommendation);
    } else {
      setBedNumber('');
      setHn('67-');
      setName('');
      setAge('50');
      setGender('ชาย');
      setAdmitDate('13 ธ.ค. 2569');
      setAttendingDoctor('นพ.ธีรพงษ์ วัฒนากูล');
      setDiagnosis('');
      setAcuity('watch');
      setAllergies('ไม่พบประวัติแพ้ยา');
      setPrecautionsText('');
      setBt('37.0');
      setPr('82');
      setRr('18');
      setBp('120/80');
      setSpo2('98');
      setO2Support('Room Air');
      setGcs('E4V5M6');
      setPainScore('0');
      setSituation('');
      setBackground('');
      setAssessment('');
      setRecommendation('');
    }
  }, [isOpen, editingPatient]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bedNumber.trim() || !name.trim() || !diagnosis.trim()) {
      setFormError('กรุณากรอกเลขเตียง ชื่อผู้ป่วย และการวินิจฉัยโรคให้ครบถ้วน');
      return;
    }

    const nowTime = formatCurrentTimeHHMM();
    const precautions = precautionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: PatientHandover = {
      id: editingPatient ? editingPatient.id : `pt-${Date.now()}`,
      wardId: editingPatient ? editingPatient.wardId : wardId,
      bedNumber: bedNumber.trim(),
      hn: hn.trim() || '-',
      name: name.trim(),
      age: Math.max(0, Number(age) || 0),
      gender,
      admitDate: admitDate.trim() || '-',
      attendingDoctor: attendingDoctor.trim() || '-',
      diagnosis: diagnosis.trim(),
      acuity,
      allergies: allergies.trim() || 'ไม่พบประวัติแพ้ยา',
      precautions,
      vitals: {
        bt: bt.trim() || '-',
        pr: pr.trim() || '-',
        rr: rr.trim() || '-',
        bp: bp.trim() || '-',
        spo2: spo2.trim() || '-',
        o2Support: o2Support.trim() || 'Room Air',
        gcs: gcs.trim() || 'E4V5M6',
        painScore: painScore.trim() || '0',
        recordedAt: nowTime,
      },
      sbar: {
        situation: situation.trim() || '-',
        background: background.trim() || '-',
        assessment: assessment.trim() || '-',
        recommendation: recommendation.trim() || '-',
      },
      tasks: editingPatient ? editingPatient.tasks : [],
      handedOver: editingPatient ? editingPatient.handedOver : false,
      updatedAt: nowTime,
    };

    onSave(payload, !editingPatient);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 id="patient-modal-title" className="text-base font-bold text-slate-900">
            {editingPatient ? `แก้ไขข้อมูลผู้ป่วย — เตียง ${editingPatient.bedNumber}` : 'รับผู้ป่วยใหม่เข้าบันทึกส่งเวร'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          {formError && (
            <div className="p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md">
              {formError}
            </div>
          )}

          {/* Core Patient Info */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-3">ข้อมูลทั่วไปและการวินิจฉัย</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">เลขเตียง *</span>
                <input
                  type="text"
                  required
                  value={bedNumber}
                  onChange={(e) => setBedNumber(e.target.value)}
                  placeholder="เช่น 106"
                  className="mt-1 w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">HN</span>
                <input
                  type="text"
                  value={hn}
                  onChange={(e) => setHn(e.target.value)}
                  placeholder="67-xxxxxx"
                  className="mt-1 w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-700">ชื่อ-นามสกุลผู้ป่วย *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="นาย/นาง..."
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">อายุ (ปี)</span>
                <input
                  type="number"
                  min={0}
                  max={130}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">เพศ</span>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as Gender)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-teal-700"
                >
                  <option value="ชาย">ชาย</option>
                  <option value="หญิง">หญิง</option>
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-700">ระดับความรุนแรง (Acuity)</span>
                <select
                  value={acuity}
                  onChange={(e) => setAcuity(e.target.value as AcuityLevel)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-teal-700"
                >
                  <option value="critical">วิกฤต / เฝ้าระวังสูง</option>
                  <option value="watch">เฝ้าระวังใกล้ชิด</option>
                  <option value="stable">อาการคงที่</option>
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-700">การวินิจฉัยโรค (Diagnosis) *</span>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="เช่น Pneumonia, CHF, Post-op..."
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">แพทย์เจ้าของไข้</span>
                <input
                  type="text"
                  value={attendingDoctor}
                  onChange={(e) => setAttendingDoctor(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">วันที่รับไว้</span>
                <input
                  type="text"
                  value={admitDate}
                  onChange={(e) => setAdmitDate(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-700">ประวัติแพ้ยา</span>
                <input
                  type="text"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-700">ข้อควรระวัง (คั่นด้วยเครื่องหมายจุลภาค)</span>
                <input
                  type="text"
                  value={precautionsText}
                  onChange={(e) => setPrecautionsText(e.target.value)}
                  placeholder="เช่น NPO, Fall Risk, Record I/O"
                  className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                />
              </label>
            </div>
          </div>

          {/* Vitals */}
          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-xs font-semibold text-slate-500 mb-3">สัญญาณชีพแรกรับ/ล่าสุด</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="block">
                <span className="text-xs font-medium text-slate-700">BT (°C)</span>
                <input type="text" value={bt} onChange={(e) => setBt(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono border border-slate-300 rounded-md" />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">PR (/min)</span>
                <input type="text" value={pr} onChange={(e) => setPr(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono border border-slate-300 rounded-md" />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">RR (/min)</span>
                <input type="text" value={rr} onChange={(e) => setRr(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono border border-slate-300 rounded-md" />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">BP (mmHg)</span>
                <input type="text" value={bp} onChange={(e) => setBp(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono border border-slate-300 rounded-md" />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">SpO₂ (%)</span>
                <input type="text" value={spo2} onChange={(e) => setSpo2(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono border border-slate-300 rounded-md" />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">GCS</span>
                <input type="text" value={gcs} onChange={(e) => setGcs(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono border border-slate-300 rounded-md" />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">Pain (0–10)</span>
                <input type="text" value={painScore} onChange={(e) => setPainScore(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 text-sm font-mono border border-slate-300 rounded-md" />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-700">O₂ Support</span>
                <input type="text" value={o2Support} onChange={(e) => setO2Support(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-md" />
              </label>
            </div>
          </div>

          {/* SBAR */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <h3 className="text-xs font-semibold text-slate-500">รายละเอียด SBAR</h3>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">S — Situation (สถานการณ์ปัจจุบัน)</span>
              <textarea rows={2} value={situation} onChange={(e) => setSituation(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700" />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">B — Background (ประวัติและความเป็นมา)</span>
              <textarea rows={2} value={background} onChange={(e) => setBackground(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700" />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">A — Assessment (การประเมินอาการพยาบาล)</span>
              <textarea rows={2} value={assessment} onChange={(e) => setAssessment(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700" />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-slate-700">R — Recommendation (แผนดูแลต่อและข้อควรระวัง)</span>
              <textarea rows={2} value={recommendation} onChange={(e) => setRecommendation(e.target.value)} className="mt-1 w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-teal-700" />
            </label>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors cursor-pointer"
            >
              {editingPatient ? 'บันทึกการแก้ไข' : 'เพิ่มผู้ป่วยเข้าหอผู้ป่วย'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
