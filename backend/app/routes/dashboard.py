from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.detection import DetectionRecord
from datetime import datetime, timedelta
from sqlalchemy import func

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_stats():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({'error': '用户不存在'}), 404

    today = datetime.utcnow().date()
    yesterday = today - timedelta(days=1)

    if user.role == 'admin':
        today_detections = DetectionRecord.query.filter(
            func.date(DetectionRecord.detection_time) == today
        ).count()
        yesterday_detections = DetectionRecord.query.filter(
            func.date(DetectionRecord.detection_time) == yesterday
        ).count()

        high_risk_today = DetectionRecord.query.filter(
            func.date(DetectionRecord.detection_time) == today,
            DetectionRecord.risk_level == 'high'
        ).count()
        high_risk_yesterday = DetectionRecord.query.filter(
            func.date(DetectionRecord.detection_time) == yesterday,
            DetectionRecord.risk_level == 'high'
        ).count()

        week_ago = today - timedelta(days=7)
        active_users = User.query.filter(User.last_active >= week_ago).count()
        prev_week = week_ago - timedelta(days=7)
        prev_active = User.query.filter(
            User.last_active >= prev_week, User.last_active < week_ago
        ).count()

        total_detections = DetectionRecord.query.count()
        accuracy = 96.4

        return jsonify({
            'todayDetections': today_detections,
            'todayChange': today_detections - yesterday_detections,
            'highRiskCases': high_risk_today,
            'highRiskChange': high_risk_today - high_risk_yesterday,
            'activeUsers': active_users,
            'activeUsersChange': active_users - prev_active,
            'modelAccuracy': accuracy,
            'modelVersion': 'v2.3.1',
            'avgResponseTime': '1.2s',
            'modelStatus': 'online',
            'totalDetections': total_detections,
        })
    else:
        my_total = DetectionRecord.query.filter_by(user_id=int(user_id)).count()
        my_high = DetectionRecord.query.filter_by(user_id=int(user_id), risk_level='high').count()
        my_month = DetectionRecord.query.filter(
            DetectionRecord.user_id == int(user_id),
            DetectionRecord.detection_time >= today - timedelta(days=30)
        ).count()

        return jsonify({
            'myDetections': my_total,
            'myHighRisk': my_high,
            'myMonthDetections': my_month,
            'modelAccuracy': 96.4,
            'modelVersion': 'v2.3.1',
            'modelStatus': 'online',
        })


@dashboard_bp.route('/trend', methods=['GET'])
@jwt_required()
def get_trend():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    days = request.args.get('days', 7, type=int)
    today = datetime.utcnow().date()

    trend_data = []
    for i in range(days - 1, -1, -1):
        d = today - timedelta(days=i)
        query = DetectionRecord.query.filter(func.date(DetectionRecord.detection_time) == d)
        if user.role != 'admin':
            query = query.filter_by(user_id=int(user_id))
        count = query.count()
        trend_data.append({'date': d.strftime('%m-%d'), 'count': count})

    return jsonify({'trend': trend_data})


@dashboard_bp.route('/recent-reports', methods=['GET'])
@jwt_required()
def get_recent_reports():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))

    query = DetectionRecord.query.order_by(DetectionRecord.detection_time.desc())
    if user.role != 'admin':
        query = query.filter_by(user_id=int(user_id))

    recent = query.limit(5).all()
    reports = []
    for r in recent:
        reports.append({
            'id': f"R{r.detection_time.strftime('%Y%m%d')}{str(r.id).zfill(3)}",
            'userName': r.user.username if r.user else '',
            'date': r.detection_time.strftime('%Y-%m-%d %H:%M'),
            'disease': r.suspected_disease,
            'riskLevel': r.risk_level,
            'score': r.risk_score,
        })

    return jsonify({'reports': reports})


@dashboard_bp.route('/disease-distribution', methods=['GET'])
@jwt_required()
def get_disease_distribution():
    results = db.session.query(
        DetectionRecord.suspected_disease,
        func.count(DetectionRecord.id)
    ).group_by(DetectionRecord.suspected_disease).all()

    colors = {
        '甲真菌病': '#0891b2',
        '银屑病甲': '#0d9488',
        '甲沟炎': '#10b981',
        '营养不良性甲病变': '#6ee7b7',
        '正常甲': '#94a3b8',
    }

    distribution = [
        {'name': name, 'value': count, 'color': colors.get(name, '#94a3b8')}
        for name, count in results if name != '正常甲'
    ]

    return jsonify({'distribution': distribution})
