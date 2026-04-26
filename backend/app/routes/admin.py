from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app import db
from app.models.user import User
from app.models.detection import DetectionRecord
from app.utils.helpers import admin_required
from sqlalchemy import func

admin_bp = Blueprint('admin', __name__)


@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    role_filter = request.args.get('role', '')
    risk_filter = request.args.get('riskLevel', '')
    search = request.args.get('search', '')
    sort_by = request.args.get('sort', 'newest')

    query = User.query

    if role_filter and role_filter != 'all':
        query = query.filter_by(role=role_filter)

    if risk_filter and risk_filter != 'all':
        query = query.filter_by(risk_level=risk_filter)

    if search:
        query = query.filter(
            db.or_(
                User.username.contains(search),
                User.email.contains(search),
            )
        )

    if sort_by == 'oldest':
        query = query.order_by(User.created_at.asc())
    elif sort_by == 'detections':
        query = query.order_by(User.detection_count.desc())
    elif sort_by == 'active':
        query = query.order_by(User.last_active.desc())
    else:
        query = query.order_by(User.created_at.desc())

    users = query.all()

    total_users = User.query.count()
    admin_count = User.query.filter_by(role='admin').count()
    active_today = User.query.filter(
        func.date(User.last_active) == func.current_date()
    ).count()
    high_risk_users = User.query.filter_by(risk_level='high').count()

    return jsonify({
        'users': [u.to_dict() for u in users],
        'stats': {
            'totalUsers': total_users,
            'adminCount': admin_count,
            'activeToday': active_today,
            'highRiskUsers': high_risk_users,
        },
    })


@admin_bp.route('/users/<int:user_id>/role', methods=['PUT'])
@admin_required
def toggle_role(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': '用户不存在'}), 404

    data = request.get_json()
    new_role = data.get('role', 'user')
    if new_role not in ('user', 'admin'):
        return jsonify({'error': '无效角色'}), 400

    user.role = new_role
    db.session.commit()

    return jsonify({'user': user.to_dict()})


@admin_bp.route('/users/<int:user_id>', methods=['GET'])
@admin_required
def get_user_detail(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': '用户不存在'}), 404

    recent_detections = DetectionRecord.query.filter_by(
        user_id=user_id
    ).order_by(DetectionRecord.detection_time.desc()).limit(5).all()

    return jsonify({
        'user': user.to_dict(),
        'recentDetections': [d.to_dict() for d in recent_detections],
    })


@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': '用户不存在'}), 404

    if user.role == 'admin':
        return jsonify({'error': '不能删除管理员账号'}), 400

    DetectionRecord.query.filter_by(user_id=user_id).delete()
    db.session.delete(user)
    db.session.commit()

    return jsonify({'message': '用户已删除'})
