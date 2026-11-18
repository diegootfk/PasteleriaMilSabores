# ========================================================
# Etapa 1: Compilación de la aplicación Spring Boot
# ========================================================
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder

WORKDIR /app

# Copiar descriptor de dependencias de Maven
COPY pom.xml .

# Descargar dependencias para aprovechar la caché de capas de Docker
RUN mvn dependency:go-offline -B

# Copiar el código fuente completo del backend
COPY src ./src

# Compilar y empaquetar el artefacto JAR omitiendo pruebas en el empaquetado Docker
RUN mvn clean package -DskipTests

# ========================================================
# Etapa 2: Imagen de ejecución (Runtime ligera y segura)
# ========================================================
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Crear usuario y grupo sin privilegios para ejecución segura
RUN addgroup -S pasteleriagroup && adduser -S pasteleriauser -G pasteleriagroup

# Copiar el archivo JAR generado desde la etapa de compilación
COPY --from=builder /app/target/*.jar app.jar

# Asignar permisos al usuario de la aplicación
RUN chown -R pasteleriauser:pasteleriagroup /app

# Cambiar al usuario sin privilegios
USER pasteleriauser

# Exponer el puerto estándar de Spring Boot
EXPOSE 8080

# Opciones de JVM optimizadas para instancias con recursos moderados (ej. AWS EC2 t3.small con 2 GB RAM)
# Limita heap a 512m y Metaspace a 192m para convivir fluidamente con MySQL y el SO sin riesgo de OOM
ENV JAVA_OPTS="-XX:+UseContainerSupport -Xms256m -Xmx512m -XX:MaxMetaspaceSize=192m -XX:+ExitOnOutOfMemoryError -Djava.security.egd=file:/dev/./urandom"

# Comando de arranque del servicio backend
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
