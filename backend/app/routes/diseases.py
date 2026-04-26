from flask import Blueprint, jsonify
from app.models.disease import Disease

diseases_bp = Blueprint('diseases', __name__)


@diseases_bp.route('', methods=['GET'])
def get_diseases():
    diseases = Disease.query.all()
    return jsonify({'diseases': [d.to_dict() for d in diseases]})


@diseases_bp.route('/<slug>', methods=['GET'])
def get_disease(slug):
    disease = Disease.query.filter_by(slug=slug).first()
    if not disease:
        return jsonify({'error': '疾病不存在'}), 404
    return jsonify({'disease': disease.to_dict()})
