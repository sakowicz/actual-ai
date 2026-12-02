import { LanguageModel } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOllama } from 'ollama-ai-provider';
import { createGroq } from '@ai-sdk/groq';
import { LlmModelFactoryI } from './types';

class LlmModelFactory implements LlmModelFactoryI {
  private readonly llmProvider: string;

  private readonly openaiApiKey: string;

  private readonly openaiModel: string;

  private readonly openaiBaseURL: string;

  private readonly openrouterApiKey: string;

  private readonly openrouterModel: string;

  private readonly openrouterBaseURL: string;

  private readonly openrouterReferrer: string;

  private readonly openrouterTitle: string;

  private readonly requestyApiKey: string;

  private readonly requestyModel: string;

  private readonly requestyBaseURL: string;

  private readonly requestyReferrer: string;

  private readonly requestyTitle: string;

  private readonly uberllmApiKey: string;

  private readonly uberllmModel: string;

  private readonly uberllmBaseURL: string;

  private readonly uberllmReferrer: string;

  private readonly uberllmTitle: string;

  private readonly trustedrouterApiKey: string;

  private readonly trustedrouterModel: string;

  private readonly trustedrouterBaseURL: string;

  private readonly trustedrouterReferrer: string;

  private readonly trustedrouterTitle: string;

  private readonly anthropicBaseURL: string;

  private readonly anthropicApiKey: string;

  private readonly anthropicModel: string;

  private readonly googleModel: string;

  private readonly googleBaseURL: string;

  private readonly googleApiKey: string;

  private readonly ollamaModel: string;

  private readonly ollamaBaseURL: string;

  private readonly groqApiKey: string;

  private readonly groqModel: string;

  private readonly groqBaseURL: string;

  constructor(
    llmProvider: string,
    openaiApiKey: string,
    openaiModel: string,
    openaiBaseURL: string,
    openrouterApiKey: string,
    openrouterModel: string,
    openrouterBaseURL: string,
    openrouterReferrer: string,
    openrouterTitle: string,
    requestyApiKey: string,
    requestyModel: string,
    requestyBaseURL: string,
    requestyReferrer: string,
    requestyTitle: string,
    uberllmApiKey: string,
    uberllmModel: string,
    uberllmBaseURL: string,
    uberllmReferrer: string,
    uberllmTitle: string,
    trustedrouterApiKey: string,
    trustedrouterModel: string,
    trustedrouterBaseURL: string,
    trustedrouterReferrer: string,
    trustedrouterTitle: string,
    anthropicBaseURL: string,
    anthropicApiKey: string,
    anthropicModel: string,
    googleModel: string,
    googleBaseURL: string,
    googleApiKey: string,
    ollamaModel: string,
    ollamaBaseURL: string,
    groqApiKey: string,
    groqModel: string,
    groqBaseURL: string,
  ) {
    this.llmProvider = llmProvider;
    this.openaiApiKey = openaiApiKey;
    this.openaiModel = openaiModel;
    this.openaiBaseURL = openaiBaseURL;
    this.openrouterApiKey = openrouterApiKey;
    this.openrouterModel = openrouterModel;
    this.openrouterBaseURL = openrouterBaseURL;
    this.openrouterReferrer = openrouterReferrer;
    this.openrouterTitle = openrouterTitle;
    this.requestyApiKey = requestyApiKey;
    this.requestyModel = requestyModel;
    this.requestyBaseURL = requestyBaseURL;
    this.requestyReferrer = requestyReferrer;
    this.requestyTitle = requestyTitle;
    this.uberllmApiKey = uberllmApiKey;
    this.uberllmModel = uberllmModel;
    this.uberllmBaseURL = uberllmBaseURL;
    this.uberllmReferrer = uberllmReferrer;
    this.uberllmTitle = uberllmTitle;
    this.trustedrouterApiKey = trustedrouterApiKey;
    this.trustedrouterModel = trustedrouterModel;
    this.trustedrouterBaseURL = trustedrouterBaseURL;
    this.trustedrouterReferrer = trustedrouterReferrer;
    this.trustedrouterTitle = trustedrouterTitle;
    this.anthropicBaseURL = anthropicBaseURL;
    this.anthropicApiKey = anthropicApiKey;
    this.anthropicModel = anthropicModel;
    this.googleModel = googleModel;
    this.googleBaseURL = googleBaseURL;
    this.googleApiKey = googleApiKey;
    this.ollamaModel = ollamaModel;
    this.ollamaBaseURL = ollamaBaseURL;
    this.groqApiKey = groqApiKey;
    this.groqModel = groqModel;
    this.groqBaseURL = groqBaseURL;
  }

  public create(): LanguageModel {
    console.debug(`Creating model for provider: ${this.llmProvider}`);
    switch (this.llmProvider) {
      case 'openai': {
        const openai = createOpenAI({
          baseURL: this.openaiBaseURL,
          apiKey: this.openaiApiKey,
        });
        return openai(this.openaiModel);
      }
      case 'openrouter': {
        const headers: Record<string, string> = {};
        if (this.openrouterReferrer) headers['HTTP-Referer'] = this.openrouterReferrer;
        if (this.openrouterTitle) headers['X-Title'] = this.openrouterTitle;

        const openrouter = createOpenAI({
          name: 'openrouter',
          baseURL: this.openrouterBaseURL,
          apiKey: this.openrouterApiKey,
          headers,
        });
        return openrouter(this.openrouterModel);
      }
      case 'requesty': {
        const headers: Record<string, string> = {};
        if (this.requestyReferrer) headers['HTTP-Referer'] = this.requestyReferrer;
        if (this.requestyTitle) headers['X-Title'] = this.requestyTitle;

        const requesty = createOpenAI({
          name: 'requesty',
          baseURL: this.requestyBaseURL,
          apiKey: this.requestyApiKey,
          headers,
        });
        return requesty(this.requestyModel);
      }
      case 'uberllm': {
        const headers: Record<string, string> = {};
        if (this.uberllmReferrer) headers['HTTP-Referer'] = this.uberllmReferrer;
        if (this.uberllmTitle) headers['X-Title'] = this.uberllmTitle;

        const uberllm = createOpenAI({
          name: 'uberllm',
          baseURL: this.uberllmBaseURL,
          apiKey: this.uberllmApiKey,
          headers,
        });
        return uberllm(this.uberllmModel);
      }
      case 'trustedrouter': {
        const headers: Record<string, string> = {};
        if (this.trustedrouterReferrer) headers['HTTP-Referer'] = this.trustedrouterReferrer;
        if (this.trustedrouterTitle) headers['X-Title'] = this.trustedrouterTitle;

        const trustedrouter = createOpenAI({
          name: 'trustedrouter',
          baseURL: this.trustedrouterBaseURL,
          apiKey: this.trustedrouterApiKey,
          headers,
        });
        return trustedrouter(this.trustedrouterModel);
      }
      case 'anthropic': {
        const anthropic = createAnthropic({
          apiKey: this.anthropicApiKey,
          baseURL: this.anthropicBaseURL,
        });
        return anthropic(this.anthropicModel);
      }
      case 'google-generative-ai': {
        const google = createGoogleGenerativeAI({
          baseURL: this.googleBaseURL,
          apiKey: this.googleApiKey,
        });
        return google(this.googleModel);
      }
      case 'ollama': {
        const ollama = createOllama({
          baseURL: this.ollamaBaseURL,
        });
        return ollama(this.ollamaModel);
      }
      case 'groq': {
        const groq = createGroq({
          baseURL: this.groqBaseURL,
          apiKey: this.groqApiKey,
        });
        return groq(this.groqModel) as unknown as LanguageModel;
      }
      default:
        throw new Error(`Unknown provider: ${this.llmProvider}`);
    }
  }

  public getProvider(): string {
    return this.llmProvider;
  }

  public getModelProvider(): string {
    return this.llmProvider;
  }
}

export default LlmModelFactory;
