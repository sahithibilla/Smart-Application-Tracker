from django.db import models


class Application(models.Model):
    STATUS_CHOICES = [
        ("APPLIED", "Applied"),
        ("SHORTLISTED", "Shortlisted"),
        ("INTERVIEW", "Interview"),
        ("OFFER", "Offer"),
        ("REJECTED", "Rejected"),
    ]

    company = models.CharField(max_length=200)
    role = models.CharField(max_length=200)
    job_description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="APPLIED")
    deadline = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    match_score = models.FloatField(null=True, blank=True)  # filled in after matching
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.company} - {self.role}"


class ResumeBullet(models.Model):
    """A single resume bullet point, scored against job descriptions for matching."""
    text = models.TextField()
    category = models.CharField(max_length=100, blank=True)  # e.g. "Project", "Experience", "Skill"
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.text[:60]
