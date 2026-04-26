"""
Initialize database: create tables, seed initial data (users, experts, diseases, sample detections).
Run: python init_db.py
"""
import json
import random
from datetime import datetime, timedelta
from app import create_app, db
from app.models.user import User
from app.models.detection import DetectionRecord
from app.models.consultation import Expert
from app.models.disease import Disease


def seed_users():
    users_data = [
        {'username': '管理员', 'email': 'admin@nailai.com', 'password': 'admin123', 'role': 'admin',
         'phone': '13800138000', 'department': '系统管理部', 'avatar': 'A', 'detection_count': 156, 'risk_level': 'low'},
        {'username': '张医生', 'email': 'zhang@nailai.com', 'password': 'user123', 'role': 'user',
         'phone': '13900139001', 'department': '皮肤科', 'avatar': '张', 'detection_count': 89, 'risk_level': 'low'},
        {'username': '李小华', 'email': 'li@nailai.com', 'password': 'user456', 'role': 'user',
         'phone': '13700137002', 'department': '', 'avatar': '李', 'detection_count': 34, 'risk_level': 'medium'},
        {'username': '王芳', 'email': 'wang@nailai.com', 'password': 'user789', 'role': 'user',
         'phone': '13600136003', 'department': '', 'avatar': '王', 'detection_count': 12, 'risk_level': 'high'},
        {'username': '陈建国', 'email': 'chen@nailai.com', 'password': 'chen111', 'role': 'user',
         'phone': '13500135004', 'department': '全科医学', 'avatar': '陈', 'detection_count': 67, 'risk_level': 'low'},
        {'username': '刘雨晴', 'email': 'liu@nailai.com', 'password': 'liu222', 'role': 'user',
         'phone': '13400134005', 'department': '', 'avatar': '刘', 'detection_count': 5, 'risk_level': 'medium'},
        {'username': '赵明', 'email': 'zhao@nailai.com', 'password': 'zhao333', 'role': 'user',
         'phone': '13300133006', 'department': '皮肤科', 'avatar': '赵', 'detection_count': 23, 'risk_level': 'low'},
    ]
    for data in users_data:
        if User.query.filter_by(email=data['email']).first():
            continue
        u = User(
            username=data['username'], email=data['email'], role=data['role'],
            phone=data['phone'], department=data['department'], avatar=data['avatar'],
            detection_count=data['detection_count'], risk_level=data['risk_level'],
            created_at=datetime(2024, random.randint(1, 12), random.randint(1, 28)),
            last_active=datetime.utcnow() - timedelta(days=random.randint(0, 10)),
        )
        u.set_password(data['password'])
        db.session.add(u)
    db.session.commit()
    print(f"[Seed] {len(users_data)} users seeded")


def seed_diseases():
    diseases_data = [
        {
            'slug': 'psoriasis', 'name': '银屑病甲', 'english_name': 'Nail Psoriasis',
            'prevalence': '患病率约 10-55%（银屑病患者中）', 'accuracy': 94.7,
            'color_tag': 'teal', 'bg_gradient': 'from-teal-50 to-cyan-50', 'icon': 'ri-heart-pulse-line',
            'severity': 'moderate',
            'etiology': ['自身免疫系统异常攻击甲板组织', '遗传因素（家族史增加风险）', '环境因素触发（感染、压力、创伤）', '炎症细胞因子TNF-α、IL-17等过度表达'],
            'symptoms': ['甲板出现点状凹陷（顶针样改变）', '甲剥离（甲板与甲床分离）', '油滴征（黄棕色斑块）', '甲下角化过度，甲板增厚变黄', '甲床充血和甲周红斑'],
            'prevention': ['避免甲部外伤，规范修剪指甲', '积极控制银屑病原发疾病', '保持手部清洁，避免潮湿环境', '定期随访皮肤科，早期干预治疗'],
            'image_url': 'https://readdy.ai/api/search-image?query=close-up%20medical%20image%20showing%20nail%20psoriasis%20with%20pitting%20onycholysis%20thickening%20yellowish%20discoloration%20on%20white%20clinical%20background&width=400&height=300&seq=ps001&orientation=landscape',
            'features': [{'label': '颜色异常', 'score': 72}, {'label': '厚度异常', 'score': 68}, {'label': '形态异常', 'score': 85}],
        },
        {
            'slug': 'onychomycosis', 'name': '甲真菌病', 'english_name': 'Onychomycosis',
            'prevalence': '全球患病率约 5-10%，老年人可达 20%', 'accuracy': 97.2,
            'color_tag': 'cyan', 'bg_gradient': 'from-cyan-50 to-sky-50', 'icon': 'ri-microscope-line',
            'severity': 'severe',
            'etiology': ['皮肤癣菌（红色毛癣菌最常见）感染', '念珠菌和非皮肤癣菌霉菌感染', '免疫功能低下（糖尿病、HIV等基础疾病）', '长期穿着不透气鞋袜，潮湿环境'],
            'symptoms': ['甲板变黄、变白或变棕色', '甲板增厚、质脆易碎', '甲下角质堆积（甲下角化过度）', '甲板表面粗糙，失去光泽', '严重时甲板完全破坏脱落'],
            'prevention': ['保持足部清洁干燥，穿透气性好的鞋袜', '避免在公共浴室、泳池赤足行走', '定期修剪指甲，避免甲损伤', '不与他人共用指甲剪等个人物品'],
            'image_url': 'https://readdy.ai/api/search-image?query=medical%20close-up%20photograph%20of%20onychomycosis%20fungal%20nail%20infection&width=400&height=300&seq=om002&orientation=landscape',
            'features': [{'label': '颜色异常', 'score': 91}, {'label': '厚度异常', 'score': 88}, {'label': '形态异常', 'score': 76}],
        },
        {
            'slug': 'paronychia', 'name': '甲沟炎', 'english_name': 'Paronychia',
            'prevalence': '临床常见，约占甲部疾病 35%', 'accuracy': 95.8,
            'color_tag': 'emerald', 'bg_gradient': 'from-emerald-50 to-teal-50', 'icon': 'ri-alert-line',
            'severity': 'moderate',
            'etiology': ['细菌感染（金黄色葡萄球菌最常见）', '念珠菌感染（多见于长期接触水者）', '甲嵌顿（嵌甲）引发的慢性刺激', '美甲操作不当损伤甲沟'],
            'symptoms': ['甲沟部位红肿、疼痛、压痛', '甲沟皮肤充血，局部发热', '化脓性甲沟炎见脓液积聚', '慢性者见甲沟皮肤增厚，甲板变形', '严重者发展为甲周蜂窝织炎'],
            'prevention': ['正确修剪指甲，避免剪甲过短', '避免长时间浸泡于水中（戴防水手套）', '甲嵌顿者及时就医处理', '美甲时选择正规机构，避免损伤甲沟'],
            'image_url': 'https://readdy.ai/api/search-image?query=medical%20photograph%20of%20acute%20paronychia%20nail%20infection&width=400&height=300&seq=pa003&orientation=landscape',
            'features': [{'label': '颜色异常', 'score': 82}, {'label': '厚度异常', 'score': 45}, {'label': '形态异常', 'score': 79}],
        },
        {
            'slug': 'dystrophic', 'name': '营养不良性甲病变', 'english_name': 'Nail Dystrophy',
            'prevalence': '与系统性疾病相关，患病率约 3-8%', 'accuracy': 92.3,
            'color_tag': 'sky', 'bg_gradient': 'from-sky-50 to-indigo-50', 'icon': 'ri-shield-cross-line',
            'severity': 'mild',
            'etiology': ['全身营养缺乏（铁、锌、生物素等微量元素不足）', '系统性疾病（贫血、甲状腺功能异常、肾病）', '药物副作用（化疗药物、维A酸类）', '慢性皮肤病继发改变'],
            'symptoms': ['甲板变薄、质软，易弯曲撕裂', '甲表面出现纵嵴或横沟（Beau线）', '匙状甲（甲板中央凹陷如匙形）', '甲变白（白甲症）或出现半白甲', '甲生长缓慢，甲板光泽消失'],
            'prevention': ['均衡饮食，补充铁、锌、生物素等营养素', '积极治疗原发系统性疾病', '避免外伤，温和护理指甲', '定期体检，及时发现营养缺乏问题'],
            'image_url': 'https://readdy.ai/api/search-image?query=medical%20photograph%20showing%20nail%20dystrophy%20koilonychia&width=400&height=300&seq=dy004&orientation=landscape',
            'features': [{'label': '颜色异常', 'score': 58}, {'label': '厚度异常', 'score': 74}, {'label': '形态异常', 'score': 89}],
        },
    ]
    for data in diseases_data:
        if Disease.query.filter_by(slug=data['slug']).first():
            continue
        d = Disease(
            slug=data['slug'], name=data['name'], english_name=data['english_name'],
            prevalence=data['prevalence'], accuracy=data['accuracy'],
            color_tag=data['color_tag'], bg_gradient=data['bg_gradient'], icon=data['icon'],
            etiology=json.dumps(data['etiology'], ensure_ascii=False),
            symptoms=json.dumps(data['symptoms'], ensure_ascii=False),
            prevention=json.dumps(data['prevention'], ensure_ascii=False),
            image_url=data['image_url'],
            features=json.dumps(data['features'], ensure_ascii=False),
            severity=data['severity'],
        )
        db.session.add(d)
    db.session.commit()
    print(f"[Seed] {len(diseases_data)} diseases seeded")


def seed_experts():
    experts_data = [
        {'name': '陈志远', 'title': '主任医师', 'department': '皮肤科', 'hospital': '北京协和医院',
         'specialties': ['甲真菌病', '银屑病甲', '皮肤真菌感染'], 'experience': 22, 'rating': 4.9,
         'review_count': 312, 'consult_count': 1847, 'avatar': '陈',
         'bio': '从事皮肤科临床工作22年，专注于甲病诊疗与研究，发表SCI论文18篇。',
         'available_days': ['2026-04-07', '2026-04-08', '2026-04-09', '2026-04-10', '2026-04-14'],
         'time_slots': ['09:00-09:30', '09:30-10:00', '10:30-11:00', '14:00-14:30', '14:30-15:00', '15:30-16:00'],
         'fee': 200, 'tags': ['专家推荐', '响应迅速']},
        {'name': '林晓梅', 'title': '副主任医师', 'department': '皮肤科', 'hospital': '上海华山医院',
         'specialties': ['甲沟炎', '营养不良性甲病变', '甲周疾病'], 'experience': 15, 'rating': 4.8,
         'review_count': 228, 'consult_count': 1203, 'avatar': '林',
         'bio': '专注甲周疾病及营养性甲病的诊疗与预防。',
         'available_days': ['2026-04-07', '2026-04-09', '2026-04-11', '2026-04-14', '2026-04-15'],
         'time_slots': ['08:30-09:00', '09:00-09:30', '10:00-10:30', '14:30-15:00', '15:00-15:30'],
         'fee': 150, 'tags': ['耐心细致', '好评率高']},
        {'name': '王浩然', 'title': '主任医师', 'department': '皮肤科', 'hospital': '广州南方医院',
         'specialties': ['银屑病甲', '免疫相关甲病', 'AI辅助甲病诊断'], 'experience': 18, 'rating': 4.9,
         'review_count': 195, 'consult_count': 982, 'avatar': '王',
         'bio': '国内甲病AI辅助诊断领域先行者。',
         'available_days': ['2026-04-08', '2026-04-10', '2026-04-11', '2026-04-15'],
         'time_slots': ['09:30-10:00', '10:00-10:30', '14:00-14:30', '15:00-15:30', '16:00-16:30'],
         'fee': 200, 'tags': ['AI专家', '学术权威']},
        {'name': '张雅文', 'title': '主治医师', 'department': '全科医学', 'hospital': '杭州市第一人民医院',
         'specialties': ['甲真菌病', '甲沟炎', '日常甲病管理'], 'experience': 9, 'rating': 4.7,
         'review_count': 176, 'consult_count': 756, 'avatar': '张',
         'bio': '擅长常见甲病的规范诊疗和日常管理指导。',
         'available_days': ['2026-04-07', '2026-04-08', '2026-04-09', '2026-04-10', '2026-04-11', '2026-04-14', '2026-04-15'],
         'time_slots': ['08:00-08:30', '08:30-09:00', '09:00-09:30', '13:30-14:00', '14:00-14:30', '16:00-16:30', '16:30-17:00'],
         'fee': 100, 'tags': ['预约便捷', '亲切友善']},
        {'name': '刘建军', 'title': '副主任医师', 'department': '皮肤科', 'hospital': '成都华西医院',
         'specialties': ['营养不良性甲病变', '系统性疾病相关甲病', '甲板重建'], 'experience': 14, 'rating': 4.8,
         'review_count': 143, 'consult_count': 631, 'avatar': '刘',
         'bio': '擅长多学科协作诊疗营养相关甲病。',
         'available_days': ['2026-04-09', '2026-04-10', '2026-04-14', '2026-04-15'],
         'time_slots': ['09:00-09:30', '10:00-10:30', '10:30-11:00', '14:30-15:00', '15:00-15:30'],
         'fee': 150, 'tags': ['多学科协作', '经验丰富']},
        {'name': '赵美玲', 'title': '主任医师', 'department': '皮肤科', 'hospital': '武汉同济医院',
         'specialties': ['甲真菌病', '银屑病甲', '甲外科'], 'experience': 20, 'rating': 4.9,
         'review_count': 267, 'consult_count': 1534, 'avatar': '赵',
         'bio': '在甲病外科治疗与激光辅助治疗领域有丰富经验。',
         'available_days': ['2026-04-07', '2026-04-08', '2026-04-11', '2026-04-14'],
         'time_slots': ['08:30-09:00', '09:00-09:30', '14:00-14:30', '15:30-16:00'],
         'fee': 200, 'tags': ['外科见长', '权威专家']},
    ]
    for data in experts_data:
        if Expert.query.filter_by(name=data['name']).first():
            continue
        e = Expert(
            name=data['name'], title=data['title'], department=data['department'],
            hospital=data['hospital'],
            specialties=json.dumps(data['specialties'], ensure_ascii=False),
            experience=data['experience'], rating=data['rating'],
            review_count=data['review_count'], consult_count=data['consult_count'],
            avatar=data['avatar'], bio=data['bio'],
            available_days=json.dumps(data['available_days'], ensure_ascii=False),
            time_slots=json.dumps(data['time_slots'], ensure_ascii=False),
            fee=data['fee'],
            tags=json.dumps(data['tags'], ensure_ascii=False),
        )
        db.session.add(e)
    db.session.commit()
    print(f"[Seed] {len(experts_data)} experts seeded")


def seed_sample_detections():
    """Create sample detection records so dashboard / reports have data"""
    users = User.query.filter(User.role == 'user').all()
    if not users:
        return

    diseases_cfg = [
        ('甲真菌病', 'high', 78, 94.7, 88, 91, 76),
        ('银屑病甲', 'medium', 58, 89.2, 65, 72, 88),
        ('正常甲', 'low', 18, 97.1, 12, 22, 15),
        ('甲沟炎', 'medium', 55, 91.5, 82, 45, 79),
        ('营养不良性甲病变', 'high', 81, 92.3, 58, 74, 89),
    ]

    features_map = {
        '甲真菌病': ['甲板呈黄褐色变色', '甲下角质堆积明显', '甲板增厚', '甲表面失去光泽', '远端游离缘碎裂'],
        '银屑病甲': ['甲板多处顶针样凹陷', '油滴征阳性', '轻度甲剥离', '甲周轻度红斑'],
        '正常甲': ['甲板颜色均匀', '甲面光滑', '甲厚度正常', '甲周皮肤无异常'],
        '甲沟炎': ['甲沟部位红肿充血', '甲周皮肤轻度肿胀', '近端甲沟压痛', '无明显脓液积聚'],
        '营养不良性甲病变': ['甲板变薄', '甲表面多处纵嵴明显', '匙状甲', '甲板光泽丧失'],
    }

    suggestions_map = {
        '甲真菌病': ['建议皮肤科真菌镜检和培养确诊', '使用外用抗真菌药', '保持足部干燥'],
        '银屑病甲': ['建议皮肤科就诊', '外用钙调磷酸酶抑制剂', '定期复查'],
        '正常甲': ['继续保持良好指甲卫生习惯', '均衡饮食', '定期复查'],
        '甲沟炎': ['建议前往皮肤科确诊', '可局部外用碘伏消毒', '避免过度修剪指甲'],
        '营养不良性甲病变': ['补充铁剂、锌和生物素', '排查系统性疾病', '温和护理'],
    }

    now = datetime.utcnow()
    count = 0
    for day_offset in range(30):
        dt = now - timedelta(days=day_offset)
        n_records = random.randint(2, 6)
        for _ in range(n_records):
            user = random.choice(users)
            cfg = random.choice(diseases_cfg)
            disease, risk, score, conf, c, t, m = cfg
            jitter = lambda v: max(0, min(100, v + random.randint(-10, 10)))

            record = DetectionRecord(
                user_id=user.id,
                risk_level=risk,
                risk_score=jitter(score),
                suspected_disease=disease,
                confidence=round(conf + random.uniform(-3, 3), 1),
                color_score=jitter(c),
                thickness_score=jitter(t),
                morphology_score=jitter(m),
                features=json.dumps(features_map.get(disease, []), ensure_ascii=False),
                suggestions=json.dumps(suggestions_map.get(disease, []), ensure_ascii=False),
                image_path='',
                detection_time=dt - timedelta(hours=random.randint(0, 12), minutes=random.randint(0, 59)),
            )
            db.session.add(record)
            count += 1

    db.session.commit()
    print(f"[Seed] {count} sample detection records seeded")


def main():
    app = create_app()
    with app.app_context():
        print("[Init] Creating all tables...")
        db.create_all()
        print("[Init] Tables created.")

        seed_users()
        seed_diseases()
        seed_experts()
        seed_sample_detections()
        print("[Init] Database initialization complete!")


if __name__ == '__main__':
    main()
