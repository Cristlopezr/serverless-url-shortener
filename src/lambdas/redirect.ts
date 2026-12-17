import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { jsonResponse } from '../utils/json-response';
import { getUrl } from '../services/dynamodb';

export const handler = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
    try {
        const code = event.pathParameters?.code;

        if (!code) {
            return jsonResponse(400, { message: 'Short code path parameter is required' });
        }

        const url = await getUrl(code);

        if (!url) {
            return jsonResponse(404, { message: 'Short URL not found' });
        }

        return {
            statusCode: 302,
            headers: { Location: url },
            body: '',
        };
    } catch (error) {
        console.error(error);
        return jsonResponse(500, { message: 'Internal server error' });
    }
};
