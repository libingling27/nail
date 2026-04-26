from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.consultation import Expert, Consultation

consultation_bp = Blueprint('consultation', __name__)


@consultation_bp.route('/experts', methods=['GET'])
def get_experts():
    specialty = request.args.get('specialty', '')
    sort_by = request.args.get('sort', 'rating')
    search = request.args.get('search', '')

    query = Expert.query

    if specialty and specialty != '全部专科':
        query = query.filter(Expert.specialties.contains(specialty))

    if search:
        query = query.filter(
            db.or_(
                Expert.name.contains(search),
                Expert.hospital.contains(search),
            )
        )

    if sort_by == 'experience':
        query = query.order_by(Expert.experience.desc())
    elif sort_by == 'fee_low':
        query = query.order_by(Expert.fee.asc())
    elif sort_by == 'fee_high':
        query = query.order_by(Expert.fee.desc())
    elif sort_by == 'consults':
        query = query.order_by(Expert.consult_count.desc())
    else:
        query = query.order_by(Expert.rating.desc())

    experts = query.all()
    return jsonify({'experts': [e.to_dict() for e in experts]})


@consultation_bp.route('/book', methods=['POST'])
@jwt_required()
def book_consultation():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({'error': '用户不存在'}), 404

    data = request.get_json()
    expert_id_str = data.get('expertId', '')
    if expert_id_str.startswith('e'):
        expert_db_id = int(expert_id_str[1:])
    else:
        expert_db_id = int(expert_id_str)

    expert = Expert.query.get(expert_db_id)
    if not expert:
        return jsonify({'error': '专家不存在'}), 404

    booking_date = data.get('date', '')
    time_slot = data.get('timeSlot', '')
    symptoms = data.get('symptoms', '')

    if not booking_date or not time_slot:
        return jsonify({'error': '请选择预约日期和时段'}), 400

    existing = Consultation.query.filter_by(
        expert_id=expert_db_id,
        booking_date=booking_date,
        time_slot=time_slot,
        status='pending',
    ).first()
    if existing:
        return jsonify({'error': '该时段已被预约，请选择其他时间'}), 400

    consultation = Consultation(
        user_id=int(user_id),
        expert_id=expert_db_id,
        booking_date=booking_date,
        time_slot=time_slot,
        symptoms=symptoms,
    )
    db.session.add(consultation)
    expert.consult_count += 1
    db.session.commit()

    return jsonify({
        'message': '预约成功',
        'consultation': consultation.to_dict(),
    }), 201


@consultation_bp.route('/my', methods=['GET'])
@jwt_required()
def my_consultations():
    user_id = get_jwt_identity()
    consultations = Consultation.query.filter_by(user_id=int(user_id)).order_by(
        Consultation.created_at.desc()
    ).all()
    return jsonify({'consultations': [c.to_dict() for c in consultations]})


@consultation_bp.route('/specialties', methods=['GET'])
def get_specialties():
    return jsonify({
        'specialties': ['全部专科', '甲真菌病', '银屑病甲', '甲沟炎', '营养不良性甲病变']
    })
