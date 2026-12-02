FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY agent.py .

ENV BACKEND_URL=http://backend:8000/api/metrics
ENV SERVER_ID=docker-host-node
ENV INTERVAL_SECONDS=5

CMD ["python", "-u", "agent.py"]
