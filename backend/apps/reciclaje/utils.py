from datetime import timedelta

from django.db.models import DateField
from django.db.models.functions import TruncWeek
from django.utils import timezone

from .models import Deposito


def calculate_streak(user):
    """
    Racha actual de un alumno: cuántas semanas consecutivas (lunes a domingo, hora
    local) tienen al menos un depósito, contando desde esta semana o la anterior.

    La base de datos agrupa los depósitos por semana, así que no se cargan todos los
    depósitos del alumno en memoria.
    """
    semanas = list(
        Deposito.objects.filter(alumno=user)
        .annotate(semana=TruncWeek('fecha', output_field=DateField()))
        .values_list('semana', flat=True)
        .distinct()
        .order_by('-semana')
    )
    if not semanas:
        return 0

    hoy = timezone.localdate()
    lunes_actual = hoy - timedelta(days=hoy.weekday())
    una_semana = timedelta(weeks=1)

    # La racha sigue viva si el último depósito fue esta semana o la anterior.
    if semanas[0] < lunes_actual - una_semana:
        return 0

    racha = 1
    for reciente, anterior in zip(semanas, semanas[1:]):
        if reciente - anterior != una_semana:
            break
        racha += 1
    return racha
