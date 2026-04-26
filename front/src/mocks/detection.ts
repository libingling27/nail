export interface DetectionScore {
  colorScore: number;
  thicknessScore: number;
  morphologyScore: number;
}

export interface DetectionResult {
  id: string;
  riskLevel: 'low' | 'medium' | 'high';
  riskScore: number;
  suspectedDisease: string;
  confidence: number;
  scores: DetectionScore;
  features: string[];
  suggestions: string[];
  detectionTime: string;
}

export const analysisStages = [
  { id: 'upload', label: '图像预处理', desc: '归一化、去噪、尺寸标准化', icon: 'ri-image-line', duration: 1200 },
  { id: 'extract', label: '特征提取', desc: 'Transformer编码器提取多尺度特征', icon: 'ri-cpu-line', duration: 1800 },
  { id: 'classify', label: '疾病分类', desc: '多类别softmax分类与置信度计算', icon: 'ri-brain-line', duration: 1500 },
  { id: 'score', label: '三维评分', desc: '颜色、厚度、形态异常独立评估', icon: 'ri-bar-chart-line', duration: 1000 },
  { id: 'report', label: '生成报告', desc: '综合评估，输出诊疗建议', icon: 'ri-file-text-line', duration: 800 },
];

export const mockResults: DetectionResult[] = [
  {
    id: 'DR001',
    riskLevel: 'high',
    riskScore: 82,
    suspectedDisease: '甲真菌病',
    confidence: 94.7,
    scores: { colorScore: 88, thicknessScore: 91, morphologyScore: 76 },
    features: ['甲板呈黄褐色变色', '甲下角质堆积明显', '甲板增厚约2.3mm（正常0.5-0.75mm）', '甲表面失去光泽，质地粗糙', '远端游离缘碎裂'],
    suggestions: ['建议前往皮肤科进行真菌镜检和培养确诊', '可使用外用抗真菌药（如阿莫罗芬甲涂剂）', '严重者考虑口服特比萘芬或伊曲康唑', '治疗周期通常需要3-6个月，请坚持用药', '保持足部干燥，穿透气鞋袜，避免复发'],
    detectionTime: '2026-04-01 14:32:15',
  },
  {
    id: 'DR002',
    riskLevel: 'medium',
    riskScore: 58,
    suspectedDisease: '银屑病甲',
    confidence: 89.2,
    scores: { colorScore: 65, thicknessScore: 72, morphologyScore: 88 },
    features: ['甲板多处顶针样凹陷（点状凹陷）', '油滴征阳性（甲床黄棕色斑块）', '轻度甲剥离（远端）', '甲周轻度红斑'],
    suggestions: ['建议皮肤科就诊，结合银屑病病史综合评估', '外用钙调磷酸酶抑制剂（他克莫司）或糖皮质激素', '避免甲部外伤和刺激', '定期复查，监测病情进展'],
    detectionTime: '2026-04-01 15:10:42',
  },
  {
    id: 'DR003',
    riskLevel: 'low',
    riskScore: 18,
    suspectedDisease: '正常甲',
    confidence: 97.1,
    scores: { colorScore: 12, thicknessScore: 22, morphologyScore: 15 },
    features: ['甲板颜色均匀，呈淡粉色', '甲面光滑，无明显纵嵴', '甲厚度正常范围内', '甲周皮肤无异常'],
    suggestions: ['未检测到明显异常，继续保持良好指甲卫生习惯', '定期修剪指甲，避免过度修剪', '均衡饮食，补充足够营养', '建议每6-12个月复查一次'],
    detectionTime: '2026-04-01 15:45:08',
  },
];

export const getRandomResult = (): DetectionResult => {
  const r = Math.random();
  if (r < 0.4) return { ...mockResults[0], id: `DR${Date.now()}`, detectionTime: new Date().toLocaleString('zh-CN') };
  if (r < 0.7) return { ...mockResults[1], id: `DR${Date.now()}`, detectionTime: new Date().toLocaleString('zh-CN') };
  return { ...mockResults[2], id: `DR${Date.now()}`, detectionTime: new Date().toLocaleString('zh-CN') };
};
