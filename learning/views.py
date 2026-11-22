from pathlib import Path

from django.conf import settings
from django.http import FileResponse
from django.shortcuts import redirect, render
from django.contrib.auth.forms import UserCreationForm


def home(request):
    return render(request, 'learning/home.html')


def signup(request):
    if request.user.is_authenticated:
        return redirect('learning:home')

    form = UserCreationForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        form.save()
        return redirect('login')
    return render(request, 'registration/signup.html', {'form': form})


def science(request):
    return render(request, 'learning/science.html')


def solar_system(request):
    simulator_file = Path(settings.BASE_DIR) / 'Solar_System.html'
    return FileResponse(simulator_file.open('rb'), content_type='text/html')

# Create your views here.
