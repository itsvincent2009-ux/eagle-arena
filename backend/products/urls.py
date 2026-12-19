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
)

urlpatterns = [
    # Public endpoints
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', ProductDetailView.as_view(), name='product-detail'),
    path('categories/', CategoryListView.as_view(), name='category-list'),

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
]