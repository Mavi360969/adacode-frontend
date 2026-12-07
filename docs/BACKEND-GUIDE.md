# Guia do backend da AdaCode

Este guia descreve o backend necessário para substituir com segurança os dados simulados e o fallback local do frontend.

O frontend atual não é um sistema de autenticação seguro. Os dados que aparecem no navegador são apenas interface.

## Estrutura recomendada

Para um backend Spring Boot, use esta estrutura junto ao repositório do servidor:

```text
src/main/java/com/adacode/
├── AdaCodeApplication.java
├── config/
│   ├── SecurityConfig.java
│   ├── CorsConfig.java
│   └── PasswordEncoderConfig.java
├── auth/
│   ├── AuthController.java
│   ├── AuthService.java
│   ├── LoginRequest.java
│   └── LoginResponse.java
├── user/
│   ├── UserController.java
│   ├── UserService.java
│   ├── UserRepository.java
│   ├── UserEntity.java
│   └── UserDto.java
├── job/
├── workshop/
├── sponsorship/
├── forum/
├── connection/
├── message/
├── notification/
└── exception/
    ├── ApiExceptionHandler.java
    └── ResourceNotFoundException.java

src/main/resources/
├── application.properties
├── application-dev.properties
├── application-prod.properties
└── db/migration/
```

O repositório do frontend não deve conter o backend. O ideal é criar um repositório separado, por exemplo `adacode-backend`, ou uma pasta irmã chamada `adacode-backend`.

Não coloque no Git:

- Senhas.
- Secrets de JWT.
- Strings completas de conexão.
- Arquivos `.env`.
- Chaves privadas.
- Dados reais de usuárias.

## Banco de dados

Use PostgreSQL como banco principal. Ele oferece restrições, relacionamentos, concorrência e migrações adequadas.

Entidades mínimas:

### users

- `id`
- `name`
- `email` único
- `password_hash`
- `role`: `USER` ou `ADMIN`
- `professional_title`
- `area`
- `city`
- `bio`
- `profile_photo`
- `cover_photo`
- `created_at`
- `updated_at`

Nunca crie uma coluna `password` que guarde texto puro.

### jobs

- `id`
- `title`
- `company`
- `location`
- `work_model`
- `seniority`
- `area`
- `salary_range`
- `numeric_salary`
- `description`
- `created_by`
- `created_at`

### applications

- `id`
- `user_id`
- `job_id`
- `stage`
- `applied_at`

Use uma restrição única em `(user_id, job_id)`, impedindo candidaturas duplicadas.

### workshops

- `id`
- `title`
- `speaker`
- `starts_at`
- `format`
- `description`
- `created_by`

### workshop_registrations

- `id`
- `user_id`
- `workshop_id`
- `created_at`

### sponsorship_programs

- `id`
- `company`
- `title`
- `deadline`
- `description`

### forum_posts

- `id`
- `author_id`
- `category`
- `title`
- `content`
- `created_at`

### forum_comments

- `id`
- `post_id`
- `author_id`
- `content`
- `created_at`

### comment_replies

- `id`
- `comment_id`
- `author_id`
- `content`
- `created_at`

### connections

- `id`
- `requester_id`
- `recipient_id`
- `status`: `PENDING`, `ACCEPTED` ou `REJECTED`
- `created_at`

Use uma restrição que impeça a mesma solicitação duplicada.

### messages

- `id`
- `sender_id`
- `recipient_id`
- `content`
- `created_at`
- `read_at`

As mensagens só podem ser enviadas se houver uma conexão `ACCEPTED`.

### notifications

- `id`
- `user_id`
- `text`
- `read_at`
- `created_at`

## Autenticação

Use Spring Security com BCrypt e cookie HTTP-only.

Cadastro:

1. Validar formato do e-mail.
2. Converter o e-mail para letras minúsculas.
3. Verificar se já existe.
4. Validar senha forte no servidor.
5. Gerar um hash BCrypt.
6. Criar o usuário com papel `USER`.
7. Criar a sessão autenticada.
8. Retornar apenas os dados públicos do perfil.

Nunca valide apenas no frontend. Um usuário pode repetir uma requisição diretamente fora da interface.

Login:

1. Buscar o usuário pelo e-mail.
2. Validar o hash BCrypt.
3. Criar cookie de sessão seguro.
4. Retornar o perfil e o papel.

Não retorne `password_hash`, senha ou dados privados na resposta.

Configuração recomendada do cookie em produção:

- `HttpOnly`
- `Secure`
- `SameSite=Lax` ou `Strict`
- Expiração curta
- Domínio configurado apenas se necessário

Para aplicações separadas em subdomínios, valide também CORS e `credentials`.

## Endpoints mínimos

Base da API: `/api`.

| Método | Endpoint | Autenticação | Regra |
|---|---|---:|---|
| POST | `/auth/cadastro` | Não | Cria conta |
| POST | `/auth/login` | Não | Cria sessão |
| POST | `/auth/logout` | Sim | Encera sessão |
| GET | `/auth/me` | Sim | Retorna usuário da sessão |
| GET | `/usuarias` | Opcional | Lista perfis públicos |
| GET | `/usuarias/{id}` | Opcional | Obtém perfil público |
| PUT | `/usuarias/{id}` | Sim | Apenas o próprio perfil ou ADMIN |
| GET | `/vagas` | Não | Lista vagas |
| POST | `/vagas` | ADMIN | Cria vaga |
| DELETE | `/vagas/{id}` | ADMIN | Remove vaga |
| POST | `/vagas/{id}/candidaturas` | Sim | Cria candidatura |
| DELETE | `/vagas/{id}/candidaturas` | Sim | Cancela candidatura |
| PATCH | `/vagas/{id}/candidaturas/{userId}/etapa` | ADMIN | Avança etapa |
| GET | `/workshops` | Não | Lista workshops |
| POST | `/workshops` | ADMIN | Cria workshop |
| POST | `/workshops/{id}/inscricoes` | Sim | Confirma presença |
| DELETE | `/workshops/{id}/inscricoes` | Sim | Cancela presença |
| GET | `/programas` | Não | Lista programas |
| POST | `/programas` | ADMIN | Cria programa |
| GET | `/forum/postagens` | Não | Lista postagens |
| POST | `/forum/postagens` | Sim | Cria postagem |
| DELETE | `/forum/postagens/{id}` | Autor ou ADMIN | Remove postagem |
| POST | `/forum/postagens/{id}/comentarios` | Sim | Comenta |
| POST | `/forum/comentarios/{id}/respostas` | Sim | Responde |
| POST | `/conexoes/{id}/solicitacoes` | Sim | Envia solicitação |
| PATCH | `/conexoes/{id}/aceitar` | Destinatário | Aceita solicitação |
| DELETE | `/conexoes/{id}/solicitacoes` | Destinatário ou remetente | Recusa/cancela |
| GET | `/mensagens/{connectionId}` | Conexão aceita | Lista mensagens |
| POST | `/mensagens/{connectionId}` | Conexão aceita | Envia mensagem |
| GET | `/notificacoes` | Sim | Lista notificações |
| PATCH | `/notificacoes/{id}/lida` | Dono | Marca como lida |
| DELETE | `/notificacoes` | Dono | Limpa notificações |

Os nomes podem ser adaptados ao padrão existente do backend, mas a regra de autorização deve permanecer.

## Autorização

Nunca confie em `isAdmin` do frontend.

O backend deve aplicar regras em três níveis:

1. O endpoint exige autenticação.
2. O usuário possui o papel necessário.
3. O usuário possui propriedade sobre o recurso.

Exemplos:

- Alterar perfil: usuário precisa ser o dono ou ADMIN.
- Excluir postagem: usuário precisa ser autor ou ADMIN.
- Avançar candidatura: somente ADMIN.
- Aceitar conexão: somente o destinatário da solicitação.
- Ler mensagens: somente membros da conexão aceita.
- Ler dados privados: somente o dono da sessão.

## Tratamento de erros

Use respostas JSON consistentes:

```json
{
  "erro": "E-mail já cadastrado.",
  "codigo": "EMAIL_EXISTENTE"
}
```

Erros HTTP recomendados:

- `400`: dados inválidos.
- `401`: não autenticado.
- `403`: autenticado, mas sem autorização.
- `404`: recurso inexistente.
- `409`: conflito, como e-mail já cadastrado.
- `422`: dados semanticamente inválidos.
- `500`: erro interno sem revelar detalhes técnicos.

Não retorne stack traces ou mensagens internas ao frontend.

## CORS

Exemplo conceitual para Spring:

- Permitir origem `http://localhost:3000` em desenvolvimento.
- Permitir o domínio real do frontend em produção.
- Permitir métodos necessários.
- Permitir cabeçalhos necessários.
- Permitir credenciais.
- Não usar `*` quando cookies forem utilizados.

A configuração deve ser feita no backend, não no frontend.

## Integração com o frontend

Antes de implementar o backend:

1. Copie `.env.example` para `.env`.
2. Ajuste `REACT_APP_API_URL`.
3. Reinicie o servidor React após alterar o `.env`.
4. Execute o backend em uma porta diferente da porta do React.
5. Configure CORS.
6. Configure cookies.

Exemplo:

```text
REACT_APP_API_URL=http://localhost:8080/api
```

O cliente Axios já utiliza essa variável em [src/services/api.js](../src/services/api.js).

O frontend deve alterar o contexto de autenticação depois que o backend fornecer `/auth/me` e cookie de sessão.

## Migração dos dados locais

Não migre automaticamente todo o `localStorage` para o banco sem consentimento e validação.

Migração segura:

1. Cadastrar o usuário no backend.
2. Criar sessão.
3. Ler estado privado pela API.
4. Associar dados locais ao usuário.
5. Validar IDs e formatos.
6. Importar somente dados que o servidor aceite.
7. Remover dados locais privados após confirmação.

O `localStorage` deve continuar limitado a preferências e cache não sensível.

## Validação recomendada

Use testes no backend para:

- Cadastro com e-mail duplicado.
- Senha fraca rejeitada.
- Login correto e incorreto.
- Usuário não autenticado.
- Usuário comum tentando ação administrativa.
- Usuário alterando perfil alheio.
- Usuário excluindo postagem alheia.
- Aceite de conexão pelo destinatário correto.
- Mensagem sem conexão aceita.
- ID inexistente.
- SQL injection e payload excessivo.

Use também testes de migração e integração da API.
