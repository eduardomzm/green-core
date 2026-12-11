from rest_framework.permissions import BasePermission


def _rol(request):
    """Rol del usuario autenticado, o None para anónimos (que no tienen `role`)."""
    user = request.user
    if not user or not user.is_authenticated:
        return None
    return getattr(user, 'role', None)


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return _rol(request) == "ADMIN"


class IsOperador(BasePermission):
    def has_permission(self, request, view):
        return _rol(request) == "OPERADOR"


class IsAlumno(BasePermission):
    def has_permission(self, request, view):
        return _rol(request) == "ALUMNO"


class IsTutor(BasePermission):
    def has_permission(self, request, view):
        return _rol(request) == "TUTOR"


class CanCreateDeposito(BasePermission):
    def has_permission(self, request, view):
        return _rol(request) in ['ADMIN', 'OPERADOR']
