"""
Límites de intentos para los endpoints sensibles.

En una escuela muchos alumnos comparten la misma IP pública (la red del plantel),
así que un límite estricto solo por IP bloquearía a un salón entero. Por eso:
- Los límites estrictos van por *cuenta* (username/email enviado): frenan la fuerza
  bruta contra una persona sin afectar a las demás.
- Los límites por IP son holgados: solo frenan abusos masivos.

Las tasas se configuran en REST_FRAMEWORK['DEFAULT_THROTTLE_RATES'].
"""
from rest_framework.throttling import SimpleRateThrottle


class _PorCampoThrottle(SimpleRateThrottle):
    """Limita por el valor de un campo del cuerpo (normalizado), no por IP."""

    campo = None

    def get_cache_key(self, request, view):
        valor = request.data.get(self.campo) if hasattr(request, 'data') else None
        if not valor:
            return None  # Sin identificador no hay a quién limitar; aplica el límite por IP.
        return self.cache_format % {
            'scope': self.scope,
            'ident': str(valor).strip().lower()[:254],
        }


class LoginCuentaThrottle(_PorCampoThrottle):
    scope = 'login_cuenta'
    campo = 'username'


class ResetCuentaThrottle(_PorCampoThrottle):
    scope = 'password_reset_cuenta'
    campo = 'email'


class _PorIPThrottle(SimpleRateThrottle):
    def get_cache_key(self, request, view):
        return self.cache_format % {'scope': self.scope, 'ident': self.get_ident(request)}


class LoginIPThrottle(_PorIPThrottle):
    scope = 'login_ip'


class ResetIPThrottle(_PorIPThrottle):
    scope = 'password_reset_ip'


class ResetConfirmIPThrottle(_PorIPThrottle):
    scope = 'password_reset_confirm'


class RegistroIPThrottle(_PorIPThrottle):
    scope = 'registro'


class UnirseGrupoThrottle(SimpleRateThrottle):
    """Limita por usuario los intentos de adivinar códigos de invitación."""

    scope = 'unirse_grupo'

    def get_cache_key(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return self.cache_format % {'scope': self.scope, 'ident': self.get_ident(request)}
        return self.cache_format % {'scope': self.scope, 'ident': request.user.pk}
