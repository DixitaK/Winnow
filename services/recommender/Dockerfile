FROM python:3.12-alpine
WORKDIR /srv
COPY server.py ./server.py
RUN addgroup -S recommender && adduser -S recommender -G recommender
USER recommender
EXPOSE 5000
CMD ["python", "server.py"]
