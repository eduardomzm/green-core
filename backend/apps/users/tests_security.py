"""
Tests de regresión para los huecos de autorización/autenticación corregidos.
"""
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.reciclaje.models import Grupo
from apps.users.models import AlumnoGrupo, AlumnoPerfil, Carrera, ConexionUsuario

User = get_user_model()
PASSWORD = "Reciclo-Verde-2026"


class BaseSecurityTest(TestCase):
    def setUp(self):
        cache.clear()  # Los contadores de throttling viven en la caché.
        self.client = APIClient()
        self.carrera = Carrera.objects.create(nombre="Software", abreviatura="ISC")
        self.admin = User.objects.create_user(
            username="admin1", email="admin@t.com", password=PASSWORD, role=User.Roles.ADMIN
        )
        self.tutor = User.objects.create_user(
            username="tutor1", email="tutor@t.com", password=PASSWORD, role=User.Roles.TUTOR
        )
        self.otro_tutor = User.objects.create_user(
            username="tutor2", email="tutor2@t.com", password=PASSWORD, role=User.Roles.TUTOR
        )
        self.grupo = Grupo.objects.create(
            nombre="G1", carrera=self.carrera, tutor=self.tutor, codigo_invitacion="AAA111"
        )
        self.grupo2 = Grupo.objects.create(
            nombre="G2", carrera=self.carrera, tutor=self.otro_tutor, codigo_invitacion="BBB222"
        )
        self.alumno = User.objects.create_user(
            username="alumno1", email="alumno@t.com", password=PASSWORD, role=User.Roles.ALUMNO
        )
        self.perfil = AlumnoPerfil.objects.create(usuario=self.alumno, matricula="12345ABCD123")
        self.otro_alumno = User.objects.create_user(
            username="alumno2", email="alumno2@t.com", password=PASSWORD, role=User.Roles.ALUMNO
        )
        AlumnoPerfil.objects.create(usuario=self.otro_alumno, matricula="12345ABCD124")


class ViewSetPermissionsTest(BaseSecurityTest):
    def test_alumno_no_puede_editar_su_perfil_de_juego(self):
        self.client.force_authenticate(self.alumno)
        r = self.client.patch(f"/api/alumno-perfiles/{self.perfil.id}/", {"nivel": 99}, format="json")
        self.assertEqual(r.status_code, 403)
        self.perfil.refresh_from_db()
        self.assertEqual(self.perfil.nivel, 1)

    def test_alumno_no_puede_activarse_en_un_grupo(self):
        AlumnoGrupo.objects.create(alumno=self.alumno, grupo=self.grupo, estado="PENDIENTE_INGRESO")
        self.client.force_authenticate(self.alumno)
        ag = AlumnoGrupo.objects.get(alumno=self.alumno)
        r = self.client.patch(f"/api/alumno-grupos/{ag.id}/", {"estado": "ACTIVO"}, format="json")
        self.assertEqual(r.status_code, 403)
        r = self.client.post(
            "/api/alumno-grupos/",
            {"alumno": self.otro_alumno.id, "grupo": self.grupo.id, "estado": "ACTIVO"},
            format="json",
        )
        self.assertEqual(r.status_code, 403)
        ag.refresh_from_db()
        self.assertEqual(ag.estado, "PENDIENTE_INGRESO")

    def test_admin_si_gestiona_perfiles_y_membresias(self):
        self.client.force_authenticate(self.admin)
        r = self.client.patch(f"/api/alumno-perfiles/{self.perfil.id}/", {"nivel": 3}, format="json")
        self.assertEqual(r.status_code, 200)

    def test_alumno_no_puede_crear_editar_ni_borrar_grupos(self):
        self.client.force_authenticate(self.alumno)
        r = self.client.post(
            "/api/grupos/",
            {"nombre": "X", "carrera": self.carrera.id, "tutor": self.tutor.id},
            format="json",
        )
        self.assertEqual(r.status_code, 403)
        r = self.client.patch(f"/api/grupos/{self.grupo.id}/", {"tutor": self.otro_tutor.id}, format="json")
        self.assertEqual(r.status_code, 403)
        r = self.client.delete(f"/api/grupos/{self.grupo.id}/")
        self.assertEqual(r.status_code, 403)
        self.assertTrue(Grupo.objects.filter(id=self.grupo.id, tutor=self.tutor).exists())

    def test_tutor_no_puede_crear_grupos(self):
        self.client.force_authenticate(self.tutor)
        r = self.client.post(
            "/api/grupos/",
            {"nombre": "X", "carrera": self.carrera.id, "tutor": self.tutor.id},
            format="json",
        )
        self.assertEqual(r.status_code, 403)

    def test_admin_puede_crear_grupos(self):
        self.client.force_authenticate(self.admin)
        r = self.client.post(
            "/api/grupos/",
            {"nombre": "G3", "carrera": self.carrera.id, "tutor": self.tutor.id, "activo": True},
            format="json",
        )
        self.assertEqual(r.status_code, 201)

    def test_codigo_invitacion_solo_visible_para_admin_y_tutor_propio(self):
        self.client.force_authenticate(self.alumno)
        r = self.client.get("/api/grupos/")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(all("codigo_invitacion" not in g for g in r.data))

        self.client.force_authenticate(self.tutor)
        r = self.client.get("/api/grupos/")
        codigos = {g["id"]: g.get("codigo_invitacion") for g in r.data}
        self.assertEqual(codigos[self.grupo.id], "AAA111")
        self.assertIsNone(codigos[self.grupo2.id])

        self.client.force_authenticate(self.admin)
        r = self.client.get("/api/grupos/")
        self.assertTrue(all(g.get("codigo_invitacion") for g in r.data))

    def test_carreras_lectura_libre_escritura_admin(self):
        self.client.force_authenticate(self.alumno)
        self.assertEqual(self.client.get("/api/carreras/").status_code, 200)
        r = self.client.post("/api/carreras/", {"nombre": "Nueva", "abreviatura": "NV"}, format="json")
        self.assertEqual(r.status_code, 403)
        r = self.client.delete(f"/api/carreras/{self.carrera.id}/")
        self.assertEqual(r.status_code, 403)

        self.client.force_authenticate(self.admin)
        r = self.client.post("/api/carreras/", {"nombre": "Nueva", "abreviatura": "NV"}, format="json")
        self.assertEqual(r.status_code, 201)


class UnirseGrupoTest(BaseSecurityTest):
    def test_alumno_activo_no_puede_cambiarse_de_grupo_sin_aprobacion(self):
        AlumnoGrupo.objects.create(alumno=self.alumno, grupo=self.grupo, estado="ACTIVO")
        self.client.force_authenticate(self.alumno)
        r = self.client.post("/api/unirse-grupo/", {"codigo": "BBB222"}, format="json")
        self.assertEqual(r.status_code, 400)
        ag = AlumnoGrupo.objects.get(alumno=self.alumno)
        self.assertEqual((ag.grupo_id, ag.estado), (self.grupo.id, "ACTIVO"))

    def test_alumno_pendiente_puede_cambiar_su_solicitud(self):
        AlumnoGrupo.objects.create(alumno=self.alumno, grupo=self.grupo, estado="PENDIENTE_INGRESO")
        self.client.force_authenticate(self.alumno)
        r = self.client.post("/api/unirse-grupo/", {"codigo": "BBB222"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(AlumnoGrupo.objects.get(alumno=self.alumno).grupo_id, self.grupo2.id)


class LoginTest(BaseSecurityTest):
    def login(self, username, password=PASSWORD):
        return self.client.post("/api/token/", {"username": username, "password": password}, format="json")

    def test_login_por_username_y_por_email(self):
        self.assertEqual(self.login("alumno1").status_code, 200)
        self.assertEqual(self.login("ALUMNO@t.com").status_code, 200)
        self.assertEqual(self.login("alumno1", "incorrecta").status_code, 401)

    def test_usuario_desactivado_no_puede_iniciar_sesion(self):
        self.alumno.activo = False
        self.alumno.save()
        self.assertEqual(self.login("alumno1").status_code, 401)
        self.assertEqual(self.login("alumno@t.com").status_code, 401)

    def test_desactivar_invalida_tokens_existentes(self):
        refresh = RefreshToken.for_user(self.alumno)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")
        self.assertEqual(self.client.get("/api/users/me/").status_code, 200)

        self.alumno.activo = False
        self.alumno.save()
        self.assertEqual(self.client.get("/api/users/me/").status_code, 401)

        self.client.credentials()
        r = self.client.post("/api/token/refresh/", {"refresh": str(refresh)}, format="json")
        self.assertEqual(r.status_code, 401)

    def test_no_se_puede_usar_el_email_de_otro_como_username(self):
        self.client.force_authenticate(self.alumno)
        r = self.client.patch("/api/users/me/", {"username": "alumno2@t.com"}, format="json")
        self.assertEqual(r.status_code, 400)
        r = self.client.patch("/api/users/me/", {"username": "ALUMNO2"}, format="json")
        self.assertEqual(r.status_code, 400)
        r = self.client.patch("/api/users/me/", {"email": "Alumno2@T.com"}, format="json")
        self.assertEqual(r.status_code, 400)
        r = self.client.patch("/api/users/me/", {"email": "alumno2"}, format="json")
        self.assertEqual(r.status_code, 400)
        self.client.force_authenticate(None)
        # La otra cuenta sigue pudiendo entrar con su email.
        self.assertEqual(self.login("alumno2@t.com").status_code, 200)

    def test_login_ambiguo_heredado_no_rompe_con_500(self):
        # Datos previos a la corrección: un username igual al email de otra cuenta.
        User.objects.filter(pk=self.otro_alumno.pk).update(username="alumno@t.com")
        r = self.login("alumno@t.com")
        self.assertIn(r.status_code, (200, 401))


class MePatchValidationTest(BaseSecurityTest):
    def setUp(self):
        super().setUp()
        self.client.force_authenticate(self.alumno)

    def patch(self, data):
        return self.client.patch("/api/users/me/", data, format="json")

    def test_cambio_de_contrasena_aplica_validadores(self):
        r = self.patch({
            "contrasena_actual": PASSWORD,
            "nueva_contrasena": "123456",
            "repetir_contrasena": "123456",
        })
        self.assertEqual(r.status_code, 400)
        self.assertIn("nueva_contrasena", r.data)
        self.alumno.refresh_from_db()
        self.assertTrue(self.alumno.check_password(PASSWORD))

        r = self.patch({
            "contrasena_actual": PASSWORD,
            "nueva_contrasena": "Otra-Clave-Segura-99",
            "repetir_contrasena": "Otra-Clave-Segura-99",
        })
        self.assertEqual(r.status_code, 200)
        self.alumno.refresh_from_db()
        self.assertTrue(self.alumno.check_password("Otra-Clave-Segura-99"))

    def test_facebook_rechaza_urls_no_http(self):
        r = self.patch({"facebook": "javascript:alert(1)"})
        self.assertEqual(r.status_code, 400)
        r = self.patch({"facebook": "https://facebook.com/alumno1"})
        self.assertEqual(r.status_code, 200)
        r = self.patch({"facebook": ""})
        self.assertEqual(r.status_code, 200)

    def test_errores_no_guardan_cambios_parciales(self):
        r = self.patch({"biografia": "nueva bio", "username": "alumno2"})
        self.assertEqual(r.status_code, 400)
        self.alumno.refresh_from_db()
        self.assertEqual(self.alumno.biografia, "")

    def test_registro_rechaza_contrasena_debil_y_username_con_arroba(self):
        self.client.force_authenticate(None)
        base = {
            "username": "nuevo",
            "first_name": "N",
            "primer_apellido": "A",
            "email": "nuevo@t.com",
            "password": PASSWORD,
            "matricula": "12345ABCD999",
        }
        r = self.client.post("/api/users/registro/alumno/", {**base, "password": "12345678"}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("password", r.data)
        r = self.client.post("/api/users/registro/alumno/", {**base, "username": "x@y.com"}, format="json")
        self.assertEqual(r.status_code, 400)
        r = self.client.post("/api/users/registro/alumno/", base, format="json")
        self.assertEqual(r.status_code, 201)


class SeguidoresTest(BaseSecurityTest):
    def test_listas_de_seguidores_no_fallan(self):
        ConexionUsuario.objects.create(seguidor=self.otro_alumno, seguido=self.alumno)
        self.client.force_authenticate(self.alumno)
        r = self.client.get("/api/users/me/seguidores/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data[0]["username"], "alumno2")

        self.client.force_authenticate(self.otro_alumno)
        r = self.client.get("/api/users/me/siguiendo/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data[0]["username"], "alumno1")


class ThrottlingTest(BaseSecurityTest):
    def test_login_se_bloquea_por_cuenta_tras_muchos_intentos(self):
        for _ in range(10):
            r = self.client.post("/api/token/", {"username": "alumno1", "password": "mala"}, format="json")
            self.assertEqual(r.status_code, 401)
        r = self.client.post("/api/token/", {"username": "alumno1", "password": PASSWORD}, format="json")
        self.assertEqual(r.status_code, 429)
        # Otra cuenta desde la misma IP (mismo plantel) no se ve afectada.
        r = self.client.post("/api/token/", {"username": "alumno2", "password": PASSWORD}, format="json")
        self.assertEqual(r.status_code, 200)

    def test_login_cuenta_por_username_sin_importar_mayusculas(self):
        for _ in range(10):
            self.client.post("/api/token/", {"username": "Alumno1", "password": "mala"}, format="json")
        r = self.client.post("/api/token/", {"username": "ALUMNO1", "password": PASSWORD}, format="json")
        self.assertEqual(r.status_code, 429)

    def test_reset_de_contrasena_limitado_por_email(self):
        for _ in range(3):
            r = self.client.post("/api/password_reset/", {"email": "alumno@t.com"}, format="json")
            self.assertEqual(r.status_code, 200)
        r = self.client.post("/api/password_reset/", {"email": "alumno@t.com"}, format="json")
        self.assertEqual(r.status_code, 429)

    def test_unirse_grupo_limitado_por_usuario(self):
        self.client.force_authenticate(self.alumno)
        for _ in range(10):
            r = self.client.post("/api/unirse-grupo/", {"codigo": "ZZZ999"}, format="json")
            self.assertEqual(r.status_code, 404)
        r = self.client.post("/api/unirse-grupo/", {"codigo": "AAA111"}, format="json")
        self.assertEqual(r.status_code, 429)


class ResetPasswordEmailTest(BaseSecurityTest):
    def test_enlace_de_reset_usa_frontend_url(self):
        from django.core import mail
        from django.test import override_settings

        with override_settings(FRONTEND_URL="https://staging.greencore.test"):
            r = self.client.post("/api/password_reset/", {"email": "alumno@t.com"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("https://staging.greencore.test/restablecer-contrasena?token=", mail.outbox[0].body)


class AnonimoTest(TestCase):
    def test_endpoints_protegidos_responden_401_y_no_500(self):
        client = APIClient()
        for url in ("/api/users/", "/api/grupos/", "/api/depositos/", "/api/corte-mensual/", "/api/users/me/"):
            r = client.get(url)
            self.assertEqual(r.status_code, 401, url)


class RevocacionTokensTest(BaseSecurityTest):
    def tokens_por_login(self):
        r = self.client.post("/api/token/", {"username": "alumno1", "password": PASSWORD}, format="json")
        self.assertEqual(r.status_code, 200)
        return r.data

    def test_cambiar_contrasena_cierra_las_demas_sesiones(self):
        otra_sesion = self.tokens_por_login()
        sesion_actual = self.tokens_por_login()

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {sesion_actual['access']}")
        r = self.client.patch("/api/users/me/", {
            "contrasena_actual": PASSWORD,
            "nueva_contrasena": "Otra-Clave-Segura-99",
            "repetir_contrasena": "Otra-Clave-Segura-99",
        }, format="json")
        self.assertEqual(r.status_code, 200)
        nuevos = r.data["tokens"]

        # La otra sesión queda fuera: ni su access ni su refresh sirven.
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {otra_sesion['access']}")
        self.assertEqual(self.client.get("/api/users/me/").status_code, 401)
        self.client.credentials()
        r = self.client.post("/api/token/refresh/", {"refresh": otra_sesion["refresh"]}, format="json")
        self.assertEqual(r.status_code, 401)

        # La sesión que hizo el cambio sigue con los tokens nuevos.
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {nuevos['access']}")
        self.assertEqual(self.client.get("/api/users/me/").status_code, 200)
        self.client.credentials()
        r = self.client.post("/api/token/refresh/", {"refresh": nuevos["refresh"]}, format="json")
        self.assertEqual(r.status_code, 200)

    def test_patch_sin_cambio_de_contrasena_no_emite_tokens(self):
        self.client.force_authenticate(self.alumno)
        r = self.client.patch("/api/users/me/", {"biografia": "hola"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertNotIn("tokens", r.data)


class LogoutTest(BaseSecurityTest):
    def test_logout_invalida_el_refresh_token(self):
        r = self.client.post("/api/token/", {"username": "alumno1", "password": PASSWORD}, format="json")
        refresh = r.data["refresh"]

        r = self.client.post("/api/token/logout/", {"refresh": refresh}, format="json")
        self.assertEqual(r.status_code, 200)

        r = self.client.post("/api/token/refresh/", {"refresh": refresh}, format="json")
        self.assertEqual(r.status_code, 401)

    def test_otras_sesiones_siguen_activas_tras_logout(self):
        r1 = self.client.post("/api/token/", {"username": "alumno1", "password": PASSWORD}, format="json")
        r2 = self.client.post("/api/token/", {"username": "alumno1", "password": PASSWORD}, format="json")
        self.client.post("/api/token/logout/", {"refresh": r1.data["refresh"]}, format="json")
        r = self.client.post("/api/token/refresh/", {"refresh": r2.data["refresh"]}, format="json")
        self.assertEqual(r.status_code, 200)
