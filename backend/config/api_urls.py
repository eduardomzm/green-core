from django.urls import path, include
from django_rest_passwordreset.views import (
    ResetPasswordConfirm,
    ResetPasswordRequestToken,
    ResetPasswordValidateToken,
)
from apps.users.throttles import ResetConfirmIPThrottle, ResetCuentaThrottle, ResetIPThrottle

# Mismas rutas que django_rest_passwordreset.urls, pero con límite de intentos
# (la librería las declara con throttle_classes = ()).
password_reset_urls = ([
    path('validate_token/', ResetPasswordValidateToken.as_view(throttle_classes=[ResetConfirmIPThrottle]), name='reset-password-validate'),
    path('confirm/', ResetPasswordConfirm.as_view(throttle_classes=[ResetConfirmIPThrottle]), name='reset-password-confirm'),
    path('', ResetPasswordRequestToken.as_view(throttle_classes=[ResetCuentaThrottle, ResetIPThrottle]), name='reset-password-request'),
], 'password_reset')

urlpatterns = [
    path('', include('apps.users.urls')),
    path('', include('apps.reciclaje.urls')),
    path("users/", include("apps.users.urls")),
    path('password_reset/', include(password_reset_urls, namespace='password_reset')),
]
