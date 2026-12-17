import { DynamoDBClient, GetItemCommand, PutItemCommand, UpdateItemCommand } from '@aws-sdk/client-dynamodb';

const client = new DynamoDBClient({ region: process.env.AWS_REGION });

const urlsTableName = process.env.URLS_TABLE_NAME;
const countersTableName = process.env.COUNTERS_TABLE_NAME;

//Update one item
export const getNextId = async (): Promise<number> => {
    const command = new UpdateItemCommand({
        TableName: countersTableName,
        Key: {
            pk: { S: 'urls' },
        },
        UpdateExpression: 'ADD currentId :inc',
        ExpressionAttributeValues: {
            ':inc': { N: '1' },
        },
        ReturnValues: 'UPDATED_NEW',
    });

    const result = await client.send(command);

    return Number(result.Attributes!.currentId.N);
};

//Put item, replace or create
export const saveUrl = async (code: string, originalUrl: string): Promise<void> => {
    const command = new PutItemCommand({
        TableName: urlsTableName,
        Item: {
            code: { S: code },
            originalUrl: { S: originalUrl },
        },
    });

    await client.send(command);
};

export const getUrl = async (code: string): Promise<string | null> => {
    const command = new GetItemCommand({
        TableName: urlsTableName,
        Key: {
            code: { S: code },
        },
    });

    const result = await client.send(command);

    if (!result.Item) {
        return null;
    }

    return result.Item.originalUrl.S!;
};
