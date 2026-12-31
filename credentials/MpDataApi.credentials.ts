import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class MpDataApi implements ICredentialType {
	name = 'mpDataApi';

	displayName = 'MPData API';

	icon: Icon = { light: 'file:../icons/mpdata.svg', dark: 'file:../icons/mpdata.dark.svg' };

	documentationUrl =
		'https://github.com/mpdata-dev/n8n-nodes-mpdata?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'One key works for both Ozon and Wildberries. You can create a key <a href="https://app.mpdata.dev/keys?new=1&utm_source=n8n&utm_medium=referral">in the dashboard</a>.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.mpdata.dev',
			url: '/v1/wb/prices',
			qs: { product_ids: '0' },
		},
	};
}
