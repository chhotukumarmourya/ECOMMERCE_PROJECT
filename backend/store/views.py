from django.db import transaction
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from .inventory import reserve, confirm
from .models import Product, Category, Cart, CartItem, Order, OrderItem
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    ProductSerializer,
    CategorySerializer,
    CartSerializer,
)

@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def get_products(request):
    products = Product.objects.all()
    serializer = ProductSerializer(products, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def get_product(request, pk):
    try:
        product = Product.objects.get(id=pk)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=404)

    serializer = ProductSerializer(product, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@authentication_classes([])
@permission_classes([AllowAny])
def get_categories(request):
    categories = Category.objects.all()
    serializer = CategorySerializer(categories, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def register_view(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        return Response(
            {'message': 'User registered', 'user': UserSerializer(user).data},
            status=201,
        )
    return Response(serializer.errors, status=400)


# ---------- Cart (login zaroori) ----------

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart, created = Cart.objects.get_or_create(user=request.user)
    serializer = CartSerializer(cart, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    product_id = request.data.get('product_id')

    try:
        product = Product.objects.get(id=product_id)
    except (Product.DoesNotExist, ValueError, TypeError):
        return Response({'error': 'Product not found'}, status=404)

    cart, created = Cart.objects.get_or_create(user=request.user)
    item, created = CartItem.objects.get_or_create(cart=cart, product=product)

    if not created:
        item.quantity += 1
        item.save()

    data = CartSerializer(cart, context={'request': request}).data
    return Response({'message': 'Product added to cart', 'cart': data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_cart_quantity(request):
    try:
        quantity = int(request.data.get('quantity'))
        item = CartItem.objects.get(id=request.data.get('item_id'), cart__user=request.user)
    except (TypeError, ValueError):
        return Response({'error': 'item_id aur quantity sahi bhejo'}, status=400)
    except CartItem.DoesNotExist:
        return Response({'error': 'Item not found'}, status=404)

    if quantity < 1:
        item.delete()
        return Response({'message': 'Item removed'})

    item.quantity = quantity
    item.save()
    return Response({'message': 'Quantity updated', 'quantity': item.quantity})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_from_cart(request):
    try:
        CartItem.objects.filter(id=request.data.get('item_id'), cart__user=request.user).delete()
    except (ValueError, TypeError):
        return Response({'error': 'item_id sahi bhejo'}, status=400)

    return Response({'message': 'Item removed from cart'})


# ---------- Order (login zaroori) ----------

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    data = request.data
    phone = str(data.get('phone') or '')

    if not phone.isdigit() or len(phone) != 10:
        return Response({'error': 'Invalid phone number'}, status=400)
    if data.get('payment_method', 'COD') != 'COD':
        return Response({'error': 'Abhi sirf Cash on Delivery available hai'}, status=400)

    cart, _ = Cart.objects.get_or_create(user=request.user)

    try:
        with transaction.atomic():
            cart = Cart.objects.select_for_update().get(pk=cart.pk)
            items = list(cart.items.select_related('product').order_by('product_id'))
            if not items:
                return Response({'error': 'Cart is empty'}, status=400)

            order = Order.objects.create(
                user=request.user,
                name=data.get('name') or '',
                address=data.get('address') or '',
                phone=phone,
                payment_method='COD',
                total_amount=sum(i.product.price * i.quantity for i in items),
            )

            for item in items:
                try:
                    reservation = reserve(request.user, item.product_id, item.quantity)
                except ValueError:
                    raise ValueError(f'Out of stock: {item.product.name}')
                confirm(reservation.id)

                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    quantity=item.quantity,
                    price=item.product.price,
                )

            cart.items.all().delete()
    except ValueError as e:
        return Response({'error': str(e)}, status=400)

    return Response({'message': 'Order Placed Successfully', 'order_id': order.id})