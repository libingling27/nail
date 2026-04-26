export interface Expert {
  id: string;
  name: string;
  title: string;
  department: string;
  hospital: string;
  specialties: string[];
  experience: number;
  rating: number;
  reviewCount: number;
  consultCount: number;
  avatar: string;
  bio: string;
  availableDays: string[];
  timeSlots: string[];
  fee: number;
  tags: string[];
}

export const experts: Expert[] = [
  {
    id: 'e001',
    name: '陈志远',
    title: '主任医师',
    department: '皮肤科',
    hospital: '北京协和医院',
    specialties: ['甲真菌病', '银屑病甲', '皮肤真菌感染'],
    experience: 22,
    rating: 4.9,
    reviewCount: 312,
    consultCount: 1847,
    avatar: '陈',
    bio: '从事皮肤科临床工作22年，专注于甲病诊疗与研究，发表SCI论文18篇，主持国家级科研项目3项。',
    availableDays: ['2026-04-07', '2026-04-08', '2026-04-09', '2026-04-10', '2026-04-14'],
    timeSlots: ['09:00-09:30', '09:30-10:00', '10:30-11:00', '14:00-14:30', '14:30-15:00', '15:30-16:00'],
    fee: 200,
    tags: ['专家推荐', '响应迅速'],
  },
  {
    id: 'e002',
    name: '林晓梅',
    title: '副主任医师',
    department: '皮肤科',
    hospital: '上海华山医院',
    specialties: ['甲沟炎', '营养不良性甲病变', '甲周疾病'],
    experience: 15,
    rating: 4.8,
    reviewCount: 228,
    consultCount: 1203,
    avatar: '林',
    bio: '专注甲周疾病及营养性甲病的诊疗与预防，擅长综合治疗方案制定，患者好评率持续保持高水平。',
    availableDays: ['2026-04-07', '2026-04-09', '2026-04-11', '2026-04-14', '2026-04-15'],
    timeSlots: ['08:30-09:00', '09:00-09:30', '10:00-10:30', '14:30-15:00', '15:00-15:30'],
    fee: 150,
    tags: ['耐心细致', '好评率高'],
  },
  {
    id: 'e003',
    name: '王浩然',
    title: '主任医师',
    department: '皮肤科',
    hospital: '广州南方医院',
    specialties: ['银屑病甲', '免疫相关甲病', 'AI辅助甲病诊断'],
    experience: 18,
    rating: 4.9,
    reviewCount: 195,
    consultCount: 982,
    avatar: '王',
    bio: '国内甲病AI辅助诊断领域先行者，参与多项智能诊断系统研发，擅长免疫相关甲病的综合治疗。',
    availableDays: ['2026-04-08', '2026-04-10', '2026-04-11', '2026-04-15'],
    timeSlots: ['09:30-10:00', '10:00-10:30', '14:00-14:30', '15:00-15:30', '16:00-16:30'],
    fee: 200,
    tags: ['AI专家', '学术权威'],
  },
  {
    id: 'e004',
    name: '张雅文',
    title: '主治医师',
    department: '全科医学',
    hospital: '杭州市第一人民医院',
    specialties: ['甲真菌病', '甲沟炎', '日常甲病管理'],
    experience: 9,
    rating: 4.7,
    reviewCount: 176,
    consultCount: 756,
    avatar: '张',
    bio: '擅长常见甲病的规范诊疗和日常管理指导，善于与患者沟通，提供个性化治疗建议，预约周期短。',
    availableDays: ['2026-04-07', '2026-04-08', '2026-04-09', '2026-04-10', '2026-04-11', '2026-04-14', '2026-04-15'],
    timeSlots: ['08:00-08:30', '08:30-09:00', '09:00-09:30', '13:30-14:00', '14:00-14:30', '16:00-16:30', '16:30-17:00'],
    fee: 100,
    tags: ['预约便捷', '亲切友善'],
  },
  {
    id: 'e005',
    name: '刘建军',
    title: '副主任医师',
    department: '皮肤科',
    hospital: '成都华西医院',
    specialties: ['营养不良性甲病变', '系统性疾病相关甲病', '甲板重建'],
    experience: 14,
    rating: 4.8,
    reviewCount: 143,
    consultCount: 631,
    avatar: '刘',
    bio: '对系统性疾病引起的继发性甲病变有深入研究，擅长多学科协作诊疗，尤其是营养相关甲病的综合治疗。',
    availableDays: ['2026-04-09', '2026-04-10', '2026-04-14', '2026-04-15'],
    timeSlots: ['09:00-09:30', '10:00-10:30', '10:30-11:00', '14:30-15:00', '15:00-15:30'],
    fee: 150,
    tags: ['多学科协作', '经验丰富'],
  },
  {
    id: 'e006',
    name: '赵美玲',
    title: '主任医师',
    department: '皮肤科',
    hospital: '武汉同济医院',
    specialties: ['甲真菌病', '银屑病甲', '甲外科'],
    experience: 20,
    rating: 4.9,
    reviewCount: 267,
    consultCount: 1534,
    avatar: '赵',
    bio: '在甲病外科治疗与激光辅助治疗领域有丰富经验，主持或参与多项甲病临床研究，患者满意度极高。',
    availableDays: ['2026-04-07', '2026-04-08', '2026-04-11', '2026-04-14'],
    timeSlots: ['08:30-09:00', '09:00-09:30', '14:00-14:30', '15:30-16:00'],
    fee: 200,
    tags: ['外科见长', '权威专家'],
  },
];

export const specialtyFilters = ['全部专科', '甲真菌病', '银屑病甲', '甲沟炎', '营养不良性甲病变'];
