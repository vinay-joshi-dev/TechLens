import type { TechnologyFingerprint } from '../types';

export const PAYMENT_FINGERPRINTS: TechnologyFingerprint[] = [
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'payment',
    website: 'https://stripe.com',
    description: 'Developer-first payment processing, subscriptions, and checkout infrastructure.',
    developerInsight:
      'Integrates PCI-compliant card tokenization (Elements), Checkout, and webhook-driven billing.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'js\\.stripe\\.com/v(\\d+)/',
        weight: 90,
        description: 'Detected Stripe.js SDK script (js.stripe.com).',
        versionGroup: 1,
      },
    ],
    globalPatterns: [
      {
        path: 'Stripe',
        weight: 85,
        description: 'Detected window.Stripe SDK constructor.',
      },
    ],
    domPatterns: [
      {
        selector: 'iframe[src*="js.stripe.com"]',
        weight: 85,
        description: 'Detected Stripe Elements secure iframe.',
      },
    ],
  },
  {
    id: 'paypal',
    name: 'PayPal',
    category: 'payment',
    website: 'https://www.paypal.com',
    description: 'Global online payment platform supporting digital wallets and card checkout.',
    developerInsight:
      'Embedded via PayPal JavaScript SDK buttons and smart checkout flows.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'paypal\\.com/sdk/js|paypalobjects\\.com/',
        weight: 90,
        description: 'Detected PayPal Checkout SDK script.',
      },
    ],
    globalPatterns: [
      {
        path: 'paypal',
        weight: 80,
        description: 'Detected window.paypal SDK namespace.',
      },
    ],
    domPatterns: [
      {
        selector: 'iframe[src*="paypal.com"]',
        weight: 80,
        description: 'Detected PayPal checkout iframe.',
      },
    ],
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    category: 'payment',
    website: 'https://razorpay.com',
    description: 'Payment gateway for UPI, cards, netbanking, and recurring subscriptions.',
    developerInsight:
      'Widely used for Indian and cross-border checkout flows via checkout.razorpay.com.',
    minConfidenceScore: 55,
    scriptPatterns: [
      {
        pattern: 'checkout\\.razorpay\\.com/v(\\d+)/checkout\\.js',
        weight: 90,
        description: 'Detected Razorpay Checkout SDK script.',
        versionGroup: 1,
      },
    ],
    globalPatterns: [
      {
        path: 'Razorpay',
        weight: 85,
        description: 'Detected window.Razorpay SDK constructor.',
      },
    ],
    domPatterns: [
      {
        selector: 'iframe[src*="checkout.razorpay.com"]',
        weight: 85,
        description: 'Detected Razorpay checkout iframe.',
      },
    ],
  },
];
