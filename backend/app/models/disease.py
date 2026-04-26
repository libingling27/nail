from app import db
import json


class Disease(db.Model):
    __tablename__ = 'diseases'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    slug = db.Column(db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    english_name = db.Column(db.String(100), nullable=False)
    prevalence = db.Column(db.String(200), default='')
    accuracy = db.Column(db.Float, default=0)
    color_tag = db.Column(db.String(20), default='')
    bg_gradient = db.Column(db.String(100), default='')
    icon = db.Column(db.String(50), default='')
    etiology = db.Column(db.Text, default='[]')
    symptoms = db.Column(db.Text, default='[]')
    prevention = db.Column(db.Text, default='[]')
    image_url = db.Column(db.String(500), default='')
    features = db.Column(db.Text, default='[]')
    severity = db.Column(db.String(20), default='mild')

    def to_dict(self):
        return {
            'id': self.slug,
            'name': self.name,
            'englishName': self.english_name,
            'prevalence': self.prevalence,
            'accuracy': self.accuracy,
            'colorTag': self.color_tag,
            'bgGradient': self.bg_gradient,
            'icon': self.icon,
            'etiology': json.loads(self.etiology) if self.etiology else [],
            'symptoms': json.loads(self.symptoms) if self.symptoms else [],
            'prevention': json.loads(self.prevention) if self.prevention else [],
            'imageUrl': self.image_url,
            'features': json.loads(self.features) if self.features else [],
            'severity': self.severity,
        }
