# ELGOODIE AI TRADER — Backend image (Phase 1)
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    TZ=UTC

WORKDIR /app

# Install dependencies first for better layer caching.
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source.
COPY app ./app

EXPOSE 8000

# Demo / paper trading only. The hard safeguard is also enforced in config.
ENV ENABLE_LIVE_EXECUTION=false

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
