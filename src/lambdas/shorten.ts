import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { generateCode } from '../utils/generate-code-base62';
import { jsonResponse } from '../utils/json-response';
import { parseJson } from '../utils/parse-json';
import { isValidHttpsUrl } from '../utils/is-valid-https-url';
import { getNextId, saveUrl } from '../services/dynamodb';

export const handler = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
    try {
        if (!event.body) {
            return jsonResponse(400, { message: 'Request body is required' });
        }

        const body = parseJson<{ url?: unknown }>(event.body);
        if (!body) {
            return jsonResponse(400, { message: 'Invalid JSON body' });
        }

        const { url } = body;

        if (typeof url !== 'string' || !url.trim()) {
            return jsonResponse(400, { message: 'The "url" field is required' });
        }

        if (!isValidHttpsUrl(url)) {
            return jsonResponse(400, { message: 'Invalid URL. Must be a valid HTTPS URL' });
        }

        const nextId = await getNextId();
        const code = generateCode(nextId);
        await saveUrl(code, url);
        return jsonResponse(201, {
            shortUrl: `${process.env.SERVICE_URL}/${code}`,
        });
    } catch (error) {
        console.error(error);
        return jsonResponse(500, { message: 'Internal server error' });
    }
};
