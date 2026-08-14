from rest_framework.routers import DefaultRouter
from .views import ApplicationViewSet, ResumeBulletViewSet

router = DefaultRouter()
router.register(r"applications", ApplicationViewSet, basename="application")
router.register(r"resume-bullets", ResumeBulletViewSet, basename="resumebullet")

urlpatterns = router.urls
