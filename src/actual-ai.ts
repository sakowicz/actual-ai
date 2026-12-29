import {
  ActualAiServiceI, ActualApiServiceI, TransactionServiceI,
} from './types';
import { formatError } from './utils/error-utils';
import { isFeatureEnabled } from './config';
import FatalProviderError from './exceptions/fatal-provider-error';

class ActualAiService implements ActualAiServiceI {
  private readonly transactionService: TransactionServiceI;

  private readonly actualApiService: ActualApiServiceI;

  constructor(
    transactionService: TransactionServiceI,
    actualApiService: ActualApiServiceI,
  ) {
    this.transactionService = transactionService;
    this.actualApiService = actualApiService;
  }

  public async classify() {
    console.log('Starting classification process');
    let isBudgetOpen = false;
    try {
      await this.actualApiService.initializeApi();
      isBudgetOpen = true;

      try {
        if (isFeatureEnabled('syncAccountsBeforeClassify')) {
          await this.syncAccounts();
        }
      } catch (error) {
        console.error(
          'Bank sync failed, continuing with existing transactions:',
          formatError(error),
        );
      }

      try {
        await this.transactionService.processTransactions();
      } catch (error) {
        if (error instanceof FatalProviderError) {
          console.error(`Classification stopped: ${error.message}`);
          console.error('The remaining transactions were left untouched. The next scheduled run will try again.');
        } else if (this.isRateLimitError(error)) {
          console.error('Rate limit reached during transaction processing. Consider:');
          console.error('1. Adjusting rate limits in provider-limits.ts');
          console.error('2. Switching to a provider with higher limits');
          console.error('3. Breaking your processing into smaller batches');
        } else {
          console.error(
            'An error occurred during transaction processing:',
            formatError(error),
          );
        }
      }
    } catch (error) {
      console.error(
        'An error occurred:',
        formatError(error),
      );
    } finally {
      try {
        if (isBudgetOpen) {
          await this.actualApiService.shutdownApi();
        }
      } catch (shutdownError) {
        console.error('Error during API shutdown:', formatError(shutdownError));
      }
    }
  }

  async syncAccounts(): Promise<void> {
    console.log('Syncing bank accounts');
    try {
      await this.actualApiService.runBankSync();
      console.log('Bank accounts synced');
    } catch (error) {
      console.error(
        'Error syncing bank accounts:',
        formatError(error),
      );
    }
  }

  private isRateLimitError(error: unknown): boolean {
    if (!error) return false;

    const errorStr = formatError(error);
    return errorStr.includes('Rate limit')
           || errorStr.includes('rate limited')
           || errorStr.includes('rate_limit_exceeded')
           || (error instanceof Error
            && 'statusCode' in error
            && (error as unknown as { statusCode: number }).statusCode === 429);
  }
}

export default ActualAiService;
