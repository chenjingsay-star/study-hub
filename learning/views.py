from copy import deepcopy

from django.shortcuts import redirect, render
from django.contrib.auth.forms import UserCreationForm

from .quizzes import QUIZZES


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
    quizzes = deepcopy(QUIZZES)
    if request.method == 'POST':
        quiz = next((item for item in quizzes if item['id'] == request.POST.get('quiz_id')), None)
        if quiz:
            score = 0
            for index, question in enumerate(quiz['questions']):
                selected = request.POST.get(f'answer_{index}')
                question['selected'] = selected
                question['is_correct'] = selected == str(question['answer'])
                question['correct_choice'] = question['choices'][question['answer']]
                if question['is_correct']:
                    score += 1
            quiz['result'] = {'score': score, 'total': len(quiz['questions'])}

    return render(request, 'learning/science.html', {'quizzes': quizzes})

# Create your views here.
