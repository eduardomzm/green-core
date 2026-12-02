from django.contrib.auth.backends import ModelBackend
from django.contrib.auth import get_user_model

User = get_user_model()


def usuario_puede_autenticarse(user):
    """
    Regla única para decidir si una cuenta puede iniciar sesión o seguir usando
    sus tokens: debe estar activa tanto para Django (is_active) como para la
    plataforma (activo, el campo que gestiona el administrador).
    Se usa en el backend de login y en SIMPLE_JWT['USER_AUTHENTICATION_RULE'].
    """
    return (
        user is not None
        and getattr(user, 'is_active', False)
        and getattr(user, 'activo', False)
    )


class EmailOrUsernameModelBackend(ModelBackend):
    """
    Permite a un usuario autenticarse usando su username o su email.

    Primero se busca por username exacto; solo si no existe se busca por email
    (sin distinguir mayúsculas). Si el email coincide con más de una cuenta, no
    se autentica a nadie en lugar de fallar con un error 500.
    """

    def authenticate(self, request, username=None, password=None, **kwargs):
        if username is None:
            username = kwargs.get(User.USERNAME_FIELD)
        if not username or password is None:
            return None

        user = User.objects.filter(username=username).first()
        if user is None:
            candidatos = list(User.objects.filter(email__iexact=username)[:2])
            if len(candidatos) == 1:
                user = candidatos[0]

        if user is None:
            # Igualar el tiempo de respuesta para no revelar si la cuenta existe.
            User().set_password(password)
            return None

        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None

    def user_can_authenticate(self, user):
        return usuario_puede_autenticarse(user)
