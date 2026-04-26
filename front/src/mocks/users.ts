export interface MockUser {
  id: string;
  username: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  createdAt: string;
  lastActive: string;
  detectionCount: number;
  riskLevel: 'low' | 'medium' | 'high';
  avatar: string;
  phone: string;
  department?: string;
}

export const mockUsers: MockUser[] = [
  {
    id: 'u001',
    username: '管理员',
    email: 'admin@nailai.com',
    password: 'admin123',
    role: 'admin',
    createdAt: '2024-01-10',
    lastActive: '2026-04-01',
    detectionCount: 156,
    riskLevel: 'low',
    avatar: 'A',
    phone: '13800138000',
    department: '系统管理部',
  },
  {
    id: 'u002',
    username: '张医生',
    email: 'zhang@nailai.com',
    password: 'user123',
    role: 'user',
    createdAt: '2024-03-15',
    lastActive: '2026-03-30',
    detectionCount: 89,
    riskLevel: 'low',
    avatar: '张',
    phone: '13900139001',
    department: '皮肤科',
  },
  {
    id: 'u003',
    username: '李小华',
    email: 'li@nailai.com',
    password: 'user456',
    role: 'user',
    createdAt: '2024-05-20',
    lastActive: '2026-03-28',
    detectionCount: 34,
    riskLevel: 'medium',
    avatar: '李',
    phone: '13700137002',
  },
  {
    id: 'u004',
    username: '王芳',
    email: 'wang@nailai.com',
    password: 'user789',
    role: 'user',
    createdAt: '2024-07-08',
    lastActive: '2026-03-25',
    detectionCount: 12,
    riskLevel: 'high',
    avatar: '王',
    phone: '13600136003',
  },
  {
    id: 'u005',
    username: '陈建国',
    email: 'chen@nailai.com',
    password: 'chen111',
    role: 'user',
    createdAt: '2024-09-12',
    lastActive: '2026-03-20',
    detectionCount: 67,
    riskLevel: 'low',
    avatar: '陈',
    phone: '13500135004',
    department: '全科医学',
  },
  {
    id: 'u006',
    username: '刘雨晴',
    email: 'liu@nailai.com',
    password: 'liu222',
    role: 'user',
    createdAt: '2025-01-05',
    lastActive: '2026-03-18',
    detectionCount: 5,
    riskLevel: 'medium',
    avatar: '刘',
    phone: '13400134005',
  },
  {
    id: 'u007',
    username: '赵明',
    email: 'zhao@nailai.com',
    password: 'zhao333',
    role: 'user',
    createdAt: '2025-02-18',
    lastActive: '2026-03-15',
    detectionCount: 23,
    riskLevel: 'low',
    avatar: '赵',
    phone: '13300133006',
    department: '皮肤科',
  },
];
