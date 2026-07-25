# Serverless URL Shortener 🔗

A high-performance, event-driven serverless microservice built with **TypeScript**, **AWS Lambda**, **Amazon DynamoDB**, and **Amazon API Gateway**. It transforms long URLs into short, compact links using **Base62 encoding** and handles instant 302 HTTP redirects.

---

## 🚀 Key Features & Architectural Highlights

- **Serverless Architecture**: Zero infrastructure maintenance. Scales automatically based on incoming traffic with pay-per-use cost efficiency.
- **Atomic Counter Concurrency Control**: Uses DynamoDB atomic `ADD` expressions on a centralized counter to guarantee unique, sequential IDs under high concurrent requests without race conditions.
- **Base62 Encoding**: Converts sequential integer IDs into compact, URL-safe alphanumeric codes (`0-9`, `a-z`, `A-Z`).
- **Multi-Environment CI/CD**: Fully automated deployment pipelines (`DEV` and `PROD`) powered by **GitHub Actions** using passwordless **AWS OIDC IAM Role authentication**.
- **Minimalistic Bundle Size**: Transpiled from TypeScript with production dependency pruning (`npm prune --omit=dev`) for fast Lambda cold start times.

---

## 🛠 Tech Stack

- **Language**: TypeScript / Node.js
- **Cloud Provider**: Amazon Web Services (AWS)
- **Compute**: AWS Lambda
- **Database**: Amazon DynamoDB
- **API Management**: Amazon API Gateway
- **CI/CD**: GitHub Actions (OIDC Authentication)

---


## 📁 Project Structure

```text
lambda-url-shortener/
├── .github/
│   └── workflows/
│       ├── dev.yml       # Triggers on feature/** branches -> Deploys to DEV Lambdas
│       └── prod.yml      # Triggers on main branch -> Deploys to PROD Lambdas
├── src/
│   ├── handlers/
│   │   ├── shorten.ts    # Lambda handler for creating short URLs
│   │   └── redirect.ts   # Lambda handler for HTTP 302 redirects
│   ├── services/
│   │   └── dynamodb.ts   # DynamoDB SDK client and atomic database operations
│   └── utils/
│       └── base62.ts     # Base62 encoder algorithm
├── .env.template         # Environment variables template
├── package.json
└── tsconfig.json
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory based on `.env.template`:

```ini
SERVICE_URL=https://your-api-gateway-domain.com
AWS_REGION=us-east-2
COUNTERS_TABLE_NAME=Counters
URLS_TABLE_NAME=Urls
ALPHABET=0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ
```

---

## 📑 API Reference

### 1. Shorten URL
- **Method**: `POST`
- **Path**: `/`
- **Body**:
  ```json
  {
    "url": "https://www.example.com/very-long-url-path"
  }
  ```
- **Response** (`200 OK`):
  ```json
  {
    "shortUrl": "https://your-api-gateway-domain.com/qi"
  }
  ```

### 2. Redirect to Original URL
- **Method**: `GET`
- **Path**: `/{code}` (e.g. `/qi`)
- **Response**: `302 Found`
- **Header**: `Location: https://www.example.com/very-long-url-path`

---

## ⚙️ Development & Build

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/lambda-url-shortener.git
   cd lambda-url-shortener
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Compile TypeScript**:
   ```bash
   npm run compile
   ```

---

## 🔒 Security & CI/CD Best Practices

- **Passwordless AWS OIDC**: Deployments do not store long-lived AWS Access Keys in GitHub Secrets. Instead, GitHub Actions requests temporary STS credentials using an IAM Role.
- **Least Privilege IAM**: Pipelines run with strictly scoped permissions (`lambda:UpdateFunctionCode`).
- **Clean CI Output**: Deployment commands use quiet flags (`npm ci --quiet`, `zip -rq`) and query filtering (`--query 'FunctionName' --output text`) to prevent sensitive environment metadata from leaking into build logs.