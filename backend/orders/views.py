
from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from cart.models import Cart
from products.models import Product
from .models import Order, OrderItem
from .serializers import OrderSerializer
from rest_framework import generics
from rest_framework.permissions import IsAdminUser

from django.db.models import Sum
from django.contrib.auth import get_user_model

class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        full_name = request.data.get('full_name')
        phone = request.data.get('phone')
        address = request.data.get('address')

        if not all([full_name, phone, address]):
            return Response(
                {'error': 'Full name, phone and address are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart = get_object_or_404(Cart, user=request.user)
        cart_items = list(cart.items.select_related('product'))

        if not cart_items:
            return Response(
                {'error': 'Your cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        total = 0

        for item in cart_items:
            product = Product.objects.select_for_update().get(
                id=item.product_id
            )

            if not product.is_available or item.quantity > product.stock:
                return Response(
                    {'error': f'{product.name} is unavailable or has insufficient stock.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            total += product.price * item.quantity

        order = Order.objects.create(
            user=request.user,
            full_name=full_name,
            phone=phone,
            address=address,
            total_amount=total
        )

        for item in cart_items:
            product = Product.objects.get(id=item.product_id)

            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=item.quantity,
                price=product.price
            )

            product.stock -= item.quantity
            product.save(update_fields=['stock'])

        cart.items.all().delete()

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_201_CREATED
        )
class OrderHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        orders = Order.objects.filter(
            user=request.user
        ).prefetch_related('items__product').order_by('-created_at')

        serializer = OrderSerializer(orders, many=True)

        return Response(serializer.data)


class AdminOrderListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = OrderSerializer
    queryset = Order.objects.all().order_by('-created_at')


class AdminOrderUpdateView(generics.UpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = OrderSerializer
    queryset = Order.objects.all()
    http_method_names = ['patch', 'head', 'options']

class AdminDashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        User = get_user_model()

        total_orders = Order.objects.count()

        total_sales = Order.objects.filter(
            status__in=['paid', 'delivered']
        ).aggregate(total=Sum('total_amount'))['total'] or 0

        total_products = Product.objects.count()

        total_customers = User.objects.filter(
            is_staff=False,
            is_superuser=False
        ).count()

        recent_orders = Order.objects.all().order_by(
            '-created_at'
        )[:5]

        return Response({
            'total_orders': total_orders,
            'total_sales': str(total_sales),
            'total_products': total_products,
            'total_customers': total_customers,
            'recent_orders': OrderSerializer(
                recent_orders,
                many=True
            ).data
        })