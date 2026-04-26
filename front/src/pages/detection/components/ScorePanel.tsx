import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';

interface ScorePanelProps {
  colorScore: number;
  thicknessScore: number;
  morphologyScore: number;
}

interface ScoreItemProps {
  label: string;
  score: number;
  icon: string;
  color: string;
  trackColor: string;
  desc: string;
}

function ScoreRing({ label, score, icon, color, trackColor, desc }: ScoreItemProps) {
  const data = [{ value: score, fill: color }];
  const level = score >= 80 ? '高度异常' : score >= 50 ? '中度异常' : score >= 25 ? '轻度异常' : '正常';
  const levelColor = score >= 80 ? 'text-rose-600' : score >= 50 ? 'text-amber-600' : score >= 25 ? 'text-orange-500' : 'text-emerald-600';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center hover:border-teal-300 transition-all">
      <div className="relative" style={{ height: '130px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            cx="50%" cy="60%"
            innerRadius="68%" outerRadius="90%"
            data={data}
            startAngle={200} endAngle={-20}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar
              background={{ fill: trackColor }}
              dataKey="value"
              angleAxisId={0}
              cornerRadius={8}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
          <div className="w-8 h-8 flex items-center justify-center rounded-xl mb-1" style={{ background: trackColor }}>
            <i className={`${icon} text-base`} style={{ color }}></i>
          </div>
          <span className="text-2xl font-bold text-slate-800">{score}</span>
        </div>
      </div>
      <p className="font-semibold text-slate-700 text-sm mt-2">{label}</p>
      <p className={`text-xs font-medium mt-0.5 ${levelColor}`}>{level}</p>
      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{desc}</p>
    </div>
  );
}

export default function ScorePanel({ colorScore, thicknessScore, morphologyScore }: ScorePanelProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-slate-800">三维特征评分</h3>
        <span className="text-xs text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">0分正常 · 100分异常</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ScoreRing
          label="颜色异常评分"
          score={colorScore}
          icon="ri-palette-line"
          color="#0d9488"
          trackColor="#ccfbf1"
          desc="评估甲板色泽变化，含黄变、白甲、褐变等"
        />
        <ScoreRing
          label="厚度异常评分"
          score={thicknessScore}
          icon="ri-stack-line"
          color="#0891b2"
          trackColor="#cffafe"
          desc="评估甲板厚度偏差，含甲下角化及变薄"
        />
        <ScoreRing
          label="形态异常评分"
          score={morphologyScore}
          icon="ri-shape-line"
          color="#10b981"
          trackColor="#d1fae5"
          desc="评估甲面形态，含纵嵴、凹陷及变形"
        />
      </div>
    </div>
  );
}
