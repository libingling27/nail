import type { Expert } from '@/mocks/consultation';

interface TimeSlotPickerProps {
  expert: Expert;
  selectedDate: string;
  selectedSlot: string;
  onDateChange: (d: string) => void;
  onSlotChange: (s: string) => void;
}

const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const mockUnavailable = ['09:30-10:00', '14:00-14:30'];

export default function TimeSlotPicker({ expert, selectedDate, selectedSlot, onDateChange, onSlotChange }: TimeSlotPickerProps) {
  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return {
      month: d.getMonth() + 1,
      day: d.getDate(),
      weekday: dayNames[d.getDay()],
    };
  };

  return (
    <div className="space-y-4">
      {/* Date Selection */}
      <div>
        <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
          <div className="w-5 h-5 flex items-center justify-center">
            <i className="ri-calendar-line text-teal-600 text-sm"></i>
          </div>
          选择预约日期
        </p>
        <div className="grid grid-cols-5 gap-2">
          {expert.availableDays.map((day) => {
            const { month, day: d, weekday } = formatDate(day);
            const isSelected = selectedDate === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => { onDateChange(day); onSlotChange(''); }}
                className={`flex flex-col items-center py-2.5 px-1 rounded-xl border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-teal-400 bg-teal-50 text-teal-700'
                    : 'border-slate-200 hover:border-teal-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className={`text-xs ${isSelected ? 'text-teal-500' : 'text-slate-400'} whitespace-nowrap`}>{weekday}</span>
                <span className="text-base font-bold leading-tight">{d}</span>
                <span className={`text-xs ${isSelected ? 'text-teal-500' : 'text-slate-400'} whitespace-nowrap`}>{month}月</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Slot Selection */}
      {selectedDate && (
        <div>
          <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
            <div className="w-5 h-5 flex items-center justify-center">
              <i className="ri-time-line text-teal-600 text-sm"></i>
            </div>
            选择时段
            <span className="text-xs text-slate-400 font-normal ml-1">（灰色为已约满）</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            {expert.timeSlots.map((slot) => {
              const unavailable = mockUnavailable.includes(slot);
              const isSelected = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={unavailable}
                  onClick={() => onSlotChange(slot)}
                  className={`py-2.5 px-2 rounded-xl border-2 text-xs font-medium transition-all whitespace-nowrap ${
                    unavailable
                      ? 'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed line-through'
                      : isSelected
                      ? 'border-teal-400 bg-teal-500 text-white cursor-pointer'
                      : 'border-slate-200 hover:border-teal-300 text-slate-600 cursor-pointer hover:bg-teal-50'
                  }`}
                >
                  {unavailable ? (
                    <span className="flex flex-col items-center gap-0.5">
                      <span>{slot}</span>
                      <span className="text-slate-300 text-xs not-italic no-underline" style={{ textDecoration: 'none' }}>已满</span>
                    </span>
                  ) : slot}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!selectedDate && (
        <div className="text-center py-4 text-slate-400 text-sm">
          <div className="w-10 h-10 flex items-center justify-center mx-auto mb-2 rounded-full bg-slate-50">
            <i className="ri-calendar-line text-xl text-slate-300"></i>
          </div>
          请先选择预约日期
        </div>
      )}
    </div>
  );
}
