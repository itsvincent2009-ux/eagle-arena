from django.urls import path
from .views import (
    RegisterView,
    CurrentUserView,
    AdminCustomerListView,
    PasswordResetRequestView,
    PasswordResetConfirmView,
    AdminCustomerStatsView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('me/', CurrentUserView.as_view(), name='current_user'),
    path('password-reset/', PasswordResetRequestView.as_view(), name='password_reset'),

    path(
        'password-reset-confirm/<uidb64>/<token>/',
        PasswordResetConfirmView.as_view(),
        name='password_reset_confirm',
    ),

    path(
        'password-reset-confirm/',
        PasswordResetConfirmView.as_view(),
        name='password_reset_confirm_api',
    ),
    path(
        'admin/customer-stats/',
        AdminCustomerStatsView.as_view(),
        name='admin-customer-stats'
    ),
]