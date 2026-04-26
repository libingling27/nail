import os
from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request


DISEASE_SUGGESTIONS = {
    '正常甲': [
        '未检测到明显异常，继续保持良好指甲卫生习惯',
        '定期修剪指甲，避免过度修剪',
        '均衡饮食，补充足够营养',
        '建议每6-12个月复查一次',
    ],
    '甲真菌病': [
        '建议前往皮肤科进行真菌镜检和培养确诊',
        '可使用外用抗真菌药（如阿莫罗芬甲涂剂）',
        '严重者考虑口服特比萘芬或伊曲康唑',
        '治疗周期通常需要3-6个月，请坚持用药',
        '保持足部干燥，穿透气鞋袜，避免复发',
    ],
    '银屑病甲': [
        '建议皮肤科就诊，结合银屑病病史综合评估',
        '外用钙调磷酸酶抑制剂（他克莫司）或糖皮质激素',
        '避免甲部外伤和刺激',
        '定期复查，监测病情进展',
    ],
    '甲沟炎': [
        '建议前往皮肤科确诊',
        '可局部外用碘伏消毒',
        '抗菌药膏涂抹甲沟处',
        '避免过度修剪指甲',
        '如红肿加重需就医引流',
    ],
    '营养不良性甲病变': [
        '建议检测血液铁、锌、生物素水平',
        '补充复合维生素及微量元素',
        '积极排查系统性疾病（贫血/甲状腺）',
        '避免指甲外伤，温和护理',
        '建议3个月后复查',
    ],
}

DISEASE_FEATURES = {
    '正常甲': [
        '甲板颜色均匀，呈淡粉色',
        '甲面光滑，无明显纵嵴',
        '甲厚度正常范围内',
        '甲周皮肤无异常',
    ],
    '甲真菌病': [
        '甲板呈黄褐色变色',
        '甲下角质堆积明显',
        '甲板增厚（正常0.5-0.75mm）',
        '甲表面失去光泽，质地粗糙',
        '远端游离缘碎裂',
    ],
    '银屑病甲': [
        '甲板多处顶针样凹陷（点状凹陷）',
        '油滴征阳性（甲床黄棕色斑块）',
        '轻度甲剥离（远端）',
        '甲周轻度红斑',
    ],
    '甲沟炎': [
        '甲沟部位红肿充血',
        '甲周皮肤轻度肿胀',
        '近端甲沟压痛',
        '可见脓液积聚或无明显脓液',
    ],
    '营养不良性甲病变': [
        '甲板变薄，质软易弯曲',
        '甲表面多处纵嵴明显',
        '匙状甲（甲中央凹陷）',
        '甲板光泽丧失',
    ],
}


def allowed_file(filename, allowed_extensions):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        from app.models.user import User
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        if not user or user.role != 'admin':
            return jsonify({'error': '需要管理员权限'}), 403
        return fn(*args, **kwargs)
    return wrapper
