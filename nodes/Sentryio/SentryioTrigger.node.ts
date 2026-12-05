import {
	NodeConnectionTypes,
	type IDataObject,
	type IHookFunctions,
	type ITriggerFunctions,
	type IWebhookFunctions,
	type INodeType,
	type INodeTypeDescription,
	type ITriggerResponse,
	type IWebhookResponseData,
} from 'n8n-workflow';

export class SentryioTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Sentry.io Trigger',
		name: 'sentryioTrigger',
		icon: { light: 'file:../../icons/sentryio.svg', dark: 'file:../../icons/sentryio.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description:
			'Start a workflow when a Sentry.io webhook event is received (for example an issue, alert, error, or comment).',
		defaults: {
			name: 'Sentry.io Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'sentryioApi',
				required: true,
				displayOptions: {
					show: {
						authentication: ['accessToken'],
					},
				},
			},
			{
				name: 'sentryioOAuth2Api',
				required: true,
				displayOptions: {
					show: {
						authentication: ['oAuth2'],
					},
				},
			},
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				path: 'sentryio',
				responseMode: 'onReceived',
				responseData: 'allEntries',
			},
		],
		properties: [
			{
				displayName: 'Authentication',
				name: 'authentication',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Access Token',
						value: 'accessToken',
					},
					{
						name: 'OAuth2',
						value: 'oAuth2',
					},
				],
				default: 'accessToken',
				description: 'The authentication method to use for Sentry.io API requests',
			},
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Comment Created',
						value: 'comment.created',
						description: 'Triggered when a comment is added to an issue in Sentry.io',
					},
					{
						name: 'Error',
						value: 'error',
						description: 'Triggered when an error event is received in Sentry.io',
					},
					{
						name: 'Event Alert Triggered',
						value: 'event_alert.triggered',
						description: 'Triggered when an event alert fires in Sentry.io',
					},
					{
						name: 'Issue Created',
						value: 'issue.created',
						description: 'Triggered when a new issue is created in Sentry.io',
					},
					{
						name: 'Issue Deleted',
						value: 'issue.deleted',
						description: 'Triggered when an issue is deleted in Sentry.io',
					},
					{
						name: 'Issue Ignored',
						value: 'issue.ignored',
						description: 'Triggered when an issue is ignored in Sentry.io',
					},
					{
						name: 'Issue Resolved',
						value: 'issue.resolved',
						description: 'Triggered when an issue is resolved in Sentry.io',
					},
					{
						name: 'Metric Alert Triggered',
						value: 'metric_alert.triggered',
						description: 'Triggered when a metric alert fires in Sentry.io',
					},
				],
				default: 'issue.created',
				description: 'The Sentry.io webhook event that starts the workflow',
			},
		],
	};

	/**
	 * Trigger lifecycle. Sentry.io delivers events over HTTP webhooks, so n8n
	 * registers the route declared in `description.webhooks` and invokes
	 * `webhook()` when an event arrives. There is no persistent connection to
	 * establish here, so this returns `undefined`.
	 */
	async trigger(this: ITriggerFunctions): Promise<ITriggerResponse | undefined> {
		return undefined;
	}

	/**
	 * Handles an incoming Sentry.io webhook delivery and emits its payload as the
	 * first workflow item.
	 *
	 * [TODO: verify the request body with `verifySentryWebhookSignature()` using
	 * the integration's Client Secret before emitting, once the credential
	 * carries a client secret and the raw body is available.]
	 */
	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const body = this.getBodyData() as IDataObject;
		return {
			workflowData: [[{ json: body }]],
		};
	}

	webhookMethods = {
		setup: {
			/**
			 * Whether the webhook is registered with Sentry.io. n8n registers the
			 * HTTP route declared in `description.webhooks` when the workflow
			 * activates. Telling Sentry.io where to send events (external webhook
			 * registration) is done in the Sentry.io UI / integration platform and
			 * is documented as a TODO in the README.
			 */
			async checkExists(this: IHookFunctions): Promise<boolean> {
				return true;
			},
			/**
			 * Register the n8n webhook URL with Sentry.io. External webhook
			 * registration in Sentry.io is configured manually (documented as a
			 * TODO in the README), so n8n's route is considered ready once the
			 * workflow is active.
			 */
			async create(this: IHookFunctions): Promise<boolean> {
				return true;
			},
			/**
			 * Clean up the webhook registration with Sentry.io.
			 */
			async delete(this: IHookFunctions): Promise<boolean> {
				return true;
			},
		},
	};
}
