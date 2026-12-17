# Serverless URL Shortener (AWS CDK) 🔗

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![AWS CDK](https://img.shields.io/badge/AWS%20CDK-v2-FF9900?style=flat&logo=amazonaws&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?style=flat&logo=nodedotjs&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-10-F69220?style=flat&logo=pnpm&logoColor=white)

A high-performance, event-driven serverless microservice built with **TypeScript**, **AWS CDK**, **AWS Lambda (Node.js 24)**, **Amazon DynamoDB**, and **Amazon API Gateway (HTTP API)**. It transforms long URLs into short, compact links using **Base62 encoding** and handles instant `302` HTTP redirects.

---

## 🚀 Key Features & Architectural Highlights

- **Infrastructure as Code (AWS CDK)**: All AWS resources (DynamoDB tables, Lambda functions, HTTP API Gateway, IAM least-privilege grants, and outputs) are defined in TypeScript and provisioned per stage (`UrlShortenerStack-dev` and `UrlShortenerStack-prod`).
- **Atomic Counter Concurrency Control**: Uses DynamoDB atomic `ADD` expressions on a centralized counter table to guarantee unique, sequential IDs under high concurrent requests without race conditions.
- **Base62 Encoding**: Converts sequential integer IDs into compact, URL-safe alphanumeric codes (`0-9`, `a-z`, `A-Z`).
- **Optimized Lambda Bundling**: Uses `NodejsFunction` powered by **esbuild** to bundle TypeScript handlers into minimal, tree-shaken artifacts (excluding the AWS SDK v3 provided by the Node.js 24 runtime) for fast cold starts.
- **Multi-Environment CI/CD**: Automated pipelines powered by **GitHub Actions** (`pnpm`) and passwordless **AWS OIDC** authentication:
  - `feature/**` pushes automatically build, test, and deploy `UrlShortenerStack-dev`.
  - Pull Requests to `main` run build, unit tests, and `cdk synth` validation.
  - Merges to `main` run validation and pause for **manual approval** (via GitHub Environments) before deploying `UrlShortenerStack-prod`.
- **Stage-Aware Data Protection**: DynamoDB tables use `RemovalPolicy.RETAIN` in `prod` and `RemovalPolicy.DESTROY` in `dev`.

---

## 🛠 Tech Stack

- **Language & Runtime**: TypeScript / Node.js 24
- **Infrastructure as Code**: AWS CDK v2 (`aws-cdk-lib`)
- **Package Manager & Bundler**: pnpm + esbuild
- **Testing**: Jest + SWC (`@swc/jest`)
- **Cloud Services**: AWS Lambda, Amazon DynamoDB, Amazon API Gateway (HTTP API v2), AWS CloudFormation
- **CI/CD**: GitHub Actions (AWS OIDC Authentication)

---

## 📁 Project Structure

```text
lambda-url-shortener/
├── .github/
│   └── workflows/
│       ├── dev.yml                     # Push to feature/** -> build, test & deploy DEV stack
│       ├── pr.yml                      # PR to main -> build, test & cdk synth validation
│       └── prod.yml                    # Merge to main -> validate, manual approval & deploy PROD stack
├── src/
│   ├── infra/
│   │   ├── launcher.ts                 # CDK App entry point (UrlShortenerStack-dev & UrlShortenerStack-prod)
│   │   └── stacks/
│   │       └── url-shortener-stack.ts  # DynamoDB, HTTP API Gateway, Lambdas & IAM grants
│   ├── lambdas/
│   │   ├── shorten.ts                  # Lambda handler for creating short URLs
│   │   └── redirect.ts                 # Lambda handler for HTTP 302 redirects
│   ├── services/
│   │   └── dynamodb.ts                 # DynamoDB SDK client and atomic database operations
│   └── utils/
│       ├── generate-code-base62.ts     # Base62 encoder algorithm
│       ├── is-valid-https-url.ts       # HTTPS URL validation
│       ├── json-response.ts            # Standardized JSON HTTP responses
│       └── parse-json.ts               # Safe JSON body parsing
├── test/
│   └── cdk.test.ts                     # Unit / CDK stack tests
├── cdk.json
├── jest.config.js
├── package.json
├── pnpm-lock.yaml
└── tsconfig.json
```

---

## 📑 API Reference

The public API URL is exported as a CloudFormation output (`ApiUrl`) after deploying a stack.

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
    "shortUrl": "https://<api-id>.execute-api.<region>.amazonaws.com/qi"
  }
  ```

### 2. Redirect to Original URL
- **Method**: `GET`
- **Path**: `/{code}` (e.g. `/qi`)
- **Response**: `302 Found`
- **Header**: `Location: https://www.example.com/very-long-url-path`

---

## ⚙️ Development, Testing & Deployment

This project uses **`pnpm`** as its package manager.

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/lambda-url-shortener.git
   cd lambda-url-shortener
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Type-check and run unit tests**:
   ```bash
   pnpm build
   pnpm test
   ```

4. **Synthesize CloudFormation templates**:
   ```bash
   pnpm exec cdk synth
   ```

5. **Preview changes & deploy a stack** *(requires AWS credentials and a bootstrapped CDK environment)*:
   ```bash
   pnpm exec cdk diff UrlShortenerStack-dev
   pnpm exec cdk deploy UrlShortenerStack-dev
   ```

---

## 🔒 Security & CI/CD Best Practices

- **Passwordless AWS OIDC**: GitHub Actions assumes an AWS IAM Role (`secrets.ROLE_ARN`) via OIDC to obtain short-lived STS credentials—no long-lived AWS Access Keys are stored in GitHub.
- **Least-Privilege Runtime IAM**: Each Lambda function receives only the exact DynamoDB permissions it needs via CDK grants (`readWriteData` / `writeData` for `ShortenFunction`, `readData` for `RedirectFunction`).
- **Protected Production Deployments**: `prod.yml` separates validation from deployment and targets the `prod` GitHub Environment so production deployments require manual reviewer approval before executing `cdk deploy UrlShortenerStack-prod`.
