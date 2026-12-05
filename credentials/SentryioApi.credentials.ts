import type {
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	IAuthenticateGeneric,
} from 'n8n-workflow';

export class SentryioApi implements ICredentialType {
	name = 'sentryioApi';

	displayName = 'Sentry.io API';

	icon: Icon = { light: 'file:../icons/sentryio.svg', dark: 'file:../icons/sentryio.dark.svg' };

	documentationUrl =
		'https://docs.sentry.io/api/auth/';

	properties: INodeProperties[] = [
		{
			displayName: 'Access Token',
			name: 'accessToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description:
				'A Sentry.io authentication token (Bearer). Create one in Sentry.io under Account Settings > Developer Settings > Personal Tokens, or via an internal integration. Grant the least privileged scopes that cover your workflow.',
			required: true,
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://sentry.io/api/0',
			placeholder: 'https://sentry.io/api/0',
			description:
				'Base URL of the Sentry.io API, including the `/api/0` prefix. Use `https://sentry.io/api/0` for Sentry.io, or your region-specific domain (for example `https://us.sentry.io/api/0`) for a self-hosted or regional instance.',
			required: true,
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.accessToken}}',
				Accept: 'application/json',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			// `GET /projects/` lists the projects the token can access. It is a
			// read-only call that validates the token against the same instance
			// your workflows will use.
			url: '/projects/',
			method: 'GET',
		},
		rules: [
			{
				type: 'responseCode',
				properties: {
					value: 401,
					message:
						'Sentry.io rejected the token (HTTP 401). It is missing, invalid, expired, or revoked.',
				},
			},
			{
				type: 'responseCode',
				properties: {
					value: 403,
					message:
						'Sentry.io denied access (HTTP 403). The token lacks the scope required to list projects.',
				},
			},
			{
				type: 'responseCode',
				properties: {
					value: 404,
					message:
						'Sentry.io returned HTTP 404 for GET /projects/. Verify that the base URL includes /api/0 and points at a reachable Sentry.io instance.',
				},
			},
		],
	};
}
