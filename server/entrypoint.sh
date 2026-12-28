#!/bin/sh
set -e

python manage.py migrate --noinput

# Seed CarMake/CarModel records once if empty
python manage.py shell -c "
from djangoapp.models import CarMake
from djangoapp.populate import initiate
if CarMake.objects.count() == 0:
    initiate()
    print('Seeded initial CarMake and CarModel inventory.')
"

# Optionally create an admin user purely from environment variables (never hardcoded)
if [ -n "$DJANGO_SUPERUSER_USERNAME" ] && [ -n "$DJANGO_SUPERUSER_PASSWORD" ]; then
  python manage.py shell -c "
import os
from django.contrib.auth.models import User
u = os.environ['DJANGO_SUPERUSER_USERNAME']
p = os.environ['DJANGO_SUPERUSER_PASSWORD']
e = os.environ.get('DJANGO_SUPERUSER_EMAIL', 'admin@example.com')
if not User.objects.filter(username=u).exists():
    User.objects.create_superuser(username=u, email=e, password=p)
    print(f'Created superuser {u}')
"
fi

exec gunicorn djangoproj.wsgi:application --bind "0.0.0.0:${PORT:-8000}" --workers 2
