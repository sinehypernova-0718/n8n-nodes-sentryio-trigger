import type { Icon, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class SentryioOAuth2Api implements ICredentialType {
	name = 'sentryioOAuth2Api';

	extends = ['oAuth2Api'];

	displayName = 'Sentry.io OAuth2 API';

	icon: Icon = { light: 'file:../icons/sentryio.svg', dark: 'file:../icons/sentryio.dark.svg' };

	documentationUrl = 'https://docs.sentry.io/api/auth/';

	properties: INodeProperties[] = [
		{
			displayName: 'Grant Type',
			name: 'grantType',
			type: 'hidden',
			default: 'authorizationCode',
		},
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default: 'https://sentry.io/oauth/authorize/',
			required: true,
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: 'https://sentry.io/oauth/token/',
			required: true,
		},
		{
			displayName: 'Scope',
			name: 'scope',
			type: 'hidden',
			default: '',
			description:
				'Space-separated list of Sentry API scopes (for example `org:read project:read`). Leave empty to use the default scopes of your Sentry application.',
		},
		{
			displayName: 'Auth URI Query Parameters',
			name: 'authQueryParameters',
			type: 'hidden',
			default: '',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'header',
		},
	];

	test: ICredentialTestRequest = {
		request: {
			method: 'GET',
			baseURL: 'https://sentry.io/api/0',
			url: '/projects/',
		},
	};
}
