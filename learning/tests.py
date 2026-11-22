from django.test import TestCase
from django.contrib.auth.models import User

class AuthenticationFlowTests(TestCase):
    def test_signup_creates_user_and_redirects_to_login(self):
        response = self.client.post('/signup/', {
            'username': 'curious_student',
            'password1': 'A-strong-password-123',
            'password2': 'A-strong-password-123',
        })

        self.assertRedirects(response, '/accounts/login/')
        self.assertTrue(User.objects.filter(username='curious_student').exists())

    def test_login_shows_username_on_home_and_logout_clears_session(self):
        user = User.objects.create_user(username='student', password='A-strong-password-123')

        response = self.client.post('/accounts/login/', {
            'username': user.username,
            'password': 'A-strong-password-123',
        })
        self.assertRedirects(response, '/')

        response = self.client.get('/')
        self.assertContains(response, 'Welcome, <strong>student</strong>')
        self.assertContains(response, 'Log out')

        response = self.client.post('/accounts/logout/')
        self.assertRedirects(response, '/')
        response = self.client.get('/')
        self.assertNotContains(response, 'Welcome, <strong>student</strong>')
        self.assertContains(response, 'Sign up')
