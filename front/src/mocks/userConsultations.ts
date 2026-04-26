export interface ConsultationRecord {
  id: string;
  userId: string;
  expertName: string;
  hospital: string;
  date: string;
  timeSlot: string;
  disease: string;
  status: 'completed' | 'upcoming' | 'cancelled';
  fee: number;
  summary?: string;
}

export const userConsultations: ConsultationRecord[] = [
  {
    id: 'C20260331001',
    userId: 'u003',
    expertName: '陈志远',
    hospital: '北京协和医院',
    date: '2026-03-31',
    timeSlot: '14:00-14:30',
    disease: '甲真菌病',
    status: 'completed',
    fee: 200,
    summary: '确诊为甲真菌病，建议口服特比萘芬疗程12周，配合外用阿莫罗芬甲涂剂。',
  },
  {
    id: 'C20260325002',
    userId: 'u004',
    expertName: '林晓梅',
    hospital: '上海华山医院',
    date: '2026-03-25',
    timeSlot: '09:00-09:30',
    disease: '甲沟炎',
    status: 'completed',
    fee: 150,
    summary: '急性化脓性甲沟炎，切开引流后给予抗生素治疗，嘱患者避免自行修剪指甲。',
  },
  {
    id: 'C20260318003',
    userId: 'u006',
    expertName: '刘建军',
    hospital: '成都华西医院',
    date: '2026-03-18',
    timeSlot: '10:00-10:30',
    disease: '营养不良性甲病变',
    status: 'completed',
    fee: 150,
    summary: '营养性甲病变，检测铁蛋白偏低，建议补铁治疗并复查血常规。',
  },
  {
    id: 'C20260310004',
    userId: 'u005',
    expertName: '王浩然',
    hospital: '广州南方医院',
    date: '2026-03-10',
    timeSlot: '14:30-15:00',
    disease: '银屑病甲',
    status: 'completed',
    fee: 200,
    summary: '银屑病甲确诊，建议外用他克莫司软膏，同时控制原发银屑病治疗。',
  },
  {
    id: 'C20260410005',
    userId: 'u003',
    expertName: '赵美玲',
    hospital: '武汉同济医院',
    date: '2026-04-10',
    timeSlot: '14:00-14:30',
    disease: '甲真菌病（复诊）',
    status: 'upcoming',
    fee: 200,
  },
  {
    id: 'C20260412006',
    userId: 'u004',
    expertName: '陈志远',
    hospital: '北京协和医院',
    date: '2026-04-12',
    timeSlot: '09:30-10:00',
    disease: '甲沟炎（复诊）',
    status: 'upcoming',
    fee: 200,
  },
  {
    id: 'C20260301007',
    userId: 'u007',
    expertName: '张雅文',
    hospital: '杭州市第一人民医院',
    date: '2026-03-01',
    timeSlot: '16:00-16:30',
    disease: '正常甲体检',
    status: 'cancelled',
    fee: 100,
  },
  {
    id: 'C20260220008',
    userId: 'u005',
    expertName: '林晓梅',
    hospital: '上海华山医院',
    date: '2026-02-20',
    timeSlot: '10:00-10:30',
    disease: '银屑病甲',
    status: 'completed',
    fee: 150,
    summary: '初次就诊，初步疑似银屑病甲，建议进一步检测AI筛查结合皮肤活检。',
  },
];
