import base64
import re

from django.contrib.auth.models import User
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APIClient

from shop.models import ContactMessage, Customer, CustomerAddress, OTPCode


@override_settings(SECURE_SSL_REDIRECT=False)
class SecurityHardeningTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def test_contact_form_sanitizes_html_and_throttles(self):
        url = reverse('contact-create')
        resp = self.client.post(url, {
            'name': '<script>alert(1)</script>علی رضایی',
            'phone': '09121234567',
            'message': 'سلام <img src=x onerror=alert(1)> javascript:alert(2)',
        })
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        msg = ContactMessage.objects.get(id=resp.data['messageId'])
        self.assertNotIn('<script>', msg.name)
        self.assertNotIn('<img', msg.message)
        self.assertNotIn('javascript:', msg.message.lower())
        self.assertIn('علی رضایی', msg.name)

        # Contact endpoint throttles at 3/minute
        self.client.post(url, {'name': 'تست ۲', 'phone': '09121234568'})
        self.client.post(url, {'name': 'تست ۳', 'phone': '09121234569'})
        throttled = self.client.post(url, {'name': 'تست ۴', 'phone': '09121234560'})
        self.assertEqual(throttled.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_admin_endpoints_reject_anonymous_and_regular_customers(self):
        user = User.objects.create_user(username='09120001122', password='pw')
        Customer.objects.create(user=user, phone='09120001122', first_name='مشتری')
        token = Token.objects.create(user=user)

        admin_urls = [
            reverse('admin-dashboard'),
            reverse('admin-orders-list'),
            reverse('admin-customers-list'),
            reverse('admin-settings'),
        ]

        # Anonymous -> 401
        for url in admin_urls:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

        # Non-staff customer token -> 403
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        for url in admin_urls:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)

    def test_customer_cannot_access_other_customer_address(self):
        user_a = User.objects.create_user(username='09121110001')
        cust_a = Customer.objects.create(user=user_a, phone='09121110001')
        token_a = Token.objects.create(user=user_a)

        user_b = User.objects.create_user(username='09121110002')
        cust_b = Customer.objects.create(user=user_b, phone='09121110002')
        addr_b = CustomerAddress.objects.create(
            customer=cust_b,
            title='خانه',
            city='تبریز',
            address='آدرس محرمانه',
        )

        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token_a.key}')
        resp = self.client.delete(reverse('customer-address-detail', args=[addr_b.id]))
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)
        self.assertTrue(CustomerAddress.objects.filter(id=addr_b.id, customer=cust_b).exists())

    def _get_captcha(self):
        resp = self.client.get(reverse('customer-captcha'))
        b64_svg = resp.data['image'].split(',', 1)[1]
        svg = base64.b64decode(b64_svg).decode('utf-8')
        code = ''.join(re.findall(r'>(\d)</text>', svg))
        return {'captcha_token': resp.data['token'], 'captcha_code': code}

    def test_register_rejects_existing_phone_preventing_account_takeover(self):
        User.objects.create_user(username='09125556677', password='original_password')
        Customer.objects.create(phone='09125556677', first_name='اصلی')

        resp = self.client.post(reverse('customer-register'), {
            'phone': '09125556677',
            'first_name': 'هکر',
            'last_name': 'تست',
            'password': 'hacked_password',
            **self._get_captcha(),
        })
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        user = User.objects.get(username='09125556677')
        self.assertTrue(user.check_password('original_password'))

    def test_otp_invalidated_after_five_failed_attempts(self):
        self.client.post(reverse('customer-otp-send'), {
            'phone': '09127778899',
            **self._get_captcha(),
        })
        otp = OTPCode.objects.filter(phone='09127778899', is_used=False).first()
        self.assertIsNotNone(otp)
        real_code = otp.code
        wrong_code = '00000' if real_code != '00000' else '11111'

        verify_url = reverse('customer-otp-verify')
        for _ in range(5):
            r = self.client.post(verify_url, {'phone': '09127778899', 'code': wrong_code})
            self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)

        # Even with the real code, the OTP must now be invalidated
        final_resp = self.client.post(verify_url, {'phone': '09127778899', 'code': real_code})
        self.assertEqual(final_resp.status_code, status.HTTP_400_BAD_REQUEST)
        otp.refresh_from_db()
        self.assertTrue(otp.is_used)

    @override_settings(DEBUG=False, ZARINPAL_SANDBOX=False, ZARINPAL_MERCHANT_ID='')
    def test_payment_simulator_blocked_in_production_mode(self):
        from shop.models import Order
        from shop.services.payment import PaymentError, request_payment, verify_payment

        order = Order.objects.create(
            first_name='تست',
            last_name='کاربر',
            phone='09120009988',
            city='تبریز',
            address='آدرس',
            subtotal=100000,
            shipping_fee=0,
            discount_total=0,
            total=100000,
            payment_authority='SIM-1001-deadbeef',
        )
        with self.assertRaises(PaymentError):
            request_payment(order)
        with self.assertRaises(PaymentError):
            verify_payment('SIM-1001-deadbeef', 'OK')
