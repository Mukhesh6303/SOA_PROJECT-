# Multi-stage Dockerfile for Record Service
# Stage 1: Build
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

COPY pom.xml .
COPY src ./src

RUN mvn clean package -DskipTests && \
    cp target/*.jar app.jar

# Stage 2: Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S precision && adduser -S precision -G precision
USER precision:precision

COPY --from=builder /app/app.jar app.jar

EXPOSE 2006

HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=5 \
  CMD wget -q --spider http://localhost:2006/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]
