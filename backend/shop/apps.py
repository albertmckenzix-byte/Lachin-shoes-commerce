import os
from django.apps import AppConfig


class ShopConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'shop'

    def ready(self):
        if os.environ.get('DJANGO_ENV') == 'production':
            return

        from shop.services.scheduler import start_order_expiry_scheduler
        start_order_expiry_scheduler(interval_minutes=10)
