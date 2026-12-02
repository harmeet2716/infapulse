FROM python:3.12-slim

WORKDIR /app

# Install Python dependencies first for better Docker layer caching.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source code.
COPY . .

# Store SQLite database inside /app/data so it can be persisted via a Docker volume.
RUN mkdir -p /app/data
ENV DB_PATH=/app/data/infrapulse.db

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
