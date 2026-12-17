#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib/core';
import { UrlShortenerStack } from './stacks/url-shortener-stack';

const app = new cdk.App();

const env = {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
};

new UrlShortenerStack(app, 'UrlShortenerStack-dev', {
    stage: 'dev',
    env,
});

new UrlShortenerStack(app, 'UrlShortenerStack-prod', {
    stage: 'prod',
    env,
});
