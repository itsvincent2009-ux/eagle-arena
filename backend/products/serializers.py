from rest_framework import serializers
from .models import (
    Product,
    ProductImage,
    Category,
    Wishlist,
    ProductReview,
)
from decimal import Decimal


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'is_primary']


class ProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)

    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    class Meta:
        model = Product
        fields = [
            'id',
            'category',
            'category_name',
            'name',
            'brand',
            'description',
            'price',
            'sale_price',
            'stock',
            'is_available',
            'average_rating',
            'review_count',
            'sales_count',
            'images',
        ]

    def validate_sale_price(self, value):
        if value is None:
            return value

        price = self.initial_data.get('price')

        if price is None and self.instance:
            price = self.instance.price

        if price is not None and value >= Decimal(str(price)):
            raise serializers.ValidationError(
                'Sale price must be lower than the regular price.'
            )

        if value <= 0:
            raise serializers.ValidationError(
                'Sale price must be greater than zero.'
            )

        return value
class AdminProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'is_primary']

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'description']

class WishlistSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    class Meta:
        model = Wishlist
        fields = ['id', 'product', 'product_name', 'created_at']
        read_only_fields = ['id', 'created_at']


class ProductReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = ProductReview
        fields = [
            'id',
            'product',
            'username',
            'rating',
            'title',
            'comment',
            'is_approved',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'username',
            'is_approved',
            'created_at',
            'updated_at',
        ]


    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                'Rating must be between 1 and 5.'
            )
        return value
