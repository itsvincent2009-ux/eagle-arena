from django.urls import path
from .views import (
    ProductListView,
    ProductDetailView,
    CategoryListView,
    AdminProductListCreateView,
    AdminProductDetailView,
    AdminCategoryListCreateView,
    AdminCategoryDetailView,
    AdminProductImageUploadView,
    WishlistListCreateView,
    WishlistDetailView,
    ProductReviewListCreateView,
    AdminProductReviewListView,
    AdminProductReviewApprovalView,
    AdminProductSalesView,
    AdminStockAdjustmentView,
)

urlpatterns = [
    # Public endpoints
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', ProductDetailView.as_view(), name='product-detail'),
    path('categories/', CategoryListView.as_view(), name='category-list'),

    # Wishlist endpoints
    path('wishlist/', WishlistListCreateView.as_view(), name='wishlist'),
    path('wishlist/<int:pk>/', WishlistDetailView.as_view(), name='wishlist-detail'),

    # Product review endpoints
    path(
        'products/<int:product_id>/reviews/',
        ProductReviewListCreateView.as_view(),
        name='product-reviews'
    ),

    # Admin endpoints
    path('admin/products/', AdminProductListCreateView.as_view(), name='admin-products'),
    path('admin/products/<int:pk>/', AdminProductDetailView.as_view(), name='admin-product-detail'),
    path('admin/categories/', AdminCategoryListCreateView.as_view(), name='admin-categories'),
    path(
        'admin/categories/<int:pk>/',
        AdminCategoryDetailView.as_view(),
        name='admin-category-detail'
    ),
    path(
        'admin/products/<int:product_id>/images/',
        AdminProductImageUploadView.as_view(),
        name='admin-product-image-upload'
    ),

    # Admin review management
    path(
        'admin/reviews/',
        AdminProductReviewListView.as_view(),
        name='admin-product-reviews'
    ),
    path(
        'admin/reviews/<int:pk>/approve/',
        AdminProductReviewApprovalView.as_view(),
        name='admin-review-approval'
    ),
    path(
        'admin/product-sales/',
        AdminProductSalesView.as_view(),
        name='admin-product-sales'
    ),
    path(
        'admin/stock-adjustments/',
        AdminStockAdjustmentView.as_view(),
        name='admin-stock-adjustments'
    ),
]