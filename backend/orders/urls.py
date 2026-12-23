
from django.urls import path
from .views import (
    CheckoutView,
    OrderHistoryView,
    OrderDetailView,
    AdminOrderListView,
    AdminOrderUpdateView,
)

urlpatterns = [
    path('checkout/', CheckoutView.as_view(), name='checkout'),
    path('my-orders/', OrderHistoryView.as_view(), name='my_orders'),
    path('<int:pk>/', OrderDetailView.as_view(), name='order_detail'),
    path('admin/', AdminOrderListView.as_view(), name='admin_orders'),
    path('admin/<int:pk>/', AdminOrderUpdateView.as_view(), name='admin_order_update'),
]
