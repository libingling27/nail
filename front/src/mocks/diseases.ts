export interface Disease {
  id: string;
  name: string;
  englishName: string;
  prevalence: string;
  accuracy: number;
  colorTag: string;
  bgGradient: string;
  icon: string;
  etiology: string[];
  symptoms: string[];
  prevention: string[];
  imageUrl: string;
  features: { label: string; score: number }[];
  severity: 'mild' | 'moderate' | 'severe';
}

export const diseases: Disease[] = [
  {
    id: 'psoriasis',
    name: '银屑病甲',
    englishName: 'Nail Psoriasis',
    prevalence: '患病率约 10-55%（银屑病患者中）',
    accuracy: 94.7,
    colorTag: 'teal',
    bgGradient: 'from-teal-50 to-cyan-50',
    icon: 'ri-heart-pulse-line',
    etiology: [
      '自身免疫系统异常攻击甲板组织',
      '遗传因素（家族史增加风险）',
      '环境因素触发（感染、压力、创伤）',
      '炎症细胞因子TNF-α、IL-17等过度表达',
    ],
    symptoms: [
      '甲板出现点状凹陷（顶针样改变）',
      '甲剥离（甲板与甲床分离）',
      '油滴征（黄棕色斑块）',
      '甲下角化过度，甲板增厚变黄',
      '甲床充血和甲周红斑',
    ],
    prevention: [
      '避免甲部外伤，规范修剪指甲',
      '积极控制银屑病原发疾病',
      '保持手部清洁，避免潮湿环境',
      '定期随访皮肤科，早期干预治疗',
    ],
    imageUrl: 'https://readdy.ai/api/search-image?query=close-up%20medical%20image%20showing%20nail%20psoriasis%20with%20pitting%20onycholysis%20thickening%20yellowish%20discoloration%20on%20white%20clinical%20background%2C%20high%20resolution%20dermatology%20photograph&width=400&height=300&seq=ps001&orientation=landscape',
    features: [
      { label: '颜色异常', score: 72 },
      { label: '厚度异常', score: 68 },
      { label: '形态异常', score: 85 },
    ],
    severity: 'moderate',
  },
  {
    id: 'onychomycosis',
    name: '甲真菌病',
    englishName: 'Onychomycosis',
    prevalence: '全球患病率约 5-10%，老年人可达 20%',
    accuracy: 97.2,
    colorTag: 'cyan',
    bgGradient: 'from-cyan-50 to-sky-50',
    icon: 'ri-microscope-line',
    etiology: [
      '皮肤癣菌（红色毛癣菌最常见）感染',
      '念珠菌和非皮肤癣菌霉菌感染',
      '免疫功能低下（糖尿病、HIV等基础疾病）',
      '长期穿着不透气鞋袜，潮湿环境',
    ],
    symptoms: [
      '甲板变黄、变白或变棕色',
      '甲板增厚、质脆易碎',
      '甲下角质堆积（甲下角化过度）',
      '甲板表面粗糙，失去光泽',
      '严重时甲板完全破坏脱落',
    ],
    prevention: [
      '保持足部清洁干燥，穿透气性好的鞋袜',
      '避免在公共浴室、泳池赤足行走',
      '定期修剪指甲，避免甲损伤',
      '不与他人共用指甲剪等个人物品',
    ],
    imageUrl: 'https://readdy.ai/api/search-image?query=medical%20close-up%20photograph%20of%20onychomycosis%20fungal%20nail%20infection%20showing%20yellow%20brown%20thickened%20brittle%20nail%20on%20clean%20white%20clinical%20background%2C%20dermatology%20reference%20image&width=400&height=300&seq=om002&orientation=landscape',
    features: [
      { label: '颜色异常', score: 91 },
      { label: '厚度异常', score: 88 },
      { label: '形态异常', score: 76 },
    ],
    severity: 'severe',
  },
  {
    id: 'paronychia',
    name: '甲沟炎',
    englishName: 'Paronychia',
    prevalence: '临床常见，约占甲部疾病 35%',
    accuracy: 95.8,
    colorTag: 'emerald',
    bgGradient: 'from-emerald-50 to-teal-50',
    icon: 'ri-alert-line',
    etiology: [
      '细菌感染（金黄色葡萄球菌最常见）',
      '念珠菌感染（多见于长期接触水者）',
      '甲嵌顿（嵌甲）引发的慢性刺激',
      '美甲操作不当损伤甲沟',
    ],
    symptoms: [
      '甲沟部位红肿、疼痛、压痛',
      '甲沟皮肤充血，局部发热',
      '化脓性甲沟炎见脓液积聚',
      '慢性者见甲沟皮肤增厚，甲板变形',
      '严重者发展为甲周蜂窝织炎',
    ],
    prevention: [
      '正确修剪指甲，避免剪甲过短',
      '避免长时间浸泡于水中（戴防水手套）',
      '甲嵌顿者及时就医处理',
      '美甲时选择正规机构，避免损伤甲沟',
    ],
    imageUrl: 'https://readdy.ai/api/search-image?query=medical%20photograph%20of%20acute%20paronychia%20nail%20infection%20showing%20red%20swollen%20inflamed%20nail%20fold%20with%20pus%20on%20isolated%20white%20clinical%20background%2C%20dermatology%20diagnosis%20image&width=400&height=300&seq=pa003&orientation=landscape',
    features: [
      { label: '颜色异常', score: 82 },
      { label: '厚度异常', score: 45 },
      { label: '形态异常', score: 79 },
    ],
    severity: 'moderate',
  },
  {
    id: 'dystrophic',
    name: '营养不良性甲病变',
    englishName: 'Nail Dystrophy',
    prevalence: '与系统性疾病相关，患病率约 3-8%',
    accuracy: 92.3,
    colorTag: 'sky',
    bgGradient: 'from-sky-50 to-indigo-50',
    icon: 'ri-shield-cross-line',
    etiology: [
      '全身营养缺乏（铁、锌、生物素等微量元素不足）',
      '系统性疾病（贫血、甲状腺功能异常、肾病）',
      '药物副作用（化疗药物、维A酸类）',
      '慢性皮肤病继发改变',
    ],
    symptoms: [
      '甲板变薄、质软，易弯曲撕裂',
      '甲表面出现纵嵴或横沟（Beau线）',
      '匙状甲（甲板中央凹陷如匙形）',
      '甲变白（白甲症）或出现半白甲',
      '甲生长缓慢，甲板光泽消失',
    ],
    prevention: [
      '均衡饮食，补充铁、锌、生物素等营养素',
      '积极治疗原发系统性疾病',
      '避免外伤，温和护理指甲',
      '定期体检，及时发现营养缺乏问题',
    ],
    imageUrl: 'https://readdy.ai/api/search-image?query=medical%20photograph%20showing%20nail%20dystrophy%20with%20koilonychia%20spoon%20nails%20ridges%20thin%20brittle%20nail%20plate%20on%20clean%20white%20clinical%20background%2C%20dermatology%20reference%20photograph&width=400&height=300&seq=dy004&orientation=landscape',
    features: [
      { label: '颜色异常', score: 58 },
      { label: '厚度异常', score: 74 },
      { label: '形态异常', score: 89 },
    ],
    severity: 'mild',
  },
];
