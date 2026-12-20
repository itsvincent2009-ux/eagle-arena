
from rest_framework import generics, serializers
from rest_framework.permissions import AllowAny, IsAuthenticated

from .serializers import RegisterSerializer
from django.contrib.auth import get_user_model

from django.db.models import Count
from rest_framework import generics, filters
from rest_framework.permissions import IsAdminUser
from rest_framework.pagination import PageNumberPagination
from .serializers import AdminCustomerSerializer

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class CurrentUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'is_staff']
        read_only_fields = ['id', 'username', 'email', 'is_staff']


class CurrentUserView(generics.RetrieveAPIView):
    serializer_class = CurrentUserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user

User = get_user_model()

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