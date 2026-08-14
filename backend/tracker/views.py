from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Application, ResumeBullet
from .serializers import (
    ApplicationSerializer, ResumeBulletSerializer,
    MatchRequestSerializer, MatchResultSerializer,
)
from .matching import match_bullets_to_jd


class ApplicationViewSet(viewsets.ModelViewSet):
    """
    Standard CRUD for applications, plus a custom action to run
    resume-matching against a specific application's job description.
    """
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer

    @action(detail=True, methods=["post"])
    def match(self, request, pk=None):
        application = self.get_object()
        bullets = list(ResumeBullet.objects.values_list("text", flat=True))

        result = match_bullets_to_jd(application.job_description, bullets)

        application.match_score = result["match_score"]
        application.save(update_fields=["match_score"])

        serializer = MatchResultSerializer(result)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ResumeBulletViewSet(viewsets.ModelViewSet):
    queryset = ResumeBullet.objects.all()
    serializer_class = ResumeBulletSerializer
