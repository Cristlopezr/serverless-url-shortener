import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as apigwv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigwv2integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as cdk from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import path from 'node:path';

interface UrlShortenerStackProps extends cdk.StackProps {
    stage: 'dev' | 'prod';
    readCapacity?: number;
    writeCapacity?: number;
}

export class UrlShortenerStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props: UrlShortenerStackProps) {
        super(scope, id, props);

        const { stage } = props;
        const readCapacity = props.readCapacity ?? 5;
        const writeCapacity = props.writeCapacity ?? 5;
        const removalPolicy = stage === 'prod' ? cdk.RemovalPolicy.RETAIN : cdk.RemovalPolicy.DESTROY;

        //Dynamo tables
        const countersTable = new dynamodb.Table(this, 'CountersTable', {
            partitionKey: { name: 'pk', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PROVISIONED,
            readCapacity,
            writeCapacity,
            removalPolicy,
        });

        const urlsTable = new dynamodb.Table(this, 'UrlsTable', {
            partitionKey: { name: 'code', type: dynamodb.AttributeType.STRING },
            billingMode: dynamodb.BillingMode.PROVISIONED,
            readCapacity,
            writeCapacity,
            removalPolicy,
        });

        //Api gateway HTTP
        const api = new apigwv2.HttpApi(this, 'UrlShortenerApi', {
            apiName: `url-shortener-api-${stage}`,
        });

        //Lambdas
        const shortenFn = new nodejs.NodejsFunction(this, 'ShortenFunction', {
            entry: path.join(__dirname, '..', '..', 'lambdas', 'shorten.ts'),
            handler: 'handler',
            runtime: lambda.Runtime.NODEJS_24_X,
            environment: {
                URLS_TABLE_NAME: urlsTable.tableName,
                COUNTERS_TABLE_NAME: countersTable.tableName,
                SERVICE_URL: api.apiEndpoint,
            },
        });

        const redirectFn = new nodejs.NodejsFunction(this, 'RedirectFunction', {
            entry: path.join(__dirname, '..', '..', 'lambdas', 'redirect.ts'),
            handler: 'handler',
            runtime: lambda.Runtime.NODEJS_24_X,
            environment: {
                URLS_TABLE_NAME: urlsTable.tableName,
            },
        });

        //IAM permissions
        countersTable.grants.readWriteData(shortenFn);
        urlsTable.grants.writeData(shortenFn);
        urlsTable.grants.readData(redirectFn);

        //HTTP Routes ($default stage)
        api.addRoutes({
            path: '/',
            methods: [apigwv2.HttpMethod.POST],
            integration: new apigwv2integrations.HttpLambdaIntegration('ShortenIntegration', shortenFn),
        });

        api.addRoutes({
            path: '/{code}',
            methods: [apigwv2.HttpMethod.GET],
            integration: new apigwv2integrations.HttpLambdaIntegration('RedirectIntegration', redirectFn),
        });

        new cdk.CfnOutput(this, 'ApiUrl', {
            value: api.apiEndpoint,
            description: `Public URL for the URL Shortener API (${stage})`,
        });
    }
}
