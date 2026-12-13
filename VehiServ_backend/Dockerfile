# Stage 1: Build the Spring Boot application
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy pom.xml first to cache Maven dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code and package the executable JAR
COPY src ./src
RUN mvn clean package -DskipTests -B && cp target/vehiserve-backend-*.jar target/app.jar

# Stage 2: Lightweight runtime image
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Create non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy the packaged executable JAR
COPY --from=build --chown=appuser:appgroup /app/target/app.jar app.jar

USER appuser

EXPOSE 8081

# Respect cloud-injected PORT env var, defaulting to 8081
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8081} -jar app.jar"]
