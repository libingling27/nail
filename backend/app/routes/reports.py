from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.detection import DetectionRecord
from app.models.user import User

reports_bp = Blueprint('reports', __name__)


@reports_bp.route('', methods=['GET'])
@jwt_required()
def get_reports():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({'error': '用户不存在'}), 404

    query = DetectionRecord.query

    if user.role != 'admin':
        query = query.filter_by(user_id=int(user_id))

    risk_filter = request.args.get('riskLevel', '')
    if risk_filter and risk_filter != 'all':
        query = query.filter_by(risk_level=risk_filter)

    disease_filter = request.args.get('disease', '')
    if disease_filter and disease_filter != '全部':
        query = query.filter(DetectionRecord.suspected_disease.contains(disease_filter))

    sort_by = request.args.get('sort', 'newest')
    if sort_by == 'oldest':
        query = query.order_by(DetectionRecord.detection_time.asc())
    elif sort_by == 'risk_high':
        query = query.order_by(DetectionRecord.risk_score.desc())
    elif sort_by == 'risk_low':
        query = query.order_by(DetectionRecord.risk_score.asc())
    else:
        query = query.order_by(DetectionRecord.detection_time.desc())

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    reports = [r.to_dict() for r in pagination.items]

    total_records = DetectionRecord.query
    if user.role != 'admin':
        total_records = total_records.filter_by(user_id=int(user_id))

    total = total_records.count()
    high_risk = total_records.filter_by(risk_level='high').count()
    medium_risk = total_records.filter_by(risk_level='medium').count()
    low_risk = total_records.filter_by(risk_level='low').count()

    return jsonify({
        'reports': reports,
        'total': pagination.total,
        'page': page,
        'pages': pagination.pages,
        'summary': {
            'total': total,
            'highRisk': high_risk,
            'mediumRisk': medium_risk,
            'lowRisk': low_risk,
        },
    })


@reports_bp.route('/<int:record_id>', methods=['GET'])
@jwt_required()
def get_report_detail(record_id):
    user_id = get_jwt_identity()
    record = DetectionRecord.query.get(record_id)
    if not record:
        return jsonify({'error': '报告不存在'}), 404

    user = User.query.get(int(user_id))
    if user.role != 'admin' and record.user_id != int(user_id):
        return jsonify({'error': '无权查看此报告'}), 403

    return jsonify({'report': record.to_dict()})
