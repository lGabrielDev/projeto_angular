# =========================
# 1ª FASE: BUILD (Maven) // depois eh descartada
# =========================
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /app

# 1. só pom primeiro (melhor cache possível)
COPY pom.xml .

# 2. baixa dependências
RUN mvn dependency:go-offline

# 3. depois copia o código
COPY src ./src

# 4. build final
RUN mvn clean package -DskipTests

# =========================
# 2ª FASE: RUNTIME (leve) // Essa eh a fase que vira container.
# =========================
FROM eclipse-temurin:17-jdk


# instalamos o libreoffice
RUN apt-get update && apt-get install -y libreoffice && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# pega o jar gerado na etapa anterior
COPY --from=build /app/target/backend_marcenaria.jar app.jar

# expõe porta da API
EXPOSE 8080

# roda aplicação
ENTRYPOINT ["java", "-jar", "app.jar"]