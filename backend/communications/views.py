import json
import logging
import urllib.request
import urllib.error

from django.conf import settings
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAdminUser

from .models import ContactMessage, NewsletterSubscriber
from .serializers import ContactMessageSerializer, NewsletterSubscriberSerializer

logger = logging.getLogger(__name__)

class ContactMessageCreateView(generics.CreateAPIView):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        contact = serializer.save()

        payload = {
            "sender": {
                "name": "Eagle Arena",
                "email": settings.DEFAULT_FROM_EMAIL,
            },
            "to": [
                {
                    "email": settings.CONTACT_NOTIFICATION_EMAIL,
                    "name": "Eagle Arena",
                }
            ],
            "subject": f"Eagle Arena Contact Form: {contact.subject}",
            "textContent": (
                f"New contact form message received.\n\n"
                f"Name: {contact.name}\n"
                f"Email: {contact.email}\n"
                f"Subject: {contact.subject}\n\n"
                f"Message:\n{contact.message}"
            ),
        }

        request = urllib.request.Request(
            "https://api.brevo.com/v3/smtp/email",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "accept": "application/json",
                "api-key": settings.BREVO_API_KEY,
                "content-type": "application/json",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(request, timeout=15) as response:
                logger.info("Brevo email sent successfully.")

        except urllib.error.HTTPError as error:
            logger.error(
                "Brevo API error %s: %s",
                error.code,
                error.read().decode("utf-8", errors="replace"),
            )

        except Exception:
            logger.exception("Brevo email delivery failed.")

class NewsletterSubscribeView(generics.CreateAPIView):
    queryset = NewsletterSubscriber.objects.all()
    serializer_class = NewsletterSubscriberSerializer
    permission_classes = [AllowAny]


class AdminContactMessageListView(generics.ListAPIView):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [IsAdminUser]


class AdminNewsletterListView(generics.ListAPIView):
    queryset = NewsletterSubscriber.objects.all()
    serializer_class = NewsletterSubscriberSerializer
    permission_classes = [IsAdminUser]
