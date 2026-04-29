<!-- title -->

<h1 align="center">
    <span>Orçamento Brasil - Sistema Fullstack de Gestão de Orçamentos</span>
</h1>

<br>

<!-- badges -->

<div align="left">
    <img src="https://img.shields.io/badge/license-MIT-yellow" alt="badge icon"></img>
    <img src="https://img.shields.io/badge/version-1.0-green" alt="badge icon"></img>
    <img src="https://img.shields.io/badge/status-em desenvolvimento-orange" alt="badge icon"></img>
</div>

<br>

<!-- About -->

## 💻 Sobre o Projeto

O **Orçamento Brasil** é um sistema fullstack desenvolvido para gerenciamento de orçamentos e clientes, simulando um ambiente real de aplicação comercial.

O sistema foi desenvolvido de ponta a ponta, desde a identificação do problema e levantamento de requisitos até a implementação e disponibilização em ambiente produtivo.

Foram aplicadas práticas utilizadas no mercado, como definição de regras de negócio, autenticação com JWT, integração entre frontend e backend via API REST, além de containerização com Docker e deploy em uma VPS linux.

<br>

### 🚀 Funcionalidades implementadas

* Autenticação com JWT (Spring Security)
* Cadastro e gerenciamento de clientes
* Criação e controle de orçamentos
* API REST estruturada
* Integração completa entre frontend (Angular) e backend (Spring Boot)
* Interface web responsiva
* Deploy em VPS com Nginx e HTTPS

<br>

### 🔄 Fluxo de uso do sistema

1. O usuário realiza login no sistema
2. Cadastra e gerencia seus clientes
3. Cria orçamentos vinculados a esses clientes
4. Manipula os orçamentos (edição, atualização de status, aprovação/reprovação)
5. Acompanha o andamento dos pedidos



<hr>
<br>

## 🌐 Demonstração

👉 Acesse o sistema:
http://orcamentobrasil.com.br



<hr>
<br>


## 🛠️ Tecnologias

### Backend

* Java 17
* Spring Boot
* Spring Security (JWT)
* Spring Data JPA / Hibernate
* Lombok

### Frontend

* Angular
* TypeScript
* HTML / CSS

### Infraestrutura

* Docker
* PostgreSQL
* VPS (Hostinger)
* Nginx


<hr>
<br>

## 📡 Endpoints

## 📡 Endpoints

### 🔐 Autenticação

| Método | Endpoint     | Descrição |
|--------|-------------|----------|
| POST   | /auth/login | Autenticação do usuário |

---

### 👤 Usuários

| Método | Endpoint                     | Descrição |
|--------|------------------------------|----------|
| POST   | /usuarios/admin              | Criar usuário administrador |
| POST   | /usuarios/comum              | Criar usuário comum |
| GET    | /usuarios                    | Listar usuários |
| GET    | /usuarios/exists/{username}  | Verificar se usuário existe |

---

### 👤 Clientes

| Método | Endpoint                  | Descrição |
|--------|--------------------------|----------|
| GET    | /clientes                | Listar clientes (com filtros e paginação) |
| GET    | /clientes/{id}           | Buscar cliente por ID |
| POST   | /clientes                | Criar cliente |
| PUT    | /clientes/{id}           | Atualizar cliente |
| DELETE | /clientes/{id}           | Deletar cliente |
| GET    | /clientes/proximo-id     | Buscar próximo ID |

---

### 📄 Orçamentos

| Método | Endpoint                          | Descrição |
|--------|----------------------------------|----------|
| POST   | /orcamentos                      | Criar orçamento |
| GET    | /orcamentos                      | Listar orçamentos (com filtros e paginação) |
| PUT    | /orcamentos/{id}                 | Atualizar orçamento |
| DELETE | /orcamentos/{id}                 | Deletar orçamento |
| PATCH  | /orcamentos/{id}/status          | Alterar status do orçamento |
| GET    | /orcamentos/proximo-id           | Buscar próximo ID |

---

### 📦 Pedidos

| Método | Endpoint                          | Descrição |
|--------|----------------------------------|----------|
| GET    | /pedidos                         | Listar pedidos (com filtros e paginação) |
| GET    | /pedidos/dados-dashboard         | Dados para dashboard |
| PATCH  | /pedidos/{id}/etapa              | Atualizar etapa do pedido |

---

### 📄 Geração de PDF

| Método | Endpoint     | Descrição |
|--------|-------------|----------|
| POST   | /gerar_pdf  | Geração de orçamento em PDF |

<hr>
<br>

## 🚀 Rodando o projeto

### 🔧 Backend

```bash
git clone https://github.com/seu-usuario/seu-repo
cd backend
mvn clean install
```

Configurar variáveis de ambiente:

```bash
DB_URL=jdbc:postgresql://localhost:5432/orcamento
DB_USERNAME=postgres
DB_PASSWORD=senha
JWT_SECRET=sua_chave
JWT_EXPIRATION=600000
```

Rodar:

```bash
java -jar target/app.jar
```

---

### 🎨 Frontend

```bash
cd frontend
npm install
ng serve
```

---

### 🐳 Docker

```bash
docker-compose up --build
```

<hr>
<br>

## 🔮 Melhorias futuras

* Geração de PDF de orçamentos
* Dashboard com métricas
* Controle de usuários
* Upload de arquivos
* CI/CD pipeline


<hr>
<br>

## 📄 Licença

MIT
