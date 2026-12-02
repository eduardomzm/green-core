from django.utils.translation import gettext_lazy as _
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import AuthenticationFailed


class ActiveUserJWTAuthentication(JWTAuthentication):
    """
    JWTAuthentication que además rechaza cuentas desactivadas por el administrador
    (campo `activo`). Así, desactivar un usuario corta su acceso de inmediato y no
    solo cuando expire su access token.
    """

    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        if not user.activo:
            raise AuthenticationFailed(_("User is inactive"), code="user_inactive")
        return user
