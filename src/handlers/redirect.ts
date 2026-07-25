import { APIGatewayProxyEvent, APIGatewayProxyResult } from "aws-lambda";
import { getUrl } from "../services/dynamodb";


export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {

    try {
        const code = event.pathParameters?.code;

        if (!code) {
            return {
                statusCode: 400,
                body: JSON.stringify({ message: "Code is missing" })
            }
        }

        const url = await getUrl(code);

        if (!url) {
            return {
                statusCode: 404,
                body: JSON.stringify({ message: "Url not found" })
            }
        }

        return {
            statusCode: 302,
            headers: { "Location": url },
            body: ''
        }
    } catch (error) {
        console.error(error)
        return {
            statusCode: 500,
            body: JSON.stringify({ message: "Something went wrong." })
        }
    }
}