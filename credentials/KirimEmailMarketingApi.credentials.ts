import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class KirimEmailMarketingApi implements ICredentialType {
	name = 'kirimEmailMarketingApi';

	displayName = 'KIRIM.EMAIL Marketing API V3 API';

	icon: Icon = {
		light: 'file:assets/logo-bg-white.svg',
		dark: 'file:assets/logo-bg-black.svg',
	};

	documentationUrl = 'https://docs.kirim.email';

	properties: INodeProperties[] = [
		{
			displayName: 'Username (Auth-ID)',
			name: 'username',
			type: 'string',
			default: '',
			description: 'The username or auth-id used for authentication',
		},
		{
			displayName: 'API Token',
			name: 'apiToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'The API token used to generate the HMAC authorization token',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'Auth-Id': '={{$credentials?.username}}',
				'Auth-Token': '={{$credentials?.apiToken}}',
				Timestamp: '={{$timestamp}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.kirim.email/v3',
			url: '/list',
			method: 'GET',
		},
	};
}
