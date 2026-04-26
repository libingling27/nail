from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from datetime import datetime

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    role = data.get('role', 'user')

    if not email or not password:
        return jsonify({'error': '请填写邮箱和密码'}), 400

    user = User.query.filter_by(email=email, role=role).first()
    if not user or not user.check_password(password):
        msg = '管理员账号或密码错误' if role == 'admin' else '账号或密码错误，请检查后重试'
        return jsonify({'error': msg}), 401

    user.last_active = datetime.utcnow()
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify({
        'token': token,
        'user': user.to_dict(),
    })


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()
    phone = data.get('phone', '').strip()

    if not username or not email or not password:
        return jsonify({'error': '请填写完整注册信息'}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'error': '该邮箱已被注册'}), 400

    user = User(
        username=username,
        email=email,
        role='user',
        phone=phone,
        avatar=username[0] if username else 'U',
    )
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify({
        'token': token,
        'user': user.to_dict(),
    }), 201


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({'error': '用户不存在'}), 404
    return jsonify({'user': user.to_dict()})
