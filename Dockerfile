FROM node:22-alpine AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /service
COPY backend/pom.xml ./
COPY backend/src ./src
COPY --from=web /web/dist ./src/main/resources/static
RUN mvn -B -DskipTests package

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S -G app app && mkdir uploads && chown app:app uploads
COPY --from=build /service/target/*.jar /app/site.jar
COPY backend/media/seed /app/media/seed
ENV MEDIA_STORAGE_DIR=/app/uploads MEDIA_SEED_DIR=/app/media/seed COOKIE_SECURE=true
USER app
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/site.jar"]
