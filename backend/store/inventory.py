from datetime import timedelta
from django.db import transaction
from django.db.models import F, Sum
from django.utils import timezone
from .models import Product, Reservation

@transaction.atomic
def reserve(user, product_id, qty):
    # check aur update ek hi query mein, isliye overselling nahi hogi
    updated = Product.objects.filter(
        id=product_id, stock__gte=F("reserved") + qty
    ).update(reserved=F("reserved") + qty)
    if not updated:
        raise ValueError("Out of stock")
    return Reservation.objects.create(
        user=user, product_id=product_id, quantity=qty,
        expires_at=timezone.now() + timedelta(minutes=10),
    )

@transaction.atomic
def confirm(reservation_id):
    r = Reservation.objects.select_for_update().get(id=reservation_id)
    if r.status != "active" or r.expires_at <= timezone.now():
        raise ValueError("Reservation expired")
    Product.objects.filter(id=r.product_id).update(
        stock=F("stock") - r.quantity, reserved=F("reserved") - r.quantity)
    r.status = "confirmed"
    r.save()

@transaction.atomic
def release_expired():
    expired = Reservation.objects.select_for_update(skip_locked=True).filter(
        status="active", expires_at__lte=timezone.now())
    for r in expired:
        Product.objects.filter(id=r.product_id).update(
            reserved=F("reserved") - r.quantity)
        r.status = "expired"
        r.save()

def reconcile():
    for pid in Product.objects.values_list("id", flat=True):
        with transaction.atomic():
            p = Product.objects.select_for_update().get(id=pid)
            actual = Reservation.objects.filter(
                product=p, status="active"
            ).aggregate(total=Sum("quantity"))["total"] or 0
            if p.reserved != actual:
                print(f"Drift: product {pid}, {p.reserved} -> {actual}")
                p.reserved = actual
                p.save(update_fields=["reserved"])