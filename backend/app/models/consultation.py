from app import db
from datetime import datetime
import json


class Expert(db.Model):
    __tablename__ = 'experts'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(80), nullable=False)
    title = db.Column(db.String(80), nullable=False)
    department = db.Column(db.String(100), nullable=False)
    hospital = db.Column(db.String(200), nullable=False)
    specialties = db.Column(db.Text, default='[]')
    experience = db.Column(db.Integer, default=0)
    rating = db.Column(db.Float, default=5.0)
    review_count = db.Column(db.Integer, default=0)
    consult_count = db.Column(db.Integer, default=0)
    avatar = db.Column(db.String(10), default='')
    bio = db.Column(db.Text, default='')
    available_days = db.Column(db.Text, default='[]')
    time_slots = db.Column(db.Text, default='[]')
    fee = db.Column(db.Float, default=0)
    tags = db.Column(db.Text, default='[]')

    consultations = db.relationship('Consultation', backref='expert', lazy='dynamic')

    def to_dict(self):
        return {
            'id': f'e{str(self.id).zfill(3)}',
            'name': self.name,
            'title': self.title,
            'department': self.department,
            'hospital': self.hospital,
            'specialties': json.loads(self.specialties) if self.specialties else [],
            'experience': self.experience,
            'rating': self.rating,
            'reviewCount': self.review_count,
            'consultCount': self.consult_count,
            'avatar': self.avatar or self.name[0],
            'bio': self.bio,
            'availableDays': json.loads(self.available_days) if self.available_days else [],
            'timeSlots': json.loads(self.time_slots) if self.time_slots else [],
            'fee': self.fee,
            'tags': json.loads(self.tags) if self.tags else [],
        }


class Consultation(db.Model):
    __tablename__ = 'consultations'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    expert_id = db.Column(db.Integer, db.ForeignKey('experts.id'), nullable=False)
    booking_date = db.Column(db.String(20), nullable=False)
    time_slot = db.Column(db.String(30), nullable=False)
    symptoms = db.Column(db.Text, default='')
    status = db.Column(db.String(20), default='pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'userId': str(self.user_id),
            'expertId': f'e{str(self.expert_id).zfill(3)}',
            'expertName': self.expert.name if self.expert else '',
            'bookingDate': self.booking_date,
            'timeSlot': self.time_slot,
            'symptoms': self.symptoms,
            'status': self.status,
            'createdAt': self.created_at.strftime('%Y-%m-%d %H:%M'),
        }
