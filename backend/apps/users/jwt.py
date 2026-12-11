"""
Ajustes a SimpleJWT.

Con CHECK_REVOKE_TOKEN cada token lleva un hash de la contraseña del usuario y
deja de valer cuando la contraseña cambia. SimpleJWT solo revisa ese hash en los
access tokens; este serializer también lo revisa al usar /api/token/refresh/, para
que un refresh robado no siga emitiendo access tokens tras un cambio de contraseña.
"""
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from rest_framework_simplejwt.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.settings import api_settings
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.utils import get_md5_hash_password


class RevocableTokenRefreshSerializer(TokenRefreshSerializer):
    def validate(self, attrs):
        if api_settings.CHECK_REVOKE_TOKEN:
            refresh = RefreshToken(attrs["refresh"])
            user_id = refresh.payload.get(api_settings.USER_ID_CLAIM)
            user = get_user_model().objects.filter(**{api_settings.USER_ID_FIELD: user_id}).first()
            hash_token = refresh.payload.get(api_settings.REVOKE_TOKEN_CLAIM)
            if user is None or hash_token != get_md5_hash_password(user.password):
                raise AuthenticationFailed(
                    _("The user's password has been changed."), code="password_changed"
                )
        return super().validate(attrs)
