from django.urls import path
from .views import (
    ContactMessageCreateView,
    NewsletterSubscribeView,
    AdminContactMessageListView,
    AdminNewsletterListView,
)

urlpatterns = [
    path('contact/', ContactMessageCreateView.as_view(), name='contact'),
    path('newsletter/subscribe/', NewsletterSubscribeView.as_view(), name='newsletter_subscribe'),
    path('admin/contact-messages/', AdminContactMessageListView.as_view(), name='admin_contact_messages'),
    path('admin/newsletter/', AdminNewsletterListView.as_view(), name='admin_newsletter'),
]