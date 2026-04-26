import os
import json
import uuid
from flask import Blueprint, request, jsonify, send_file, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.user import User
from app.models.detection import DetectionRecord
from app.services.nail_model import get_predictor
from app.utils.helpers import allowed_file, DISEASE_SUGGESTIONS, DISEASE_FEATURES

detection_bp = Blueprint('detection', __name__)


@detection_bp.route('/analyze', methods=['POST'])
@jwt_required()
def analyze():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({'error': '用户不存在'}), 404

    if 'image' not in request.files:
        print(f"[Detection] 400: no 'image' in request.files, keys={list(request.files.keys())}")
        return jsonify({'error': '请上传图片'}), 400

    file = request.files['image']
    if file.filename == '':
        print(f"[Detection] 400: empty filename")
        return jsonify({'error': '未选择文件'}), 400

    allowed = current_app.config['ALLOWED_EXTENSIONS']
    if not allowed_file(file.filename, allowed):
        print(f"[Detection] 400: disallowed ext, filename={file.filename}")
        return jsonify({'error': f'不支持的文件格式: {file.filename}'}), 400

    ext = file.filename.rsplit('.', 1)[1].lower()
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)

    try:
        predictor = get_predictor()
        result = predictor.predict(filepath)
    except Exception as e:
        return jsonify({'error': f'模型预测失败: {str(e)}'}), 500

    disease = result['disease']
    features = DISEASE_FEATURES.get(disease, [])
    suggestions = DISEASE_SUGGESTIONS.get(disease, [])

    record = DetectionRecord(
        user_id=int(user_id),
        risk_level=result['risk_level'],
        risk_score=result['risk_score'],
        suspected_disease=disease,
        confidence=result['confidence'],
        color_score=result['color_score'],
        thickness_score=result['thickness_score'],
        morphology_score=result['morphology_score'],
        features=json.dumps(features, ensure_ascii=False),
        suggestions=json.dumps(suggestions, ensure_ascii=False),
        image_path=filename,
    )
    db.session.add(record)

    user.detection_count += 1
    if result['risk_level'] == 'high':
        user.risk_level = 'high'
    elif result['risk_level'] == 'medium' and user.risk_level != 'high':
        user.risk_level = 'medium'

    db.session.commit()

    return jsonify({
        'result': record.to_detection_result(),
        'allProbs': result['all_probs'],
    })


@detection_bp.route('/image/<int:record_id>', methods=['GET'])
def get_image(record_id):
    record = DetectionRecord.query.get(record_id)
    if not record or not record.image_path:
        return jsonify({'error': '图片不存在'}), 404

    filepath = os.path.join(current_app.config['UPLOAD_FOLDER'], record.image_path)
    if not os.path.exists(filepath):
        return jsonify({'error': '图片文件不存在'}), 404

    return send_file(filepath)
