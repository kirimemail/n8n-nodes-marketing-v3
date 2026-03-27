import {
	NodeConnectionTypes,
	NodeOperationError,
	type IExecuteFunctions,
	type INodeType,
	type INodeTypeDescription,
	type ILoadOptionsFunctions,
	type INodeListSearchResult,
	type INodePropertyOptions,
	type IDataObject,
	type INodeExecutionData,
} from 'n8n-workflow';
import crypto from 'crypto';

interface KirimEmailCredentials {
	username: string;
	apiToken: string;
}

export class KirimEmailMarketing implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'KIRIM.EMAIL Marketing API v3',
		name: 'kirimEmailMarketing',
		icon: {
			light: 'file:assets/logo-bg-white.svg',
			dark: 'file:assets/logo-bg-black.svg',
		},
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Manage subscribers and lists in KIRIM.EMAIL',
		defaults: {
			name: 'KIRIM.EMAIL',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'kirimEmailMarketingApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.kirim.email/v3',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/x-www-form-urlencoded',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Subscriber',
						value: 'subscriber',
					},
				],
				default: 'subscriber',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['subscriber'],
					},
				},
				options: [
					{
						name: 'Add to List',
						value: 'addToList',
						description: 'Add a subscriber to a list',
						action: 'Add subscriber to list',
					},
					{
						name: 'Delete From List',
						value: 'deleteFromList',
						description: 'Remove a subscriber from a list',
						action: 'Delete subscriber from list',
					},
				],
				default: 'addToList',
			},
			{
				displayName: 'List Name or ID',
				name: 'listId',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getLists',
				},
				default: '',
				displayOptions: {
					show: {
						resource: ['subscriber'],
						operation: ['addToList', 'deleteFromList'],
					},
				},
				description:
					'Choose from the list, or specify a List ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
			},
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				placeholder: 'subscriber@example.com',
				default: '',
				displayOptions: {
					show: {
						resource: ['subscriber'],
						operation: ['addToList', 'deleteFromList'],
					},
				},
				description: 'The subscriber email address',
			},
			{
				displayName: 'Subscriber ID',
				name: 'subscriberId',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						resource: ['subscriber'],
						operation: ['deleteFromList'],
					},
				},
				description: 'The subscriber ID (use instead of email)',
			},
			{
				displayName: 'Delete By',
				name: 'deleteBy',
				type: 'options',
				options: [
					{
						name: 'Email',
						value: 'email',
					},
					{
						name: 'Subscriber ID',
						value: 'id',
					},
				],
				default: 'email',
				displayOptions: {
					show: {
						resource: ['subscriber'],
						operation: ['deleteFromList'],
					},
				},
			},
			{
				displayName: 'Full Name',
				name: 'fullName',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						resource: ['subscriber'],
						operation: ['addToList'],
					},
				},
				description: 'The subscriber full name',
			},
			{
				displayName: 'Tags',
				name: 'tags',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						resource: ['subscriber'],
						operation: ['addToList'],
					},
				},
				description: 'Tags separated by comma',
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFieldsUi',
				type: 'fixedCollection',
				placeholder: 'Add Field',
				default: {},
				typeOptions: {
					multipleValues: true,
				},
				displayOptions: {
					show: {
						resource: ['subscriber'],
						operation: ['addToList'],
					},
				},
				options: [
					{
						name: 'fieldValues',
						displayName: 'Field',
						typeOptions: {
							multipleValueButtonText: 'Add Field',
						},
						values: [
							{
								displayName: 'Field Key Name or ID',
								name: 'fieldKey',
								type: 'options',
								typeOptions: {
									loadOptionsMethod: 'getSubscriberFields',
									loadOptionsDependsOn: ['listId'],
								},
								default: '',
								description: 'Choose a subscriber field or enter a custom field slug. Get field slugs from Subscriber Fields API. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
							},
							{
								displayName: 'Field Value',
								name: 'fieldValue',
								type: 'string',
								default: '',
								description: 'The value for this field',
							},
						],
					},
				],
			},
		],
	};

	methods = {
		listSearch: {
			getLists: async function (this: ILoadOptionsFunctions): Promise<INodeListSearchResult> {
				const credentials = (await this.getCredentials('kirimEmailApi')) as KirimEmailCredentials;
				const timestamp = Math.floor(Date.now() / 1000);
				const toHash = `${credentials.username}::${credentials.apiToken}::${timestamp}`;
				const generatedToken = crypto
					.createHmac('sha256', credentials.apiToken)
					.update(toHash)
					.digest('hex');

				// eslint-disable-next-line @n8n/community-nodes/no-http-request-with-manual-auth
				const response = await this.helpers.httpRequest({
					method: 'GET',
					url: '/list',
					headers: {
						'Auth-Id': credentials.username,
						'Auth-Token': generatedToken,
						Timestamp: timestamp.toString(),
					},
				});

				const lists = (response as { data: Array<{ id: string; name: string }> }).data || [];
				return {
					results: lists.map((list) => ({
						name: list.name,
						value: list.id,
					})),
				};
			},
		},
		loadOptions: {
			getSubscriberFields: async function (
				this: ILoadOptionsFunctions,
			): Promise<INodePropertyOptions[]> {
				const credentials = (await this.getCredentials('kirimEmailApi')) as KirimEmailCredentials;
				const timestamp = Math.floor(Date.now() / 1000);
				const toHash = `${credentials.username}::${credentials.apiToken}::${timestamp}`;
				const generatedToken = crypto
					.createHmac('sha256', credentials.apiToken)
					.update(toHash)
					.digest('hex');

				// eslint-disable-next-line @n8n/community-nodes/no-http-request-with-manual-auth
				const response = await this.helpers.httpRequest({
					method: 'GET',
					url: '/subscriber_field',
					headers: {
						'Auth-Id': credentials.username,
						'Auth-Token': generatedToken,
						Timestamp: timestamp.toString(),
					},
				});

				const fields =
					(response as { data: Array<{ id: string; name: string; slug: string }> }).data || [];
				return fields.map((field) => ({
					name: field.name,
					value: field.slug,
				}));
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			const credentials = (await this.getCredentials('kirimEmailApi')) as KirimEmailCredentials;
			const timestamp = Math.floor(Date.now() / 1000);
			const toHash = `${credentials.username}::${credentials.apiToken}::${timestamp}`;
			const generatedToken = crypto
				.createHmac('sha256', credentials.apiToken)
				.update(toHash)
				.digest('hex');

			const resource = this.getNodeParameter('resource', i) as string;
			const operation = this.getNodeParameter('operation', i) as string;

			let endpoint: string;
			let method: 'GET' | 'POST' | 'PUT' | 'DELETE';
			let body: URLSearchParams | undefined;

			if (resource === 'subscriber') {
				const listId = this.getNodeParameter('listId', i) as string;
				const email = this.getNodeParameter('email', i) as string;

				if (operation === 'addToList') {
					method = 'POST';
					endpoint = '/subscriber';
					body = new URLSearchParams();
					body.append('lists', listId);
					body.append('email', email);
					body.append('full_name', this.getNodeParameter('fullName', i) as string);

					const tags = this.getNodeParameter('tags', i) as string;
					if (tags) {
						body.append('tags', tags);
					}

					const additionalFields = this.getNodeParameter('additionalFieldsUi', i) as IDataObject;
					const fieldValues = additionalFields.fieldValues as IDataObject[];
					if (fieldValues && Array.isArray(fieldValues)) {
						for (const field of fieldValues) {
							if (field && typeof field === 'object') {
								const fieldKey = field.fieldKey as string;
								const fieldValue = field.fieldValue as string;
								if (fieldKey && fieldValue !== undefined && fieldValue !== '') {
									body.append(`fields[${fieldKey}]`, fieldValue);
								}
							}
						}
					}
				} else if (operation === 'deleteFromList') {
					const deleteBy = this.getNodeParameter('deleteBy', i) as string;
					if (deleteBy === 'email') {
						endpoint = `/subscriber/email/${encodeURIComponent(email)}`;
					} else {
						const subscriberId = this.getNodeParameter('subscriberId', i) as string;
						endpoint = `/subscriber/${subscriberId}`;
					}
					method = 'DELETE';
					body = undefined;
				} else {
					throw new NodeOperationError(this.getNode(), `Operation "${operation}" not supported`);
				}
			} else {
				throw new NodeOperationError(this.getNode(), `Resource "${resource}" not supported`);
			}

			// eslint-disable-next-line @n8n/community-nodes/no-http-request-with-manual-auth
			const response = await this.helpers.httpRequest({
				method,
				url: endpoint,
				headers: {
					'Auth-Id': credentials.username,
					'Auth-Token': generatedToken,
					Timestamp: timestamp.toString(),
				},
				body,
			});

			const executionData = this.helpers.returnJsonArray(response as IDataObject);
			returnData.push(...executionData);
		}

		return [returnData];
	}
}
