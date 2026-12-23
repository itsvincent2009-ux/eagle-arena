from rest_framework import generics, filters
from rest_framework.permissions import AllowAny, IsAdminUser
from .models import Product, Category, ProductImage, Wishlist, ProductReview
from .serializers import (
    ProductSerializer,
    CategorySerializer,
    AdminProductImageSerializer,
    WishlistSerializer,
    ProductReviewSerializer,
)
from rest_framework.pagination import PageNumberPagination
from .models import ProductImage
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404

from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated, IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status

from django.db.models import Sum
from orders.models import OrderItem

from django.db import transaction
from .models import StockAdjustment

class ProductPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 50

class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'brand', 'description']

    ordering_fields = ['price', 'created_at', 'name']
    ordering = ['-created_at']
    pagination_class = ProductPagination

    def get_queryset(self):
        queryset = Product.objects.all()

        category_id = self.request.query_params.get('category')

        if category_id:
            queryset = queryset.filter(category_id=category_id)

        return queryset


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

class AdminProductListCreateView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer
    permission_classes = [IsAdminUser]


class AdminProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAdminUser]

    @transaction.atomic
    def perform_update(self, serializer):
        product = serializer.instance
        previous_stock = product.stock

        updated_product = serializer.save()

        if updated_product.stock != previous_stock:
            StockAdjustment.objects.create(
                product=updated_product,
                adjusted_by=self.request.user,
                previous_stock=previous_stock,
                new_stock=updated_product.stock,
                quantity_changed=(
                    updated_product.stock - previous_stock
                ),
                reason='Admin product update'
            )

class AdminCategoryListCreateView(generics.ListCreateAPIView):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer
    permission_classes = [IsAdminUser]

class AdminCategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminUser]

class AdminProductImageUploadView(generics.CreateAPIView):
    queryset = ProductImage.objects.all()
    serializer_class = AdminProductImageSerializer
    permission_classes = [IsAdminUser]
    parser_classes = [MultiPartParser, FormParser]

    def perform_create(self, serializer):
        product = get_object_or_404(
            Product,
            pk=self.kwargs['product_id']
        )
        serializer.save(product=product)

class WishlistListCreateView(generics.ListCreateAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class WishlistDetailView(generics.DestroyAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user)


class ProductReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ProductReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return ProductReview.objects.filter(
            product_id=self.kwargs['product_id'],
            is_approved=True
        )

    def perform_create(self, serializer):
        serializer.save(
            user=self.request.user,
            product_id=self.kwargs['product_id']
        )


class AdminProductReviewListView(generics.ListAPIView):
    queryset = ProductReview.objects.all()
    serializer_class = ProductReviewSerializer
    permission_classes = [IsAdminUser]


class AdminProductReviewApprovalView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        review = get_object_or_404(ProductReview, pk=pk)
        is_approved = request.data.get('is_approved')

        if not isinstance(is_approved, bool):
            return Response(
                {'error': 'is_approved must be true or false.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        review.is_approved = is_approved
        review.save(update_fields=['is_approved'])

        return Response({
            'message': 'Review approval updated.',
            'id': review.id,
            'is_approved': review.is_approved
        })

class AdminProductSalesView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        sales = OrderItem.objects.exclude(
            order__status='cancelled'
        ).values(
            'product_id'
        ).annotate(
            units_sold=Sum('quantity')
        )

        sales_map = {
            item['product_id']: item['units_sold']
            for item in sales
        }

        products = Product.objects.all()

        results = []

        for product in products:
            results.append({
                'id': product.id,
                'name': product.name,
                'brand': product.brand,
                'price': str(product.price),
                'sale_price': (
                    str(product.sale_price)
                    if product.sale_price is not None else None
                ),
                'stock': product.stock,
                'is_available': product.is_available,
                'sales_count': sales_map.get(product.id, 0),
            })

        results.sort(
            key=lambda item: item['sales_count'],
            reverse=True
        )

        return Response(results)

class AdminStockAdjustmentView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        adjustments = StockAdjustment.objects.select_related(
            'product', 'adjusted_by'
        ).order_by('-created_at')

        product_id = request.query_params.get('product')

        if product_id:
            adjustments = adjustments.filter(
                product_id=product_id
            )

        results = []

        for item in adjustments:
            results.append({
                'id': item.id,
                'product_id': item.product_id,
                'product_name': item.product.name,
                'adjusted_by': (
                    item.adjusted_by.username
                    if item.adjusted_by else None
                ),
                'previous_stock': item.previous_stock,
                'new_stock': item.new_stock,
                'quantity_changed': item.quantity_changed,
                'reason': item.reason,
                'created_at': item.created_at,
            })

        return Response(results)

    @transaction.atomic
    def post(self, request):
        product_id = request.data.get('product')
        new_stock = request.data.get('new_stock')
        reason = request.data.get('reason', '').strip()

        if not product_id:
            return Response(
                {'error': 'Product is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if type(new_stock) is not int or new_stock < 0:
            return Response(
                {'error': 'new_stock must be a non-negative integer.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not reason:
            return Response(
                {'error': 'A reason is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        product = get_object_or_404(
            Product.objects.select_for_update(),
            pk=product_id
        )

        previous_stock = product.stock

        if previous_stock == new_stock:
            return Response(
                {'error': 'New stock is the same as current stock.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        adjustment = StockAdjustment.objects.create(
            product=product,
            adjusted_by=request.user,
            previous_stock=previous_stock,
            new_stock=new_stock,
            quantity_changed=new_stock - previous_stock,
            reason=reason
        )

        product.stock = new_stock
        product.is_available = new_stock > 0
        product.save(update_fields=[
            'stock', 'is_available', 'updated_at'
        ])

        return Response({
            'message': 'Stock adjusted successfully.',
            'id': adjustment.id,
            'product': product.name,
            'previous_stock': previous_stock,
            'new_stock': new_stock,
            'quantity_changed': adjustment.quantity_changed,
            'reason': adjustment.reason,
        }, status=status.HTTP_201_CREATED)