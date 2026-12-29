import { TransactionEntity } from '@actual-app/core/src/types/models';
import TransactionFilterer from '../src/transaction/transaction-filterer';
import TagService from '../src/transaction/tag-service';
import GivenActualData from './test-doubles/given/given-actual-data';

describe('TransactionFilterer transfer patterns', () => {
  const CARD_PAYMENT_PAYEE = GivenActualData.createPayee('9', 'Card Autopay');
  const payees = [...GivenActualData.createSamplePayees(), CARD_PAYMENT_PAYEE];
  const accounts = GivenActualData.createSampleAccounts();

  const idsLeft = (transactions: TransactionEntity[], patterns?: RegExp[]) => (
    new TransactionFilterer(new TagService('#actual-ai-miss', '#actual-ai'), patterns)
      .filterUncategorized(transactions, accounts, payees)
      .map((transaction) => transaction.id)
  );

  const transactions = [
    GivenActualData.createTransaction('imported', -100, 'ONLINE TRANSFER TO SAVINGS'),
    GivenActualData.createTransaction('payee', -100, 'ACME 123', '', CARD_PAYMENT_PAYEE.id),
    GivenActualData.createTransaction('notes', -100, 'ACME 456', 'to my brokerage #transfer'),
    GivenActualData.createTransaction('purchase', -100, 'Carrefour 1234', '', GivenActualData.PAYEE_CARREFOUR),
  ];

  beforeEach(() => {
    jest.spyOn(console, 'log').mockReturnValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('skips a match in the imported payee, the payee name or the notes', () => {
    expect(idsLeft(transactions, [/online transfer/i, /autopay/i, /#transfer/i])).toEqual(['purchase']);
  });

  it('skips nothing without patterns', () => {
    expect(idsLeft(transactions)).toEqual(['imported', 'payee', 'notes', 'purchase']);
  });

  it('handles a transaction without a payee or notes', () => {
    const bare = { ...GivenActualData.createTransaction('bare', -100, 'ACME 789'), notes: undefined };
    expect(idsLeft([bare], [/autopay/i])).toEqual(['bare']);
  });
});
