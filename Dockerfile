FROM python:3.12-slim
WORKDIR /srv
ARG VISION=0
ENV TORCH_HOME=/srv/.torch ENABLE_VISION=$VISION PYTHONUNBUFFERED=1
COPY backend/requirements.txt backend/requirements-vision.txt ./
RUN pip install --no-cache-dir -r requirements.txt && if [ "$VISION" = "1" ]; then pip install --no-cache-dir -r requirements-vision.txt --extra-index-url https://download.pytorch.org/whl/cpu; fi
COPY backend/app ./app
COPY dist ./dist
RUN if [ "$VISION" = "1" ]; then python -c "import app.vision"; fi
RUN useradd -m app && chown -R app /srv
USER app
EXPOSE 8000
HEALTHCHECK --interval=30s CMD python -c "import urllib.request as u;u.urlopen('http://localhost:8000/api/health')"
CMD ["uvicorn","app.main:app","--host","0.0.0.0","--port","8000"]
