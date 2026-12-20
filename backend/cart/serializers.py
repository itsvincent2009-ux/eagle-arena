
from decimal import Decimal

from rest_framework import serializers
from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )
    product_price = serializers.SerializerMethodField()
    product_image = serializers.SerializerMethodField()
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            'id',
            'product',
            'product_name',
            'product_price',
            'product_image',
            'quantity',
            'subtotal',
        ]

    def get_product_image(self, obj):
        image = obj.product.images.filter(
            is_primary=True
        ).first()

        if image is None:
            image = obj.product.images.first()

        if image and image.image:
            try:
                url = image.image.url
                request = self.context.get('request')

                if request:
                    return request.build_absolute_uri(url)

                return url
            except ValueError:
                return None

        return None

    def get_subtotal(self, obj):
        if obj.product.sale_price is not None:
            price = obj.product.sale_price
        else:
            price = obj.product.price

        return price * obj.quantity

    def get_product_price(self, obj):
        if obj.product.sale_price is not None:
            return obj.product.sale_price
        return obj.product.price


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.SerializerMethodField()
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            'id',
            'items',
            'total_items',
            'total_price',
            'created_at',
            'updated_at',
        ]

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_total_price(self, obj):
        total = sum(
            (
                (item.product.sale_price
                 if item.product.sale_price is not None
                 else item.product.price) * item.quantity
                for item in obj.items.all()
            ),
            Decimal('0.00')
        )
        return total
