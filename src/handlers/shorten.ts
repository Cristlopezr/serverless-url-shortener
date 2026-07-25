import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { generateCode } from "../utils/base62";
import { getNextId, saveUrl } from "../services/dynamodb";

export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {

    try {
        if (!event.body) {
            return { statusCode: 400, body: JSON.stringify({ message: "Missing body" }) }
        }
        const { url } = JSON.parse(event.body);

        if (!url) {
            return { statusCode: 400, body: JSON.stringify({ message: 'Url is missing' }) }
        }

        const nextId = await getNextId();
        const code = generateCode(nextId);
        await saveUrl(code, url);
        return {
            statusCode: 200,
            body: JSON.stringify({
                shortUrl: `${process.env.SERVICE_URL}/${code}`
            })
        }
    } catch (error) {
        console.error(error)
        return {
            statusCode: 500,
            body: JSON.stringify({ message: "Something went wrong." })
        }
    }
}