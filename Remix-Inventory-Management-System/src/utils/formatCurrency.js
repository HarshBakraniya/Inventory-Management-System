export const SUPPORTED_CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)', locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar (USD)', locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro (EUR)', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound (GBP)', locale: 'en-GB' },
  AED: { code: 'AED', symbol: 'AED ', name: 'UAE Dirham (AED)', locale: 'en-AE' },
  CAD: { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar (CAD)', locale: 'en-CA' },
  AUD: { code: 'AUD', symbol: 'AU$', name: 'Australian Dollar (AUD)', locale: 'en-AU' },
  SGD: { code: 'SGD', symbol: 'SG$', name: 'Singapore Dollar (SGD)', locale: 'en-SG' },
  JPY: { code: 'JPY', symbol: '¥', name: 'Japanese Yen (JPY)', locale: 'ja-JP' },
};

export const SUPPORTED_COUNTRIES = [
  { name: 'India', defaultTaxRegime: 'GST_INDIA', defaultCurrency: 'INR', defaultState: 'Gujarat' },
  { name: 'United States', defaultTaxRegime: 'SALES_TAX', defaultCurrency: 'USD', defaultState: 'California' },
  { name: 'United Kingdom', defaultTaxRegime: 'VAT', defaultCurrency: 'GBP', defaultState: 'England' },
  { name: 'Germany', defaultTaxRegime: 'VAT', defaultCurrency: 'EUR', defaultState: 'Bavaria' },
  { name: 'United Arab Emirates', defaultTaxRegime: 'VAT', defaultCurrency: 'AED', defaultState: 'Dubai' },
  { name: 'Canada', defaultTaxRegime: 'SALES_TAX', defaultCurrency: 'CAD', defaultState: 'Ontario' },
  { name: 'Australia', defaultTaxRegime: 'VAT', defaultCurrency: 'AUD', defaultState: 'New South Wales' },
  { name: 'Singapore', defaultTaxRegime: 'VAT', defaultCurrency: 'SGD', defaultState: 'Singapore' },
  { name: 'Other / Global', defaultTaxRegime: 'NONE', defaultCurrency: 'USD', defaultState: 'Global' },
];

export function formatCurrency(
  amount,
  currencyCode = 'INR',
  currencySymbol = '₹'
) {
  const numericVal = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
  const config = SUPPORTED_CURRENCIES[currencyCode];
  const locale = config?.locale || (currencyCode === 'INR' ? 'en-IN' : 'en-US');
  const symbol = currencySymbol || config?.symbol || '$';

  try {
    const formattedNumber = numericVal.toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${symbol}${formattedNumber}`;
  } catch {
    return `${symbol}${numericVal.toFixed(2)}`;
  }
}
