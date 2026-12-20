
from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    class Meta:
        model = OrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'quantity',
            'price',
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'full_name',
            'phone',
            'address',
            'total_amount',
            'status',
            'payment_method',
            'payment_status',
            'items',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'total_amount',
            'status',
            'payment_method',
            'payment_status',
            'items',
            'created_at',
        ]
class AdminOrderUpdateSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id',
            'full_name',
            'phone',
            'address',
            'total_amount',
            'status',
            'payment_method',
            'payment_status',
            'items',
            'created_at',
        ]
        read_only_fields = [
            'id',
            'full_name',
            'phone',
            'address',
            'total_amount',
            'payment_method',
            'items',
            'created_at',
        ]