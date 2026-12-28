# Multi-stage Dockerfile: builds React frontend and serves Django + React via Gunicorn
FROM node:18-alpine AS frontend_builder
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm install --legacy-peer-deps
COPY frontend/ ./
ENV CI=false
RUN npm run build

FROM python:3.11-slim
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

COPY . .
COPY --from=frontend_builder /frontend/build ./frontend/build

RUN chmod +x /app/entrypoint.sh && \
    python manage.py collectstatic --noinput

EXPOSE 8000
CMD ["/app/entrypoint.sh"]
