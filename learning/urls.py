from django.urls import path

from . import views

app_name = 'learning'

urlpatterns = [
    path('', views.home, name='home'),
    path('signup/', views.signup, name='signup'),
    path('science/', views.science, name='science'),
    path('science/solar-system/', views.solar_system, name='solar_system'),
    path('science/ai/', views.science_ai, name='science_ai'),
]
