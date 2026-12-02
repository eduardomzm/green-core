from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from apps.users.models import Carrera, AlumnoPerfil, AlumnoGrupo
from apps.reciclaje.models import Grupo, Material, Deposito
from django.utils import timezone

User = get_user_model()

class ReciclajeModuleTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.carrera = Carrera.objects.create(nombre="Ingeniería de Software", abreviatura="ISC")
        self.tutor = User.objects.create_user(username='tutor_r', password='p', role=User.Roles.TUTOR)
        self.grupo = Grupo.objects.create(nombre="ISC-G1", carrera=self.carrera, tutor=self.tutor, codigo_invitacion="SW1")
        
        self.student = User.objects.create_user(username='student_r', password='p', role=User.Roles.ALUMNO)
        self.perfil = AlumnoPerfil.objects.create(usuario=self.student, matricula="54321SWFT123")
        AlumnoGrupo.objects.create(alumno=self.student, grupo=self.grupo, estado='ACTIVO')
        
        self.material = Material.objects.create(nombre="PET")
        self.client.force_authenticate(user=self.student)

    def test_rankings_with_group_info(self):
        """Prueba que el ranking incluya info de carrera (abreviatura) y grupo."""
        # Crear un depósito
        Deposito.objects.create(
            alumno=self.student, 
            material=self.material, 
            cantidad=5, 
            operador=self.tutor # Usando tutor como operador para el test
        )
        
        response = self.client.get('/api/rankings/')
        self.assertEqual(response.status_code, 200)
        
        # Verificar que el primer resultado en top_alumnos tenga los campos esperados
        top_alumnos = response.data['top_alumnos']
        self.assertTrue(len(top_alumnos) > 0)
        
        first_student = top_alumnos[0]
        self.assertEqual(first_student['alumno__username'], 'student_r')
        self.assertEqual(first_student['alumno__alumnogrupo__grupo__nombre'], 'ISC-G1')
        self.assertEqual(first_student['alumno__alumnogrupo__grupo__carrera__abreviatura'], 'ISC')
        self.assertEqual(first_student['total_piezas'], 5)


class ZonaHorariaTest(TestCase):
    """Los cortes de mes deben usar la hora local de la escuela, no UTC."""

    def setUp(self):
        import datetime
        from zoneinfo import ZoneInfo
        self.client = APIClient()
        operador = User.objects.create_user(username='op', password='p', role=User.Roles.OPERADOR)
        self.alumno = User.objects.create_user(username='al', password='p', role=User.Roles.ALUMNO)
        material = Material.objects.create(nombre="PET")
        # 31 de enero, 8 pm en Ciudad de México = 1 de febrero, 2 am UTC.
        fecha = datetime.datetime(2026, 1, 31, 20, 0, tzinfo=ZoneInfo('America/Mexico_City'))
        Deposito.objects.create(alumno=self.alumno, operador=operador, material=material, cantidad=7, fecha=fecha)
        self.client.force_authenticate(user=self.alumno)

    def test_deposito_nocturno_cuenta_en_su_mes_local(self):
        enero = self.client.get('/api/rankings/', {'timeframe': 'mensual', 'month': '2026-01'})
        febrero = self.client.get('/api/rankings/', {'timeframe': 'mensual', 'month': '2026-02'})
        self.assertEqual([a['total_piezas'] for a in enero.data['top_alumnos']], [7])
        self.assertEqual(febrero.data['top_alumnos'], [])


class RachaTest(TestCase):
    def setUp(self):
        self.operador = User.objects.create_user(username='op2', password='p', role=User.Roles.OPERADOR)
        self.alumno = User.objects.create_user(username='al2', password='p', role=User.Roles.ALUMNO)
        self.material = Material.objects.create(nombre="Lata")

    def depositar(self, dias_atras):
        import datetime
        fecha = timezone.localtime() - datetime.timedelta(days=dias_atras)
        Deposito.objects.create(alumno=self.alumno, operador=self.operador, material=self.material, cantidad=1, fecha=fecha)

    def racha(self):
        from apps.reciclaje.utils import calculate_streak
        return calculate_streak(self.alumno)

    def test_sin_depositos(self):
        self.assertEqual(self.racha(), 0)

    def test_semanas_consecutivas(self):
        for semanas in (0, 1, 2):
            self.depositar(7 * semanas)
        self.depositar(1)  # Dos depósitos en una semana cuentan una sola vez.
        self.assertEqual(self.racha(), 3)

    def test_hueco_corta_la_racha(self):
        for semanas in (0, 1, 3, 4):
            self.depositar(7 * semanas)
        self.assertEqual(self.racha(), 2)

    def test_racha_viva_si_el_ultimo_fue_la_semana_pasada(self):
        for semanas in (1, 2):
            self.depositar(7 * semanas)
        self.assertEqual(self.racha(), 2)

    def test_racha_muerta_tras_dos_semanas_sin_depositar(self):
        self.depositar(7 * 2)
        self.depositar(7 * 3)
        self.assertEqual(self.racha(), 0)

    def test_cruce_de_anio(self):
        import datetime
        from unittest import mock
        from zoneinfo import ZoneInfo
        tz = ZoneInfo('America/Mexico_City')
        # Semanas que empiezan el 22 y 29 de dic de 2025 y el 5 de ene de 2026.
        for dia in (datetime.datetime(2025, 12, 24, 12, tzinfo=tz),
                    datetime.datetime(2025, 12, 31, 12, tzinfo=tz),
                    datetime.datetime(2026, 1, 7, 12, tzinfo=tz)):
            Deposito.objects.create(alumno=self.alumno, operador=self.operador, material=self.material, cantidad=1, fecha=dia)
        with mock.patch('apps.reciclaje.utils.timezone.localdate', return_value=datetime.date(2026, 1, 8)):
            self.assertEqual(self.racha(), 3)
