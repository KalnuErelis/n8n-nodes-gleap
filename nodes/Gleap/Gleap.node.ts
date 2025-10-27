import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError } from 'n8n-workflow';

type GleapResource =
	| 'project'
	| 'feedback'
	| 'session'
	| 'conversation'
	| 'user'
	| 'news'
	| 'helpCenter'
	| 'snippet'
	| 'survey';

const API_BASE_URL = 'https://api.gleap.io';
const DASH_API_BASE_URL = 'https://dashapi.gleap.io';

function toJson(
	executeFunctions: IExecuteFunctions,
	value: IDataObject | string,
	parameterName: string,
): IDataObject {
	if (typeof value === 'object') {
		return value as IDataObject;
	}

	if (value === '') {
		return {};
	}

	try {
		return JSON.parse(value as string);
	} catch (error) {
		throw new NodeOperationError(executeFunctions.getNode(), {
			message: `Invalid JSON supplied for "${parameterName}": ${(error as Error).message}`,
		});
	}
}

export class Gleap implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Gleap',
		name: 'gleap',
		icon: 'file:gleap.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with the Gleap REST API',
		defaults: {
			name: 'Gleap',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'gleapApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: API_BASE_URL,
			json: true,
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				options: [
					{
						name: 'Conversation',
						value: 'conversation',
					},
					{
						name: 'Feedback',
						value: 'feedback',
					},
					{
						name: 'Help Center',
						value: 'helpCenter',
					},
					{
						name: 'News',
						value: 'news',
					},
					{
						name: 'Project',
						value: 'project',
					},
					{
						name: 'Session',
						value: 'session',
					},
					{
						name: 'Snippet',
						value: 'snippet',
					},
					{
						name: 'Survey',
						value: 'survey',
					},
					{
						name: 'User',
						value: 'user',
					},
				],
				default: 'project',
				required: true,
			},

			/* -------------------------------------------------------------------------- */
			/*                                Project operations                           */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['project'],
					},
				},
				options: [
					{
						name: 'Get',
						value: 'get',
						description: 'Get a project by ID',
					},
					{
						name: 'Get Many',
						value: 'getAll',
						description: 'List projects',
					},
					{
						name: 'Get Users',
						value: 'getUsers',
						description: 'List users of a project',
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a project',
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Project ID',
				name: 'projectId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['get', 'update', 'getUsers'],
					},
				},
				description: 'Identifier of the project in Gleap',
			},
			{
				displayName: 'Options',
				name: 'projectOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['getAll'],
					},
				},
				options: [
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 200,
						},
						default: 50,
						description: 'Maximum number of projects to return',
					},
				],
			},
			{
				displayName: 'Options',
				name: 'projectUserOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['getUsers'],
					},
				},
				options: [
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 200,
						},
						default: 50,
					},
					{
						displayName: 'Skip',
						name: 'skip',
						type: 'number',
						typeOptions: {
							minValue: 0,
						},
						default: 0,
					},
				],
			},
			{
				displayName: 'Update Fields (JSON)',
				name: 'projectUpdateFields',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				placeholder: '{"name": "My project"}',
				displayOptions: {
					show: {
						resource: ['project'],
						operation: ['update'],
					},
				},
				description: 'Raw JSON body with the fields to update',
			},

			/* -------------------------------------------------------------------------- */
			/*                               Feedback operations                          */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['feedback'],
					},
				},
				options: [
					{
						name: 'Archive',
						value: 'archive',
						description: 'Archive a feedback item',
					},
					{
						name: 'Create',
						value: 'create',
						description: 'Create a feedback item manually',
					},
					{
						name: 'Delete',
						value: 'delete',
						description: 'Delete a feedback item',
					},
					{
						name: 'Get',
						value: 'get',
						description: 'Get feedback item details',
					},
					{
						name: 'Get Archived',
						value: 'getArchived',
						description: 'List archived feedback items',
					},
					{
						name: 'Get Comments',
						value: 'getComments',
						description: 'List comments on a feedback item',
					},
					{
						name: 'Get Duplicates',
						value: 'getDuplicates',
						description: 'List duplicates of a feedback item',
					},
					{
						name: 'Get Many',
						value: 'getAll',
						description: 'List feedback items for a project',
					},
					{
						name: 'Subscribe User',
						value: 'subscribeUser',
						description: 'Subscribe a user to a feedback item',
					},
					{
						name: 'Update',
						value: 'update',
						description: 'Update a feedback item',
					},
					{
						name: 'Add Comment',
						value: 'addComment',
						description: 'Add a comment to a feedback item',
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Project ID',
				name: 'feedbackProjectId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['feedback'],
						operation: ['getAll', 'create', 'getArchived'],
					},
				},
				description: 'Identifier of the project the feedback belongs to',
			},
			{
				displayName: 'Feedback ID',
				name: 'feedbackId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['feedback'],
						operation: [
							'get',
							'update',
							'archive',
							'delete',
							'getComments',
							'getDuplicates',
							'addComment',
							'subscribeUser',
						],
					},
				},
				description: 'Identifier of the feedback item in Gleap',
			},
			{
				displayName: 'Filters',
				name: 'feedbackFilters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: {
					show: {
						resource: ['feedback'],
						operation: ['getAll', 'getArchived'],
					},
				},
				options: [
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 1000,
						},
						default: 50,
					},
					{
						displayName: 'Priority',
						name: 'priority',
						type: 'options',
						options: [
							{ name: 'High', value: 'HIGH' },
							{ name: 'Low', value: 'LOW' },
							{ name: 'Medium', value: 'MEDIUM' },
						],
						default: '',
					},
					{
						displayName: 'Skip',
						name: 'skip',
						type: 'number',
						typeOptions: {
							minValue: 0,
						},
						default: 0,
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'string',
						default: '',
						placeholder: 'lexorank',
					},
					{
						displayName: 'Status',
						name: 'status',
						type: 'string',
						default: '',
						placeholder: 'DONE',
					},
					{
						displayName: 'Tags',
						name: 'tags',
						type: 'string',
						default: '',
						description: 'Comma-separated list of tag labels',
					},
					{
						displayName: 'Type',
						name: 'type',
						type: 'string',
						default: '',
						placeholder: 'BUG',
					},
					{
						displayName: 'Spam',
						name: 'spam',
						type: 'boolean',
						default: false,
						description: 'Include spam items when retrieving archived feedback',
					},
				],
			},
			{
				displayName: 'Body (JSON)',
				name: 'feedbackBody',
				type: 'string',
				typeOptions: {
					rows: 5,
				},
				default: '',
				displayOptions: {
					show: {
						resource: ['feedback'],
						operation: ['create', 'update', 'addComment', 'subscribeUser'],
					},
				},
				description: 'Raw JSON payload to send with the request',
			},

			/* -------------------------------------------------------------------------- */
			/*                                Session operations                           */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['session'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a session manually',
					},
					{
						name: 'Delete',
						value: 'delete',
					},
					{
						name: 'Get',
						value: 'get',
					},
					{
						name: 'Get Events',
						value: 'getEvents',
						description: 'Stream events for a session',
					},
					{
						name: 'Get Many',
						value: 'getAll',
					},
					{
						name: 'Search',
						value: 'search',
						description: 'Search for sessions by term',
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Project ID',
				name: 'sessionProjectId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['session'],
						operation: ['getAll', 'get', 'delete', 'getEvents', 'search'],
					},
				},
			},
			{
				displayName: 'Session ID',
				name: 'sessionId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: {
					show: {
						resource: ['session'],
						operation: ['get', 'delete', 'getEvents'],
					},
				},
			},
			{
				displayName: 'Create Fields (JSON)',
				name: 'sessionCreateFields',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				displayOptions: {
					show: {
						resource: ['session'],
						operation: ['create'],
					},
				},
				description: 'JSON payload for creating a session',
			},
			{
				displayName: 'Options',
				name: 'sessionOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['session'],
						operation: ['getAll', 'getEvents', 'search'],
					},
				},
				options: [
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 1000,
						},
						default: 50,
					},
					{
						displayName: 'Skip',
						name: 'skip',
						type: 'number',
						typeOptions: {
							minValue: 0,
						},
						default: 0,
					},
					{
						displayName: 'Type',
						name: 'type',
						type: 'string',
						default: '',
						description: 'Filter sessions by type (e.g. "all")',
					},
					{
						displayName: 'With Feedback',
						name: 'withFeedback',
						type: 'boolean',
						default: false,
						description: 'Only return sessions that contain feedback',
					},
					{
						displayName: 'Search Term',
						name: 'searchTerm',
						type: 'string',
						default: '',
						description: 'Search term for the session search endpoints',
					},
					{
						displayName: 'Events Limit',
						name: 'eventsLimit',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 100,
						},
						default: 5,
						description: 'Limit when fetching session events',
					},
				],
			},

			/* -------------------------------------------------------------------------- */
			/*                             Conversation operations                         */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['conversation'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
						description: 'Create a conversation for a session',
					},
				],
				default: 'create',
			},
			{
				displayName: 'Project ID',
				name: 'conversationProjectId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['conversation'],
						operation: ['create'],
					},
				},
			},
			{
				displayName: 'Session ID',
				name: 'conversationSessionId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['conversation'],
						operation: ['create'],
					},
				},
				description: 'Session identifier used to start the conversation',
			},

			/* -------------------------------------------------------------------------- */
			/*                                 User operations                             */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['user'],
					},
				},
				options: [
					{
						name: 'Get Organization Users',
						value: 'getOrganizationUsers',
					},
					{
						name: 'Get Project Users',
						value: 'getProjectUsers',
					},
				],
				default: 'getProjectUsers',
			},
			{
				displayName: 'Project ID',
				name: 'userProjectId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['user'],
						operation: ['getProjectUsers'],
					},
				},
			},
			{
				displayName: 'Organization ID',
				name: 'organizationId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['user'],
						operation: ['getOrganizationUsers'],
					},
				},
			},

			/* -------------------------------------------------------------------------- */
			/*                                  News operations                            */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['news'],
					},
				},
				options: [
					{
						name: 'Create Article',
						value: 'createArticle',
					},
				],
				default: 'createArticle',
			},
			{
				displayName: 'Project ID',
				name: 'newsProjectId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['news'],
						operation: ['createArticle'],
					},
				},
			},
			{
				displayName: 'Body (JSON)',
				name: 'newsBody',
				type: 'string',
				typeOptions: {
					rows: 5,
				},
				default: '',
				displayOptions: {
					show: {
						resource: ['news'],
						operation: ['createArticle'],
					},
				},
				description: 'Raw JSON payload following Gleap news schema',
			},

			/* -------------------------------------------------------------------------- */
			/*                               Help center operations                        */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['helpCenter'],
					},
				},
				options: [
					{
						name: 'Create Article',
						value: 'createArticle',
					},
					{
						name: 'Get Article',
						value: 'getArticle',
					},
					{
						name: 'Get Articles',
						value: 'getArticles',
					},
					{
						name: 'Get Collections',
						value: 'getCollections',
					},
				],
				default: 'getCollections',
			},
			{
				displayName: 'Project ID',
				name: 'helpCenterProjectId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['helpCenter'],
					},
				},
			},
			{
				displayName: 'Collection ID',
				name: 'helpCenterCollectionId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['helpCenter'],
						operation: ['getArticles', 'getArticle', 'createArticle'],
					},
				},
			},
			{
				displayName: 'Article ID',
				name: 'helpCenterArticleId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['helpCenter'],
						operation: ['getArticle'],
					},
				},
			},
			{
				displayName: 'Parent Collection ID',
				name: 'helpCenterParentId',
				type: 'string',
				default: '',
				displayOptions: {
					show: {
						resource: ['helpCenter'],
						operation: ['getCollections'],
					},
				},
				description: 'Retrieve child collections of a parent collection',
			},
			{
				displayName: 'Body (JSON)',
				name: 'helpCenterBody',
				type: 'string',
				typeOptions: {
					rows: 5,
				},
				default: '',
				displayOptions: {
					show: {
						resource: ['helpCenter'],
						operation: ['createArticle'],
					},
				},
				description: 'Raw JSON payload defining the article content',
			},

			/* -------------------------------------------------------------------------- */
			/*                                 Snippet operations                          */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['snippet'],
					},
				},
				options: [
					{
						name: 'Create',
						value: 'create',
					},
					{
						name: 'Delete',
						value: 'delete',
					},
					{
						name: 'Update',
						value: 'update',
					},
				],
				default: 'create',
			},
			{
				displayName: 'Project ID',
				name: 'snippetProjectId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['snippet'],
					},
				},
			},
			{
				displayName: 'Snippet ID',
				name: 'snippetId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['snippet'],
						operation: ['update', 'delete'],
					},
				},
			},
			{
				displayName: 'Body (JSON)',
				name: 'snippetBody',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				displayOptions: {
					show: {
						resource: ['snippet'],
						operation: ['create', 'update'],
					},
				},
				description: 'Raw JSON payload for the snippet',
			},

			/* -------------------------------------------------------------------------- */
			/*                                 Survey operations                           */
			/* -------------------------------------------------------------------------- */

			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				displayOptions: {
					show: {
						resource: ['survey'],
					},
				},
				options: [
					{
						name: 'Get Responses',
						value: 'getResponses',
					},
				],
				default: 'getResponses',
			},
			{
				displayName: 'Project ID',
				name: 'surveyProjectId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['survey'],
						operation: ['getResponses'],
					},
				},
			},
			{
				displayName: 'Survey ID',
				name: 'surveyId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: {
					show: {
						resource: ['survey'],
						operation: ['getResponses'],
					},
				},
			},
			{
				displayName: 'Options',
				name: 'surveyOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['survey'],
						operation: ['getResponses'],
					},
				},
				options: [
					{
						displayName: 'Filter (JSON)',
						name: 'filter',
						type: 'string',
						typeOptions: {
							rows: 4,
						},
						default: '',
					},
					{
						displayName: 'Limit',
						name: 'limit',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 1000,
						},
						default: 100,
					},
					{
						displayName: 'Skip',
						name: 'skip',
						type: 'number',
						typeOptions: {
							minValue: 0,
						},
						default: 0,
					},
					{
						displayName: 'Sort',
						name: 'sort',
						type: 'string',
						default: '',
						placeholder: '-createdAt',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
			try {
				const resource = this.getNodeParameter('resource', itemIndex) as GleapResource;
				const operation = this.getNodeParameter('operation', itemIndex);

				let endpoint = '';
				let method: IHttpRequestMethods = 'GET';
				let body: IDataObject = {};
				let qs: IDataObject = {};
				let baseUrl = API_BASE_URL;

				if (resource === 'project') {
					if (operation === 'getAll') {
						endpoint = '/projects';
						const options = this.getNodeParameter('projectOptions', itemIndex, {}) as IDataObject;
						if (options.limit !== undefined && options.limit !== '') {
							qs.limit = options.limit;
						}
					} else if (operation === 'get') {
						const projectId = this.getNodeParameter('projectId', itemIndex) as string;
						endpoint = `/projects/${projectId}`;
					} else if (operation === 'update') {
						const projectId = this.getNodeParameter('projectId', itemIndex) as string;
						const updateRaw = this.getNodeParameter('projectUpdateFields', itemIndex) as
							| IDataObject
							| string;
						body = toJson(this, updateRaw, 'projectUpdateFields');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Update payload must not be empty.');
						}
						method = 'PUT';
						endpoint = `/projects/${projectId}`;
					} else if (operation === 'getUsers') {
						const projectId = this.getNodeParameter('projectId', itemIndex) as string;
						const options = this.getNodeParameter('projectUserOptions', itemIndex, {}) as IDataObject;
						if (options.limit !== undefined && options.limit !== '') {
							qs.limit = options.limit;
						}
						if (options.skip !== undefined && options.skip !== '') {
							qs.skip = options.skip;
						}
						endpoint = `/projects/${projectId}/users`;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported project operation: ${operation}`);
					}
				} else if (resource === 'feedback') {
					if (operation === 'getAll') {
						const projectId = this.getNodeParameter('feedbackProjectId', itemIndex) as string;
						const filters = this.getNodeParameter('feedbackFilters', itemIndex, {}) as IDataObject;
						if (filters.limit !== undefined && filters.limit !== '') {
							qs.limit = filters.limit;
						}
						if (filters.skip !== undefined && filters.skip !== '') {
							qs.skip = filters.skip;
						}
						if (filters.type) qs.type = filters.type;
						if (filters.status) qs.status = filters.status;
						if (filters.tags) qs.tags = filters.tags;
						if (filters.priority) qs.priority = filters.priority;
						if (filters.sort) qs.sort = filters.sort;
						endpoint = `/projects/${projectId}/tickets`;
					} else if (operation === 'getArchived') {
						const projectId = this.getNodeParameter('feedbackProjectId', itemIndex) as string;
						const filters = this.getNodeParameter('feedbackFilters', itemIndex, {}) as IDataObject;
						if (filters.limit !== undefined && filters.limit !== '') {
							qs.limit = filters.limit;
						}
						if (filters.skip !== undefined && filters.skip !== '') {
							qs.skip = filters.skip;
						}
						if (filters.sort) qs.sort = filters.sort;
						if (filters.spam !== undefined) qs.spam = filters.spam;
						endpoint = `/projects/${projectId}/bugs/archive`;
					} else if (operation === 'get') {
						const feedbackId = this.getNodeParameter('feedbackId', itemIndex) as string;
						endpoint = `/bugs/${feedbackId}`;
					} else if (operation === 'update') {
						const feedbackId = this.getNodeParameter('feedbackId', itemIndex) as string;
						const rawBody = this.getNodeParameter('feedbackBody', itemIndex, '') as
							| IDataObject
							| string;
						body = toJson(this, rawBody, 'feedbackBody');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Update payload must not be empty.');
						}
						method = 'PUT';
						endpoint = `/bugs/${feedbackId}`;
					} else if (operation === 'archive') {
						const feedbackId = this.getNodeParameter('feedbackId', itemIndex) as string;
						method = 'PUT';
						endpoint = `/bugs/${feedbackId}/archive`;
					} else if (operation === 'delete') {
						const feedbackId = this.getNodeParameter('feedbackId', itemIndex) as string;
						method = 'DELETE';
						endpoint = `/bugs/${feedbackId}`;
					} else if (operation === 'getComments') {
						const feedbackId = this.getNodeParameter('feedbackId', itemIndex) as string;
						endpoint = `/bugs/${feedbackId}/comments`;
					} else if (operation === 'getDuplicates') {
						const feedbackId = this.getNodeParameter('feedbackId', itemIndex) as string;
						endpoint = `/bugs/${feedbackId}/duplicates`;
					} else if (operation === 'addComment') {
						const feedbackId = this.getNodeParameter('feedbackId', itemIndex) as string;
						const rawBody = this.getNodeParameter('feedbackBody', itemIndex, '') as
							| IDataObject
							| string;
						body = toJson(this, rawBody, 'feedbackBody');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Comment payload must not be empty.');
						}
						method = 'POST';
						endpoint = `/bugs/${feedbackId}/comments`;
					} else if (operation === 'create') {
						const projectId = this.getNodeParameter('feedbackProjectId', itemIndex) as string;
						const rawBody = this.getNodeParameter('feedbackBody', itemIndex, '') as
							| IDataObject
							| string;
						body = toJson(this, rawBody, 'feedbackBody');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Create payload must not be empty.');
						}
						method = 'POST';
						endpoint = `/projects/${projectId}/bugs`;
					} else if (operation === 'subscribeUser') {
						const feedbackId = this.getNodeParameter('feedbackId', itemIndex) as string;
						const rawBody = this.getNodeParameter('feedbackBody', itemIndex, '') as
							| IDataObject
							| string;
						body = toJson(this, rawBody, 'feedbackBody');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Subscription payload must not be empty.');
						}
						method = 'PUT';
						endpoint = `/bugs/${feedbackId}/subscribe`;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported feedback operation: ${operation}`);
					}
				} else if (resource === 'session') {
					if (operation === 'getAll') {
						const projectId = this.getNodeParameter('sessionProjectId', itemIndex) as string;
						const options = this.getNodeParameter('sessionOptions', itemIndex, {}) as IDataObject;
						if (options.limit !== undefined && options.limit !== '') {
							qs.limit = options.limit;
						}
						if (options.skip !== undefined && options.skip !== '') {
							qs.skip = options.skip;
						}
						if (options.type) qs.type = options.type;
						if (options.withFeedback) qs.withFeedback = options.withFeedback;
						endpoint = `/projects/${projectId}/sessions`;
					} else if (operation === 'get') {
						const projectId = this.getNodeParameter('sessionProjectId', itemIndex) as string;
						const sessionId = this.getNodeParameter('sessionId', itemIndex) as string;
						endpoint = `/projects/${projectId}/sessions/${sessionId}`;
					} else if (operation === 'delete') {
						const projectId = this.getNodeParameter('sessionProjectId', itemIndex) as string;
						const sessionId = this.getNodeParameter('sessionId', itemIndex) as string;
						method = 'DELETE';
						endpoint = `/projects/${projectId}/sessions/${sessionId}`;
					} else if (operation === 'getEvents') {
						const projectId = this.getNodeParameter('sessionProjectId', itemIndex) as string;
						const sessionId = this.getNodeParameter('sessionId', itemIndex) as string;
						const options = this.getNodeParameter('sessionOptions', itemIndex, {}) as IDataObject;
						if (options.eventsLimit !== undefined && options.eventsLimit !== '') {
							qs.limit = options.eventsLimit;
						}
						endpoint = `/projects/${projectId}/sessions/${sessionId}/events`;
					} else if (operation === 'search') {
						const projectId = this.getNodeParameter('sessionProjectId', itemIndex) as string;
						const options = this.getNodeParameter('sessionOptions', itemIndex, {}) as IDataObject;
						if (!options.searchTerm) {
							throw new NodeOperationError(this.getNode(), 'Search term is required for session search.');
						}
						qs.searchTerm = options.searchTerm;
						endpoint = `/projects/${projectId}/sessions/searchindex`;
					} else if (operation === 'create') {
						const rawBody = this.getNodeParameter('sessionCreateFields', itemIndex, '') as
							| IDataObject
							| string;
						body = toJson(this, rawBody, 'sessionCreateFields');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Create payload must not be empty.');
						}
						method = 'POST';
						endpoint = '/v3/sessions';
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported session operation: ${operation}`);
					}
				} else if (resource === 'conversation') {
					if (operation === 'create') {
						const projectId = this.getNodeParameter('conversationProjectId', itemIndex) as string;
						const sessionId = this.getNodeParameter('conversationSessionId', itemIndex) as string;
						method = 'POST';
						body = { session: sessionId };
						endpoint = `/projects/${projectId}/conversation`;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported conversation operation: ${operation}`);
					}
				} else if (resource === 'user') {
					if (operation === 'getProjectUsers') {
						const projectId = this.getNodeParameter('userProjectId', itemIndex) as string;
						endpoint = `/projects/${projectId}/users`;
					} else if (operation === 'getOrganizationUsers') {
						const organizationId = this.getNodeParameter('organizationId', itemIndex) as string;
						endpoint = `/organisations/${organizationId}/users`;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported user operation: ${operation}`);
					}
				} else if (resource === 'news') {
					if (operation === 'createArticle') {
						const projectId = this.getNodeParameter('newsProjectId', itemIndex) as string;
						const rawBody = this.getNodeParameter('newsBody', itemIndex, '') as IDataObject | string;
						body = toJson(this, rawBody, 'newsBody');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'News payload must not be empty.');
						}
						method = 'POST';
						endpoint = `/projects/${projectId}/outbound`;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported news operation: ${operation}`);
					}
				} else if (resource === 'helpCenter') {
					baseUrl = DASH_API_BASE_URL;
					const projectId = this.getNodeParameter('helpCenterProjectId', itemIndex) as string;

					if (operation === 'getCollections') {
						endpoint = `/projects/${projectId}/helpcenter/collections`;
						const parentId = this.getNodeParameter('helpCenterParentId', itemIndex, '') as string;
						if (parentId) {
							qs.parentId = parentId;
						}
					} else if (operation === 'getArticles') {
						const collectionId = this.getNodeParameter('helpCenterCollectionId', itemIndex) as string;
						endpoint = `/projects/${projectId}/helpcenter/collections/${collectionId}/articles`;
					} else if (operation === 'getArticle') {
						const collectionId = this.getNodeParameter('helpCenterCollectionId', itemIndex) as string;
						const articleId = this.getNodeParameter('helpCenterArticleId', itemIndex) as string;
						endpoint = `/projects/${projectId}/helpcenter/collections/${collectionId}/articles/${articleId}`;
					} else if (operation === 'createArticle') {
						const collectionId = this.getNodeParameter('helpCenterCollectionId', itemIndex) as string;
						const rawBody = this.getNodeParameter('helpCenterBody', itemIndex, '') as
							| IDataObject
							| string;
						body = toJson(this, rawBody, 'helpCenterBody');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Article payload must not be empty.');
						}
						method = 'POST';
						endpoint = `/projects/${projectId}/helpcenter/collections/${collectionId}/articles`;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported help center operation: ${operation}`);
					}
				} else if (resource === 'snippet') {
					baseUrl = DASH_API_BASE_URL;
					const projectId = this.getNodeParameter('snippetProjectId', itemIndex) as string;

					if (operation === 'create') {
						const rawBody = this.getNodeParameter('snippetBody', itemIndex, '') as
							| IDataObject
							| string;
						body = toJson(this, rawBody, 'snippetBody');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Snippet payload must not be empty.');
						}
						method = 'POST';
						endpoint = `/projects/${projectId}/qaanswers`;
					} else if (operation === 'update') {
						const snippetId = this.getNodeParameter('snippetId', itemIndex) as string;
						const rawBody = this.getNodeParameter('snippetBody', itemIndex, '') as
							| IDataObject
							| string;
						body = toJson(this, rawBody, 'snippetBody');
						if (Object.keys(body).length === 0) {
							throw new NodeOperationError(this.getNode(), 'Snippet payload must not be empty.');
						}
						method = 'PUT';
						endpoint = `/projects/${projectId}/qaanswers/${snippetId}`;
					} else if (operation === 'delete') {
						const snippetId = this.getNodeParameter('snippetId', itemIndex) as string;
						method = 'DELETE';
						endpoint = `/projects/${projectId}/qaanswers/${snippetId}`;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported snippet operation: ${operation}`);
					}
				} else if (resource === 'survey') {
					if (operation === 'getResponses') {
						const projectId = this.getNodeParameter('surveyProjectId', itemIndex) as string;
						const surveyId = this.getNodeParameter('surveyId', itemIndex) as string;
						const options = this.getNodeParameter('surveyOptions', itemIndex, {}) as IDataObject;
						if (options.limit !== undefined && options.limit !== '') {
							qs.limit = options.limit;
						}
						if (options.skip !== undefined && options.skip !== '') {
							qs.skip = options.skip;
						}
						if (options.sort) qs.sort = options.sort;
						if (options.filter) {
							const parsedFilter = toJson(this, options.filter as IDataObject | string, 'filter');
							qs.filter = JSON.stringify(parsedFilter);
						}
						endpoint = `/projects/${projectId}/outbound/${surveyId}/responses`;
					} else {
						throw new NodeOperationError(this.getNode(), `Unsupported survey operation: ${operation}`);
					}
				} else {
					throw new NodeOperationError(this.getNode(), `Unsupported resource: ${resource}`);
				}

				const requestOptions: IHttpRequestOptions = {
					method,
					url: `${baseUrl}${endpoint}`,
					qs,
					body,
					json: true,
				};

				if (Object.keys(body).length === 0) {
					delete requestOptions.body;
				}

				if (Object.keys(qs).length === 0) {
					delete requestOptions.qs;
				}

				const responseData = await this.helpers.requestWithAuthentication.call(
					this,
					'gleapApi',
					requestOptions,
				);

				let normalizedResponse: IDataObject | IDataObject[];
				if (responseData === undefined || responseData === '') {
					normalizedResponse = { success: true };
				} else if (Array.isArray(responseData)) {
					normalizedResponse = responseData as IDataObject[];
				} else if (typeof responseData === 'object') {
					normalizedResponse = responseData as IDataObject;
				} else if (
					typeof responseData === 'string' ||
					typeof responseData === 'number' ||
					typeof responseData === 'boolean'
				) {
					normalizedResponse = { data: responseData } as IDataObject;
				} else {
					normalizedResponse = { data: JSON.stringify(responseData) } as IDataObject;
				}

				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(normalizedResponse),
					{ itemData: { item: itemIndex } },
				);

				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: (error as Error).message,
						},
						index: itemIndex,
					});
					continue;
				}

				throw new NodeApiError(this.getNode(), error as JsonObject);
			}
		}

		return [returnData];
	}
}
