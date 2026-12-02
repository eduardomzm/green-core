"""
Validaciones compartidas de identidad (username / email).

El login acepta username o email en el mismo campo, así que un username nunca
debe poder coincidir con el email de otra cuenta (ni al revés): si coincidieran,
el login sería ambiguo y una cuenta podría bloquear a otra.
"""
from django.contrib.auth import get_user_model
from django.contrib.auth.validators import UnicodeUsernameValidator
from django.core.exceptions import ValidationError
from django.core.validators import validate_email as django_validate_email


def _otros_usuarios(excluir_pk=None):
    qs = get_user_model().objects.all()
    if excluir_pk is not None:
        qs = qs.exclude(pk=excluir_pk)
    return qs


def validar_username(username, excluir_pk=None):
    """Devuelve un mensaje de error o None si el username es válido."""
    if not username:
        return "El nombre de usuario es obligatorio."
    if len(username) > 150:
        return "El nombre de usuario no puede exceder 150 caracteres."
    if "@" in username:
        return "El nombre de usuario no puede contener '@'."
    try:
        UnicodeUsernameValidator()(username)
    except ValidationError:
        return "Solo se permiten letras, números y los caracteres . + - _"

    otros = _otros_usuarios(excluir_pk)
    if otros.filter(username__iexact=username).exists():
        return "Este nombre de usuario ya está en uso."
    if otros.filter(email__iexact=username).exists():
        return "Este nombre de usuario ya está en uso."
    return None


def validar_email(email, excluir_pk=None):
    """Devuelve un mensaje de error o None si el email es válido."""
    if not email:
        return "El correo es obligatorio."
    try:
        django_validate_email(email)
    except ValidationError:
        return "Ingresa un correo válido."

    otros = _otros_usuarios(excluir_pk)
    if otros.filter(email__iexact=email).exists():
        return "Este correo ya está en uso."
    if otros.filter(username__iexact=email).exists():
        return "Este correo ya está en uso."
    return None
