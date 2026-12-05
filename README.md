 <p align="center">
  <img src="n8n-logo-black-accent.svg" width="200" alt="n8n" />
</p>

<h1 align="center">n8n-nodes-sentryio-trigger</h1>

<p align="center">
  A community-built <a href="https://sentry.io/">Sentry</a> integration for <a href="https://n8n.io/">n8n</a>.
</p>

<p align="center">
  <i>Start workflows from Sentry webhook events, from issues and alerts to errors and comments.</i>
</p>

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

**@sinehypernova-0718/n8n-nodes-sentryio-triggerio-trigger** brings Sentry webhook events into n8n workflows, letting you start workflows automatically when Sentry produces an issue, alert, error, or comment instead of polling the API.

## ✨ Features

- **Sentry webhook trigger** — start an n8n workflow when a Sentry webhook event is received.
- **API token authentication** — authorize API requests with a Sentry authentication token sent as a bearer token.
- **Native n8n interface** — select the Sentry event that starts the workflow through the workflow editor.
- **Webhook signature verification** — verifies the `Sentry-Hook-Signature` header (HMAC-SHA256) so only genuine Sentry deliveries trigger the workflow.
- **Trigger events** — issue created/resolved/ignored/deleted, metric alert triggered, event alert triggered, comment created, and error.
- **Shared HTTP transport** — one authenticated transport for Sentry API calls (for example registering or querying webhooks), with rate-limit awareness and error mapping.

> **Note:** The exact set of Sentry webhook resources and actions, and their payload shapes, should be verified against the [Sentry webhooks documentation](https://docs.sentry.io/integrations/integration-platform/webhooks/) before going to production. Events marked below as TODO are not yet verified.

## 📁 Repository Structure

```text
n8n-nodes-sentryio-triggerio-trigger/
├── credentials/
│   └── SentryAuth.credentials.ts
├── icons/
│   └── sentry.svg
├── nodes/
│   └── Sentry/
│       ├── Sentry.node.ts
│       ├── Sentry.node.json
│       ├── errors/
│       │   ├── index.ts
│       │   └── mapApiError.ts
│       └── shared/
│           ├── apiRequest.ts
│           └── webhook.ts
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       ├── ci.yml
│       ├── ci-cla-check.yml
│       └── publish.yml
├── .gitignore
├── .prettierrc.js
├── .release-it.json
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── LICENSE.md
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── README.md
└── tsconfig.json
```

### Architecture

- **`credentials/`** — defines the Sentry Auth credential used to authenticate API requests.
- **`nodes/Sentry/`** — defines the Sentry trigger node and coordinates webhook handling and authenticated API requests.
- **`nodes/Sentry/shared/apiRequest.ts`** — the single authenticated transport. It shapes the request, attaches the bearer token, and converts failures into n8n errors.
- **`nodes/Sentry/shared/webhook.ts`** — verifies the `Sentry-Hook-Signature` header (HMAC-SHA256) and extracts webhook metadata (`Sentry-Hook-Resource`, `Request-ID`).
- **`nodes/Sentry/errors/`** — maps Sentry API failures into n8n's `NodeApiError`/`NodeOperationError`, preserving the original HTTP status and message.
- **`Sentry.node.ts`** — defines the n8n trigger node and coordinates webhook execution and error handling.
- **`Sentry.node.json`** — node codex metadata (identifier, categories, alias, documentation links).

Explicit exports keep imports predictable and avoid unnecessary wildcard exports. Additional events can follow the same structure as the integration expands.

## 📦 Installation

Install the package through your n8n instance using the community node installation interface.

1. Open your n8n instance.
2. Navigate to **Settings → Community Nodes**.
3. Select **Install**.
4. Enter the package name `@sinehypernova-0718/n8n-nodes-sentryio-trigger`.
5. Review and accept the installation confirmation.
6. Once installation completes, open a workflow and search for the Sentry node.

For detailed instructions, see the [n8n community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

> **Note:** The package name entered during installation must match the name under which this project is published to npm (`@sinehypernova-0718/n8n-nodes-sentryio-trigger`). Community node installation availability also depends on your n8n deployment configuration and administrator policies.

## 🪝 Triggers

The Sentry node is a **trigger node**: it starts a workflow when Sentry delivers a webhook event to the n8n webhook URL. Unlike action nodes, it has no input — it only produces output when an event arrives.

### Available trigger events

The node exposes the following Sentry webhook events through the **Event** selector. [TODO: verify the exact event list, resource values, and payload shapes against the Sentry webhooks documentation before populating.]

| Event | Description |
|-------|-------------|
| Issue created | Triggered when a new issue is created in Sentry. |
| Issue resolved | Triggered when an issue is resolved in Sentry. |
| Issue ignored | Triggered when an issue is ignored in Sentry. |
| Issue deleted | Triggered when an issue is deleted in Sentry. |
| Metric alert triggered | Triggered when a metric alert fires in Sentry. |
| Event alert triggered | Triggered when an event alert fires in Sentry. |
| Comment created | Triggered when a comment is added to an issue in Sentry. |
| Error | Triggered when an error event is received in Sentry. |

> **Note:** Sentry webhook resources include `installation`, `event_alert`, `issue`, `metric_alert`, `error`, `comment`, `seer`, and `preprod_artifact`, with actions such as `created`, `resolved`, and `deleted`. Not every combination above is confirmed to be emitted by Sentry's webhooks; treat unconfirmed events as placeholders.

### Event selection

Select the event you want to react to in the node editor. The selected event is exposed as the `event` parameter and is available in downstream nodes via `{{ $json.event }}` (and the full webhook payload in `{{ $json }}`).

### Webhook registration

When a workflow containing the Sentry trigger node is activated, n8n registers a webhook URL for the node. Sentry delivers matching events to that URL as `POST` requests with a JSON payload.

To receive events, configure a Sentry webhook (or Sentry App / integration subscription) that points at the n8n webhook URL shown in the node editor. [TODO: document the exact Sentry webhook registration steps and required scopes once verified against the Sentry integration-platform documentation.]

### Webhook lifecycle

- Sentry sends each event as an HTTP `POST` with `Content-Type: application/json`.
- The webhook payload includes `action`, `installation`, `data`, and `actor` fields, whose content depends on the resource.
- Webhooks should respond within 1 second. Otherwise, the response is considered a timeout.
- The node verifies the `Sentry-Hook-Signature` header before processing, so only deliveries signed with your Sentry Client Secret are accepted.

### Authentication

The Sentry trigger node uses a Sentry authentication token (Bearer) for API calls (for example to register or inspect webhooks). Incoming webhook deliveries are authenticated by signature verification using your Sentry Client Secret, not by the bearer token.

### Permissions

The configured token must cover the read scopes needed by the operations you perform (for example listing projects). Individual Sentry endpoints may require additional scopes or organization/app permissions. Keep your token and client secret private.

### Payload structure

All Sentry webhook requests share common elements:

- `action` — the action that corresponds with the resource (for example `created`).
- `installation` — an object with the `uuid` of the Sentry installation, so you can map the webhook to the appropriate installation.
- `data` — information about the resource; content differs by type.
- `actor` — who, if anyone, triggered the webhook (user, application, or Sentry).

Common headers:

- `Content-Type: application/json`
- `Request-ID` — a unique identifier for tracking and debugging.
- `Sentry-Hook-Resource` — the resource that triggered the action (for example `issue`).
- `Sentry-Hook-Timestamp` — the timestamp of the event.
- `Sentry-Hook-Signature` — an HMAC-SHA256 hex digest of the raw body, used to verify authenticity.

[TODO: document event-specific payload shapes once verified against the Sentry webhooks documentation.]

### Troubleshooting registration and delivery

If the trigger does not fire:

- Verify the Sentry credential is configured with the right base URL and a valid token.
- Confirm the Sentry webhook URL points at the n8n webhook URL shown in the node editor.
- Check that the Sentry Client Secret used for signature verification matches the one configured in Sentry.
- Confirm the token has the scope the operation needs.
- Verify required fields and supported parameter values.
- Review the error returned by n8n and consult the relevant Sentry API documentation.
- Remember webhooks must respond within 1 second or the delivery is treated as a timeout.

## 🔐 Credentials

The Sentry node authenticates against the Sentry API with an authentication token, sent as a `Bearer` token in the `Authorization` header.

### Prerequisites

Before configuring the credential, you need:

- A Sentry account (Sentry.io or a self-hosted/regional Sentry instance).
- An authentication token created in Sentry under **Account Settings > Developer Settings > Personal Tokens** (or via an internal integration), with the scopes required by your workflow.
- On self-hosted or regional instances, the correct base URL (for example `https://us.sentry.io/api/0`).
- For webhook delivery, a Sentry Client Secret used to sign incoming webhooks (obtained from your Sentry integration/app settings).

### Configure the credential

Create a Sentry Auth credential in n8n and supply the values required by the credential configuration.

| Setting      | Value                                                                                                                                                                                                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base URL     | Base URL of the Sentry API, including the `/api/0` prefix. Use `https://sentry.io/api/0` for Sentry.io, or your region-specific domain (for example `https://us.sentry.io/api/0`).                                  |
| Access Token | The Sentry authentication token. It is sent as `Authorization: Bearer <token>`.                                                                                                                                                                                       |

The credential test calls `GET /projects/` against the configured base URL — a read-only call that lists the projects the token can access — so it verifies the token against the same instance your workflows will use. The test reports whether a failure was caused by the token (401), by permissions (403), or by a base URL that does not point at the API (404).

### Permissions and access

The configured token covers the read permissions used by the current implementation. Individual operations may still require a specific scope, organization access, or an additional API permission.

Keep your token private. Never commit credentials to the repository or include tokens in issue reports, screenshots, or logs.

## 🧩 Compatibility

This package is designed for n8n's community node ecosystem and uses the n8n node API.

- **Integration type:** n8n community node.
- **Implementation language:** TypeScript.
- **API:** Sentry API v0.
- **Authentication:** Sentry authentication token (Bearer); webhook deliveries verified by HMAC-SHA256 signature.
- **Package distribution:** npm — end users install the published package with the n8n community nodes interface, and npm remains the registry the package is published to.
- **Development package manager:** pnpm — the repository is developed, built, and published with pnpm, pinned through the `packageManager` field in `package.json` and `pnpm-lock.yaml`.

The package declares its n8n node metadata and entry points in `package.json`. Compatibility depends on the n8n version, the available `n8n-workflow` APIs, and the package's dependencies.

**Node type:** Trigger (webhook). [TODO: state the minimum n8n version once verified.]

The `0.1.x` releases are pre-1.0 releases. Event coverage and compatibility may evolve as the integration develops.

## 🚀 Usage

After installing the node and configuring the Sentry Auth credential, you can incorporate Sentry webhook events into your n8n workflows.

### Basic workflow setup

1. Create a workflow in n8n.
2. Add the Sentry node.
3. Select your Sentry Auth credential.
4. Choose the event you want to react to (for example **Issue created**).
5. Connect the node to the other nodes in your workflow.
6. Activate the workflow so n8n registers the webhook URL.
7. Configure a Sentry webhook (or integration subscription) to deliver events to that URL.
8. Execute the workflow and inspect the returned data when an event arrives.

### Troubleshooting

If an operation or trigger fails:

- Verify that the Sentry credential is configured with the right base URL and a valid token.
- Confirm that the token has the permission the operation needs.
- Check that the supplied resource identifiers exist and are accessible to the token.
- On self-hosted or regional instances, verify that API access is enabled and that the caller matches any IP allowlist.
- Verify required fields and supported parameter values.
- Review the error returned by n8n and consult the relevant Sentry API documentation.

For general workflow guidance, see the [n8n Try it out documentation](https://docs.n8n.io/try-it-out/).

## 🛠️ Development

### Requirements

- **[Node.js](https://nodejs.org/)** (v22 or higher) and **pnpm**
  - Linux/Mac/WSL: Install via [nvm](https://github.com/nvm-sh/nvm)
  - Windows: Follow [Microsoft's NodeJS guide](https://learn.microsoft.com/en-us/windows/dev-environment/javascript/nodejs-on-windows)
- **[git](https://git-scm.com/downloads)**
- **[Corepack](https://nodejs.org/api/corepack.html)** (optional) — pnpm 12.4.2 is pinned in `package.json` via the `packageManager` field

```bash
corepack enable   # optional, if you do not have pnpm installed globally
pnpm install
```

> [!NOTE]
> The `@n8n/node-cli` is included as a dev dependency and is installed automatically when you run `pnpm install`. The CLI includes n8n for local development, so you do not need to install n8n globally.

### Available scripts

| Script                   | Description                                                                                                                             |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run dev`           | Start n8n with your node and watch for changes (runs `n8n-node dev`)                                                                    |
| `pnpm run build`         | Compile TypeScript to JavaScript for production (runs `n8n-node build`)                                                                 |
| `pnpm run build:watch`   | Build in watch mode (auto-rebuild on changes)                                                                                           |
| `pnpm run typecheck`     | Type-check the project without emitting files (runs `tsc --noEmit`)                                                                     |
| `pnpm run lint`          | Check your code for errors and style issues (runs `n8n-node lint`)                                                                      |
| `pnpm run lint:fix`      | Automatically fix linting issues when possible (runs `n8n-node lint --fix`)                                                             |
| `pnpm run release:local` | Create a release locally: bump the version, update the changelog, commit, tag (`vX.Y.Z`), and push — this triggers the publish workflow |
| `pnpm run release`       | The publish entry point used by the GitHub Actions publish workflow: lints, builds, and publishes to npm with provenance                |

> **Note:** `pnpm run release` is what CI runs. Locally, use `pnpm run release:local` to create the tag, because release-it's branch check targets `master`. The repository configuration in `.release-it.json` handles the `master` branch, the `vX.Y.Z` tag format, and the changelog generation.

### Release process

Releases are published by GitHub Actions, never from a local machine, so that every published version carries an npm provenance attestation (required by n8n for verified community nodes).

1. Make sure `master` is up to date and the working tree is clean.
2. Run `pnpm run release:local`. It lints, builds, prompts for a version bump, updates `CHANGELOG.md`, commits, creates a `vX.Y.Z` tag, and pushes it.
3. The push of the tag triggers `.github/workflows/publish.yml`, which checks out the tag, verifies that the tag matches `package.json`, checks that the version is not already on npm, and publishes it to npm with provenance.

> **Note:** the release creates a GitHub release as well, which needs a `GITHUB_TOKEN` with `repo` scope in your environment (for example `export GITHUB_TOKEN=$(gh auth token)`). Without it, release-it falls back to opening the GitHub release page in the browser.

### Required repository configuration

- A repository secret named `NPM_TOKEN` holding an npm granular access token with **read and write** publish permission for `@sinehypernova-0718/n8n-nodes-sentryio-trigger`.
  Alternatively, configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers) for this repository and the `publish.yml` workflow, and leave `NPM_TOKEN` unset.
- The default branch must be `master`; CI and the publish workflow are configured for it.
- `@n8n/node-cli` version 0.23.0 or later is required for npm provenance support.

## 🔗 Resources

- [Sentry API documentation](https://docs.sentry.io/api/) — API endpoints, request parameters, and responses.
- [Sentry API authentication](https://docs.sentry.io/api/auth/) — authentication tokens, OAuth2, and the `/projects/` endpoint.
- [Sentry API rate limits](https://docs.sentry.io/api/ratelimits/) — the documented request budget and the response headers it is sent with.
- [Sentry webhooks](https://docs.sentry.io/integrations/integration-platform/webhooks/) — webhook resources, headers, signature verification, and event types.
- [Sentry API tokens](https://docs.sentry.io/account/auth-tokens/) — creating and scoping API tokens.
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes) — community node discovery and installation.
- [n8n community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) — installation instructions.
- [n8n documentation](https://docs.n8n.io/) — workflow creation and node configuration.
- [GitHub repository](https://github.com/sinehypernova-0718/n8n-nodes-sentryio-trigger) — source code, issues, and contributions.

## 📝 Version history

### v0.1.0

Initial pre-1.0 release of the Sentry integration for n8n.

- Introduces the Sentry Trigger (webhook) node.
- Adds Sentry API token authentication for API requests.
- Includes webhook signature verification (HMAC-SHA256) and payload metadata extraction.
- Includes the issue, alert, comment, and error trigger events.
- Includes rate-limit aware transport and operation-specific error mapping where implemented.
- This release establishes the initial integration structure, with further Sentry events and operations available for future development.

## 📄 License

This project is licensed under the [MIT License](LICENSE.md).

---

_This is an independent community project and is not an official Sentry or n8n product._
