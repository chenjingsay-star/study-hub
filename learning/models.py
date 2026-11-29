from django.conf import settings
from django.db import models


class LeaderboardProfile(models.Model):
    """A student's explicit choice to share quiz progress with other members."""

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='leaderboard_profile')
    joined_at = models.DateTimeField(auto_now_add=True)
    is_opted_in = models.BooleanField(default=False)

    def __str__(self):
        return f'Leaderboard profile for {self.user.get_username()}'


class QuizProgress(models.Model):
    """Best submitted result for one quiz, visible only while opted in."""

    profile = models.ForeignKey(LeaderboardProfile, on_delete=models.CASCADE, related_name='quiz_progress')
    quiz_key = models.CharField(max_length=100)
    best_score = models.PositiveSmallIntegerField()
    question_count = models.PositiveSmallIntegerField()
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=('profile', 'quiz_key'), name='unique_profile_quiz_progress'),
        ]
        ordering = ('quiz_key',)

    def __str__(self):
        return f'{self.profile.user.get_username()} · {self.quiz_key}'
