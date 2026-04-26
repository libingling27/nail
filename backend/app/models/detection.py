from app import db
from datetime import datetime
import json


class DetectionRecord(db.Model):
    __tablename__ = 'detection_records'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    risk_level = db.Column(db.String(20), nullable=False)
    risk_score = db.Column(db.Float, nullable=False)
    suspected_disease = db.Column(db.String(100), nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    color_score = db.Column(db.Float, default=0)
    thickness_score = db.Column(db.Float, default=0)
    morphology_score = db.Column(db.Float, default=0)
    features = db.Column(db.Text, default='[]')
    suggestions = db.Column(db.Text, default='[]')
    image_path = db.Column(db.String(500), default='')
    detection_time = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        report_id = f"R{self.detection_time.strftime('%Y%m%d')}{str(self.id).zfill(3)}"
        return {
            'id': report_id,
            'dbId': self.id,
            'userId': str(self.user_id),
            'userName': self.user.username if self.user else '',
            'date': self.detection_time.strftime('%Y-%m-%d %H:%M'),
            'dateTs': int(self.detection_time.timestamp()),
            'riskLevel': self.risk_level,
            'riskScore': self.risk_score,
            'suspectedDisease': self.suspected_disease,
            'confidence': self.confidence,
            'scores': {
                'colorScore': self.color_score,
                'thicknessScore': self.thickness_score,
                'morphologyScore': self.morphology_score,
            },
            'features': json.loads(self.features) if self.features else [],
            'suggestions': json.loads(self.suggestions) if self.suggestions else [],
            'imageUrl': f'/api/detection/image/{self.id}' if self.image_path else '',
        }

    def to_detection_result(self):
        return {
            'id': f"DR{self.id}",
            'riskLevel': self.risk_level,
            'riskScore': self.risk_score,
            'suspectedDisease': self.suspected_disease,
            'confidence': self.confidence,
            'scores': {
                'colorScore': self.color_score,
                'thicknessScore': self.thickness_score,
                'morphologyScore': self.morphology_score,
            },
            'features': json.loads(self.features) if self.features else [],
            'suggestions': json.loads(self.suggestions) if self.suggestions else [],
            'detectionTime': self.detection_time.strftime('%Y-%m-%d %H:%M:%S'),
        }
