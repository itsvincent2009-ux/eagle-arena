
from django.urls import path
from .views import RegisterView, CurrentUserView
from .views import AdminCustomerListView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('me/', CurrentUserView.as_view(), name='current_user'),
]
