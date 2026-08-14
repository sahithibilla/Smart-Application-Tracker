from rest_framework import serializers
from .models import Application, ResumeBullet


class ApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = [
            "id", "company", "role", "job_description", "status",
            "deadline", "notes", "match_score", "created_at", "updated_at",
        ]
        read_only_fields = ["match_score", "created_at", "updated_at"]


class ResumeBulletSerializer(serializers.ModelSerializer):
    class Meta:
        model = ResumeBullet
        fields = ["id", "text", "category", "created_at"]
        read_only_fields = ["created_at"]


class MatchRequestSerializer(serializers.Serializer):
    application_id = serializers.IntegerField()


class MatchResultSerializer(serializers.Serializer):
    match_score = serializers.FloatField()
    top_bullets = serializers.ListField(child=serializers.DictField())
