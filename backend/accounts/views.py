
from rest_framework import generics, serializers
from rest_framework.permissions import AllowAny, IsAuthenticated

from .serializers import RegisterSerializer
from django.contrib.auth import get_user_model

from django.db.models import Count, Sum, Max, Q
from rest_framework import generics, filters
from rest_framework.permissions import IsAdminUser
from rest_framework.pagination import PageNumberPagination
from .serializers import AdminCustomerSerializer

from django.contrib.auth.forms import PasswordResetForm, SetPasswordForm
from django.utils.http import urlsafe_base64_decode
from django.contrib.auth.tokens import default_token_generator
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import json
import logging
import urllib.request
import urllib.error

from django.conf import settings
from django.template.loader import render_to_string

logger = logging.getLogger(__name__)
User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class CurrentUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'first_name',
            'last_name',
            'email',
            'is_staff',
        ]
        read_only_fields = ['id', 'username', 'is_staff']


class CurrentUserView(generics.RetrieveUpdateAPIView):
    serializer_class = CurrentUserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

User = get_user_model()

class BrevoPasswordResetForm(PasswordResetForm):

    def send_mail(
        self,
        subject_template_name,
        email_template_name,
        context,
        from_email,
        to_email,
        html_email_template_name=None,
    ):
        subject = render_to_string(
            subject_template_name, context
        ).strip()

        body = render_to_string(
            email_template_name, context
        )

        payload = {
            "sender": {
                "name": "Eagle Arena",
                "email": settings.DEFAULT_FROM_EMAIL,
            },
            "to": [
                {"email": to_email}
            ],
            "subject": subject,
            "textContent": body,
        }

        if html_email_template_name:
            payload["htmlContent"] = render_to_string(
                html_email_template_name, context
            )

        request = urllib.request.Request(
            "https://api.brevo.com/v3/smtp/email",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "accept": "application/json",
                "api-key": settings.BREVO_API_KEY,
                "content-type": "application/json",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(request, timeout=15) as response:
                logger.info(
                    "Brevo password-reset email sent successfully."
                )

        except urllib.error.HTTPError as error:
            logger.error(
                "Brevo password-reset HTTP error: %s - %s",
                error.code,
                error.read().decode("utf-8", errors="replace"),
            )

        except Exception:
            logger.exception(
                "Brevo password-reset email delivery failed."
            )

class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        form = BrevoPasswordResetForm(data=request.data)

        if form.is_valid():
            form.save(
                request=request,
                use_https=request.is_secure(),
            )

        return Response({
            'message': 'If an account exists with that email, a password reset link has been sent.'
        }, status=status.HTTP_200_OK)


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, uidb64=None, token=None):
        uid = uidb64 or request.data.get('uid')
        token = token or request.data.get('token')
        new_password = request.data.get('new_password')

        if not all([uid, token, new_password]):
            return Response(
                {'error': 'UID, token and new password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user_id = urlsafe_base64_decode(uid).decode()
            user = User.objects.get(pk=user_id)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response(
                {'error': 'Invalid password reset link.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not default_token_generator.check_token(user, token):
            return Response(
                {'error': 'Invalid or expired password reset link.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        form = SetPasswordForm(
            user,
            data={
                'new_password1': new_password,
                'new_password2': new_password,
            }
        )

        if not form.is_valid():
            return Response(
                {'errors': form.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        form.save()

        return Response({
            'message': 'Password has been reset successfully.'
        }, status=status.HTTP_200_OK)
class CustomerPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 50

class AdminCustomerListView(generics.ListAPIView):
    serializer_class = AdminCustomerSerializer
    permission_classes = [IsAdminUser]
    pagination_class = CustomerPagination

    filter_backends = [filters.SearchFilter]
    search_fields = [
        'username',
        'first_name',
        'last_name',
        'email',
    ]

    def get_queryset(self):
        return (
            User.objects
            .filter(is_staff=False, is_superuser=False)
            .annotate(total_orders=Count('orders'))
            .order_by('-date_joined')
        )

class AdminCustomerStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        customers = User.objects.filter(
            is_staff=False,
            is_superuser=False
        ).annotate(
            total_orders=Count('orders', distinct=True),
            total_spent=Sum(
                'orders__total_amount',
                filter=Q(orders__payment_status='paid')
            ),
            latest_order=Max('orders__created_at'),
            pending_orders=Count(
                'orders',
                filter=Q(orders__status='pending'),
                distinct=True
            )
        ).order_by('-date_joined')

        paginator = CustomerPagination()
        page = paginator.paginate_queryset(
            customers,
            request
        )

        results = []

        for customer in page:
            results.append({
                'id': customer.id,
                'username': customer.username,
                'full_name': customer.get_full_name(),
                'email': customer.email,
                'total_orders': customer.total_orders,
                'total_spent': str(customer.total_spent or 0),
                'latest_order': customer.latest_order,
                'pending_orders': customer.pending_orders,
            })

        return paginator.get_paginated_response(results)