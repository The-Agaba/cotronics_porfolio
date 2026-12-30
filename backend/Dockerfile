FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn package -DskipTests -B

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
RUN mkdir -p /app/uploads
COPY media/seed /app/media/seed
ENV MEDIA_SEED_DIR=/app/media/seed MEDIA_STORAGE_DIR=/app/uploads COOKIE_SECURE=true \
    SITE_URL=https://cotronics-porfolio.vercel.app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
