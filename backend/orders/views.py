
from django.db import transaction
from django.db.models import Sum
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
from rest_framework.permissions import IsAuthenticated, IsAdminUser

from cart.models import Cart
from products.models import Product, StockAdjustment
from .models import Order, OrderItem
from .serializers import OrderSerializer, AdminOrderUpdateSerializer

from django.utils.dateparse import parse_date
from datetime import datetime, time, timedelta
from django.utils import timezone

class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        full_name = request.data.get('full_name')
        phone = request.data.get('phone')
        address = request.data.get('address')

        payment_method = request.data.get(
            'payment_method',
            'pay_on_delivery'
        )

        idempotency_key = request.headers.get('Idempotency-Key')

        if not all([full_name, phone, address]):
            return Response(
                {'error': 'Full name, phone and address are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment_method != 'pay_on_delivery':
            return Response(
                {'error': 'Only Pay on Delivery is currently supported.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not idempotency_key or len(idempotency_key) > 100:
            return Response(
                {'error': 'A valid Idempotency-Key header is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        existing_order = Order.objects.filter(
            user=request.user,
            idempotency_key=idempotency_key
        ).first()

        if existing_order:
            return Response(
                OrderSerializer(existing_order).data,
                status=status.HTTP_200_OK
            )

        cart = get_object_or_404(
            Cart.objects.select_for_update(),
            user=request.user
        )

        cart_items = list(
            cart.items.select_related('product')
        )

        if not cart_items:
            return Response(
                {'error': 'Your cart is empty.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        total = 0
        locked_products = []

        for item in cart_items:
            product = Product.objects.select_for_update().get(
                id=item.product_id
            )

            if not product.is_available or item.quantity > product.stock:
                return Response(
                    {
                        'error': (
                            f'{product.name} is unavailable '
                            'or has insufficient stock.'
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            effective_price = (
                product.sale_price
                if product.sale_price is not None
                else product.price
            )

            total += effective_price * item.quantity
            locked_products.append((item, product, effective_price))

        order = Order.objects.create(
            user=request.user,
            full_name=full_name,
            phone=phone,
            address=address,
            total_amount=total,
            payment_method=payment_method,
            payment_status='pending',
            status='pending',
            idempotency_key=idempotency_key
        )

        for item, product, effective_price in locked_products:
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=item.quantity,
                price=effective_price
            )

            previous_stock = product.stock
            product.stock -= item.quantity

            StockAdjustment.objects.create(
                product=product,
                adjusted_by=None,
                previous_stock=previous_stock,
                new_stock=product.stock,
                quantity_changed=-item.quantity,
                reason=f'Customer checkout - Order #{order.id}'
            )

            product.save(update_fields=['stock', 'updated_at'])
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


class OrderDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        queryset = Order.objects.all().prefetch_related(
            'items__product'
        )

        if self.request.user.is_staff:
            return queryset

        return queryset.filter(user=self.request.user)


class AdminOrderListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = OrderSerializer
    queryset = Order.objects.all().order_by('-created_at')


class AdminOrderUpdateView(generics.UpdateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = AdminOrderUpdateSerializer
    queryset = Order.objects.all()
    http_method_names = ['patch', 'head', 'options']


class AdminDashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        User = get_user_model()

        orders = Order.objects.all()

        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')

        if start_date:
            parsed_start = parse_date(start_date)

            if not parsed_start:
                return Response(
                    {'error': 'Invalid start_date. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            start_datetime = timezone.make_aware(
                datetime.combine(parsed_start, time.min)
            )
            orders = orders.filter(created_at__gte=start_datetime)

        if end_date:
            parsed_end = parse_date(end_date)

            if not parsed_end:
                return Response(
                    {'error': 'Invalid end_date. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            end_datetime = timezone.make_aware(
                datetime.combine(
                    parsed_end + timedelta(days=1),
                    time.min
                )
            )
            orders = orders.filter(created_at__lt=end_datetime)

        total_orders = orders.count()

        total_sales = orders.filter(
            payment_status='paid'
        ).aggregate(
            total=Sum('total_amount')
        )['total'] or 0

        total_products = Product.objects.count()

        total_customers = User.objects.filter(
            is_staff=False,
            is_superuser=False
        ).count()

        recent_orders = orders.order_by('-created_at')[:5]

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