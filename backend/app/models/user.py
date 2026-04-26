from app import db
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    username = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), default='user')
    phone = db.Column(db.String(20), default='')
    department = db.Column(db.String(100), default='')
    avatar = db.Column(db.String(10), default='')
    detection_count = db.Column(db.Integer, default=0)
    risk_level = db.Column(db.String(20), default='low')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_active = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    detections = db.relationship('DetectionRecord', backref='user', lazy='dynamic')
    consultations = db.relationship('Consultation', backref='user', lazy='dynamic')

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': str(self.id),
            'username': self.username,
            'email': self.email,
            'role': self.role,
            'phone': self.phone,
            'department': self.department,
            'avatar': self.avatar or self.username[0],
            'detectionCount': self.detection_count,
            'riskLevel': self.risk_level,
            'createdAt': self.created_at.strftime('%Y-%m-%d') if self.created_at else '',
            'lastActive': self.last_active.strftime('%Y-%m-%d') if self.last_active else '',
        }
