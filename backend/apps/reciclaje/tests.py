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
