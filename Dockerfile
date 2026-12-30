FROM node:22-bookworm-slim

# Install Python 3 for ML inference (ml/predict.py)
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    && ln -sf /usr/bin/python3 /usr/bin/python \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install Python ML dependencies
COPY ml/requirements.txt ./ml/requirements.txt
RUN pip3 install --no-cache-dir --break-system-packages -r ml/requirements.txt

# Install Backend dependencies
COPY backend/package*.json ./backend/
RUN npm --prefix backend install --omit=dev

# Install Frontend dependencies and build static bundle
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend install
COPY frontend ./frontend
RUN npm --prefix frontend run build && rm -rf frontend/node_modules

# Copy remaining project files (backend, ml, root package.json)
COPY package.json ./
COPY backend ./backend
COPY ml ./ml

# Ensure SQLite DB is seeded if not already present
RUN if [ ! -f backend/database/ai_fraud.db ]; then node backend/database/seed.js; fi

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

CMD ["node", "backend/server.js"]
