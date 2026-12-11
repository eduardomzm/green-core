from django.core.management.base import BaseCommand

from apps.users.models import NivelConfig

NIVELES = [
    {'nivel': 1, 'nombre': 'Navegante', 'piezas_requeridas': 0, 'color': '#2D6A4F'},
    {'nivel': 2, 'nombre': 'Reciclador', 'piezas_requeridas': 51, 'color': '#00B4D8'},
    {'nivel': 3, 'nombre': 'Eco-Guerrero', 'piezas_requeridas': 151, 'color': '#FF9F1C'},
    {'nivel': 4, 'nombre': 'Maestro Verde', 'piezas_requeridas': 401, 'color': '#7209B7'},
]


class Command(BaseCommand):
    help = 'Crea o actualiza los niveles iniciales (NivelConfig). Es seguro correrlo varias veces.'

    def handle(self, *args, **options):
        for datos in NIVELES:
            _, creado = NivelConfig.objects.update_or_create(nivel=datos['nivel'], defaults=datos)
            accion = 'Creado' if creado else 'Actualizado'
            self.stdout.write(f"{accion} nivel {datos['nivel']}: {datos['nombre']}")
        self.stdout.write(self.style.SUCCESS('Niveles listos.'))
