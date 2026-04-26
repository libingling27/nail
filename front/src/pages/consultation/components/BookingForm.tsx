import { useState } from 'react';
import type { Expert } from '@/mocks/consultation';
import TimeSlotPicker from './TimeSlotPicker';
import { consultationApi } from '@/services/api';

interface BookingFormProps {
  expert: Expert;
  onSuccess: () => void;
  onCancel: () => void;
}

const MAX_DESC = 500;

export default function BookingForm({ expert, onSuccess, onCancel }: BookingFormProps) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [formData, setFormData] = useState({
    patientName: '',
    email: '',
    phone: '',
    duration: '',
    reportId: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const descLen = formData.description.length;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!selectedDate) errs.date = '请选择预约日期';
    if (!selectedSlot) errs.slot = '请选择预约时段';
    if (!formData.patientName.trim()) errs.patientName = '请输入患者姓名';
    if (!formData.email.includes('@')) errs.email = '请输入有效邮箱';
    if (!formData.phone.match(/^1[3-9]\d{9}$/)) errs.phone = '请输入有效手机号';
    if (!formData.duration) errs.duration = '请选择病程时长';
    if (!formData.description.trim()) errs.description = '请描述主要症状';
    if (descLen > MAX_DESC) errs.description = `症状描述不超过${MAX_DESC}字`;
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      await consultationApi.book({
        expertId: expert.id,
        date: selectedDate,
        timeSlot: selectedSlot,
        symptoms: `${formData.patientName} | ${formData.phone} | 病程:${formData.duration} | ${formData.description}`,
      });
      onSuccess();
    } catch (err: any) {
      setErrors({ submit: err.message || '提交失败，请稍后重试' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form data-readdy-form onSubmit={handleSubmit} className="space-y-5">
      {/* Expert Summary */}
      <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-4 border border-teal-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white font-bold text-base flex-shrink-0">
            {expert.avatar}
          </div>
          <div>
            <p className="font-bold text-slate-800 text-sm">{expert.name} · {expert.title}</p>
            <p className="text-xs text-slate-500">{expert.hospital} · 会诊费 ¥{expert.fee}</p>
          </div>
          <div className="ml-auto text-right">
            <div className="flex items-center gap-1 justify-end">
              <i className="ri-star-fill text-amber-400 text-xs"></i>
              <span className="text-sm font-bold text-slate-700">{expert.rating}</span>
            </div>
            <p className="text-xs text-slate-400">{expert.reviewCount}条评价</p>
          </div>
        </div>
      </div>

      {/* Time Slot Picker */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <TimeSlotPicker
          expert={expert}
          selectedDate={selectedDate}
          selectedSlot={selectedSlot}
          onDateChange={setSelectedDate}
          onSlotChange={setSelectedSlot}
        />
        {errors.date && <p className="text-xs text-red-500 mt-2">{errors.date}</p>}
        {errors.slot && <p className="text-xs text-red-500 mt-1">{errors.slot}</p>}
      </div>

      {/* Selected Summary */}
      {selectedDate && selectedSlot && (
        <div className="flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-xl px-4 py-3">
          <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
            <i className="ri-calendar-check-line text-teal-600 text-sm"></i>
          </div>
          <p className="text-sm text-teal-700 font-medium">
            已选：<strong>{selectedDate}</strong> &nbsp;
            <strong>{selectedSlot}</strong>
          </p>
        </div>
      )}

      {/* Patient Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
          <div className="w-5 h-5 flex items-center justify-center">
            <i className="ri-user-line text-teal-600 text-sm"></i>
          </div>
          患者信息
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              患者姓名 <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
                <i className="ri-user-line text-xs"></i>
              </div>
              <input
                type="text"
                name="患者姓名"
                value={formData.patientName}
                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                placeholder="请输入患者真实姓名"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
              />
            </div>
            {errors.patientName && <p className="text-xs text-red-500 mt-1">{errors.patientName}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              联系电话 <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
                <i className="ri-phone-line text-xs"></i>
              </div>
              <input
                type="tel"
                name="联系电话"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="11位手机号码"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
              />
            </div>
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              邮箱地址 <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
                <i className="ri-mail-line text-xs"></i>
              </div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="用于接收会诊通知"
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              病程时长 <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
                <i className="ri-time-line text-xs"></i>
              </div>
              <select
                name="病程时长"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50 appearance-none"
              >
                <option value="">请选择病程时长</option>
                <option value="不足1周">不足1周</option>
                <option value="1-4周">1-4周</option>
                <option value="1-3个月">1-3个月</option>
                <option value="3-6个月">3-6个月</option>
                <option value="6-12个月">6-12个月</option>
                <option value="超过1年">超过1年</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center pointer-events-none text-slate-400">
                <i className="ri-arrow-down-s-line text-xs"></i>
              </div>
            </div>
            {errors.duration && <p className="text-xs text-red-500 mt-1">{errors.duration}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">
            关联检测报告编号（选填）
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center text-slate-400">
              <i className="ri-file-text-line text-xs"></i>
            </div>
            <input
              type="text"
              name="关联报告编号"
              value={formData.reportId}
              onChange={(e) => setFormData({ ...formData, reportId: e.target.value })}
              placeholder="如 R20260401001（可在检测报告页查询）"
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">
            症状描述 <span className="text-red-400">*</span>
            <span className="text-slate-400 font-normal ml-1">（请尽量详细说明症状、部位及变化情况）</span>
          </label>
          <textarea
            name="症状描述"
            value={formData.description}
            onChange={(e) => {
              if (e.target.value.length <= MAX_DESC) setFormData({ ...formData, description: e.target.value });
            }}
            placeholder="例如：右手拇指甲板变黄，已持续约2个月，近期增厚明显，偶有轻微痒感，无疼痛…"
            rows={4}
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 bg-slate-50 resize-none"
          />
          <div className="flex items-center justify-between mt-1">
            {errors.description
              ? <p className="text-xs text-red-500">{errors.description}</p>
              : <p className="text-xs text-slate-400">请详细描述症状，有助于专家提前了解病情</p>
            }
            <span className={`text-xs ${descLen > MAX_DESC * 0.9 ? 'text-amber-500' : 'text-slate-400'}`}>
              {descLen}/{MAX_DESC}
            </span>
          </div>
        </div>
      </div>

      {/* Notice */}
      <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
        <p className="text-xs font-semibold text-amber-700 flex items-center gap-1.5 mb-2">
          <i className="ri-information-line"></i>
          预约须知
        </p>
        <ul className="text-xs text-amber-700 space-y-1">
          <li>• 预约成功后将通过邮件发送确认通知，请注意查收</li>
          <li>• 会诊时请提前5分钟进入视频等候室</li>
          <li>• 如需取消或改期，请提前24小时操作</li>
          <li>• 本次会诊仅供医疗辅助建议，不作为正式诊断报告</li>
        </ul>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600 flex items-center gap-2">
          <i className="ri-error-warning-line"></i>
          {errors.submit}
        </div>
      )}

      {/* Submit */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 border border-slate-300 text-slate-600 rounded-full font-medium text-sm hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
        >
          返回选择专家
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex-2 flex-1 py-3 bg-gradient-to-r from-teal-600 to-cyan-500 text-white rounded-full font-bold text-sm hover:from-teal-700 hover:to-cyan-600 transition-all cursor-pointer whitespace-nowrap disabled:opacity-70"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <i className="ri-loader-4-line animate-spin"></i>
              提交预约中...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <i className="ri-calendar-check-line"></i>
              确认预约会诊
            </span>
          )}
        </button>
      </div>
    </form>
  );
}
