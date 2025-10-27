import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class GleapApi implements ICredentialType {
	name = 'gleapApi';

	displayName = 'Gleap API';

	properties: INodeProperties[] = [
		{
			displayName: 'Bearer Token',
			name: 'token',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			description: 'API token retrieved from the Gleap /auth endpoint',
		},
	];

	authenticate = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.token}}',
			},
		},
	} satisfies IAuthenticateGeneric;

	test = {
		request: {
			method: 'GET',
			url: 'https://api.gleap.io/projects',
		},
	} satisfies ICredentialTestRequest;
}
