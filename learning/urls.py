from django.urls import path

from . import views

app_name = 'learning'

urlpatterns = [
    path('', views.home, name='home'),
    path('signup/', views.signup, name='signup'),
    path('science/', views.science, name='science'),
    path('science/solar-system/', views.solar_system, name='solar_system'),
    path('science/ai/', views.science_ai, name='science_ai'),
    path('maths/', views.subject_detail, {'subject_slug': 'maths'}, name='maths'),
    path('english/', views.subject_detail, {'subject_slug': 'english'}, name='english'),
    path('history/', views.subject_detail, {'subject_slug': 'history'}, name='history'),
    path('geography/', views.subject_detail, {'subject_slug': 'geography'}, name='geography'),
    path('django/', views.django_guide, name='django_guide'),
    path('leaderboard/', views.leaderboard, name='leaderboard'),
]
