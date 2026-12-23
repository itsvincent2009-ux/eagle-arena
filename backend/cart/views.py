from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, serializers
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404

from .models import Cart, CartItem
from .serializers import CartSerializer
from products.models import Product


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        serializer = CartSerializer(
            cart,
            context={'request': request}
        )

        return Response(serializer.data)

    def delete(self, request):
        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        cart.items.all().delete()

        serializer = CartSerializer(
            cart,
            context={'request': request}
        )

        return Response(serializer.data, status=status.HTTP_200_OK)


class AddToCartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        product_id = request.data.get('product_id')
        quantity = request.data.get('quantity', 1)

        try:
            quantity = int(quantity)

            if quantity < 1:
                raise ValueError
        except (ValueError, TypeError):
            return Response(
                {'error': 'Quantity must be a positive number.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        product = get_object_or_404(Product, id=product_id)

        if not product.is_available:
            return Response(
                {'error': 'This product is unavailable.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        cart, created = Cart.objects.get_or_create(
            user=request.user
        )

        item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )

        if not created:
            item.quantity += quantity

        if item.quantity > product.stock:
            return Response(
                {'error': 'Requested quantity exceeds available stock.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        item.save()

        return Response(
            CartSerializer(
                cart,
                context={'request': request}
            ).data,
            status=status.HTTP_200_OK
        )


class CartItemDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        item = get_object_or_404(
            CartItem,
            id=pk,
            cart__user=request.user
        )

        quantity_serializer = serializers.IntegerField(
            min_value=1
        )

        try:
            quantity = quantity_serializer.run_validation(
                request.data.get('quantity')
            )
        except serializers.ValidationError as error:
            return Response(
                {'quantity': error.detail},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not item.product.is_available:
            return Response(
                {'error': 'This product is unavailable.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if quantity > item.product.stock:
            return Response(
                {'error': 'Requested quantity exceeds available stock.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        item.quantity = quantity
        item.save()

        return Response(
            CartSerializer(
                item.cart,
                context={'request': request}
            ).data,
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk):
        item = get_object_or_404(
            CartItem,
            id=pk,
            cart__user=request.user
        )

        cart = item.cart
        item.delete()

        return Response(
            CartSerializer(
                cart,
                context={'request': request}
            ).data,
            status=status.HTTP_200_OK
        )