import test from 'node:test';
import assert from 'node:assert/strict';
import { computeSigningReadiness } from './signingReadiness';
import { DocumentAnalysis, SeverityLevel } from '../types/document';

const CLEAR_ANALYSIS: DocumentAnalysis = {
  documentType: 'Service Agreement',
  summary:
    'A balanced 12-month service agreement detailing monthly invoicing, 30-day notice cancellation, standard privacy protections, and clear customer obligations.',
  importantClauses: [
    {
      id: 'imp-1',
      title: 'Service Scope',
      severity: SeverityLevel.Informational,
      explanation: 'Defines monthly deliverables and support response times.',
      excerpt: 'Provider shall deliver monthly maintenance within 24 business hours.',
      page: 1,
    },
  ],
  fees: [
    {
      id: 'fee-1',
      title: 'Fixed Monthly Fee',
      severity: SeverityLevel.Informational,
      explanation: 'Monthly subscription is $99 with no hidden setup fees.',
      excerpt: 'Customer shall pay $99 per month.',
      page: 1,
    },
  ],
  cancellation: [
    {
      id: 'can-1',
      title: '30-Day Written Cancellation',
      severity: SeverityLevel.Informational,
      explanation: 'Either party can cancel with 30 days written notice without penalty.',
      excerpt: 'Either party may cancel upon thirty (30) days written notice.',
      page: 2,
    },
  ],
  renewals: [
    {
      id: 'ren-1',
      title: 'Monthly Renewal Option',
      severity: SeverityLevel.Informational,
      explanation: 'Renews monthly after initial term unless canceled 30 days prior.',
      excerpt: 'Agreement continues month-to-month after year one unless canceled 30 days prior.',
      page: 2,
    },
  ],
  privacy: [
    {
      id: 'pri-1',
      title: 'No Third-Party Data Sale',
      severity: SeverityLevel.Informational,
      explanation: 'Customer records are never sold to third parties.',
      excerpt: 'Provider shall not sell or rent Customer data to third parties.',
      page: 3,
    },
  ],
  risks: [],
  obligations: [
    {
      id: 'obl-1',
      title: 'Timely Invoice Payment',
      severity: SeverityLevel.Informational,
      explanation: 'Invoices are due within 15 days of receipt.',
      excerpt: 'Customer agrees to remit payment within fifteen (15) days.',
      page: 1,
    },
  ],
  questionsToConsider: ['Confirm preferred billing contact email before signing.'],
};

const RISKY_ANALYSIS: DocumentAnalysis = {
  documentType: 'Residential Lease Agreement',
  summary:
    'A residential lease containing multiple high-attention penalties, automatic renewal lock-in, unilateral rule changes, and non-refundable move-out deductions.',
  importantClauses: [
    {
      id: 'r-imp-1',
      title: 'Unilateral Entry & Modification',
      severity: SeverityLevel.ReviewCarefully,
      explanation: 'Landlord may modify building rules with short notice.',
      excerpt: 'Landlord may modify community rules upon 7 days notice.',
      page: 2,
    },
  ],
  fees: [
    {
      id: 'r-fee-1',
      title: 'Late Payment Penalties',
      severity: SeverityLevel.HighAttention,
      explanation: 'Rent after the 5th incurs ₹500 plus ₹100 per day after 10 days.',
      excerpt: 'Rent is due on the 5th. ₹500 late fee plus ₹100/day after 10 days.',
      page: 1,
    },
    {
      id: 'r-fee-2',
      title: 'Non-Refundable Turnover Charge',
      severity: SeverityLevel.HighAttention,
      explanation: '₹5,000 is deducted automatically regardless of apartment condition.',
      excerpt: 'A non-refundable ₹5,000 turnover charge is deducted from the deposit.',
      page: 3,
    },
  ],
  cancellation: [
    {
      id: 'r-can-1',
      title: 'Two-Month Early Termination Fee',
      severity: SeverityLevel.HighAttention,
      explanation: 'Leaving early forfeits 2 months rent with 45 days notice.',
      excerpt: 'Early termination requires 45 days notice and 2 months rent penalty.',
      page: 4,
    },
  ],
  renewals: [
    {
      id: 'r-ren-1',
      title: 'Automatic Renewal Clause',
      severity: SeverityLevel.HighAttention,
      explanation: 'Lease renews automatically for 6 months unless notice is given 45 days early.',
      excerpt: 'The lease will automatically renew for 6 months unless 45 days notice is provided.',
      page: 1,
    },
  ],
  privacy: [],
  risks: [
    {
      id: 'r-risk-1',
      title: 'Broad Liability Waiver',
      severity: SeverityLevel.HighAttention,
      explanation: 'Landlord waives liability for property damage from building leaks.',
      excerpt: 'Landlord is not liable for water damage to tenant belongings.',
      page: 5,
    },
  ],
  obligations: [
    {
      id: 'r-obl-1',
      title: 'Mandatory Repair Reporting',
      severity: SeverityLevel.ReviewCarefully,
      explanation: 'Tenant must report leaks within 24 hours or pay repair costs.',
      excerpt: 'Tenant shall report plumbing leaks within 24 hours.',
      page: 3,
    },
  ],
  questionsToConsider: [
    'Can the non-refundable turnover deduction be removed?',
    'Have you set a reminder 50 days before lease expiration?',
    'Is tenant renter insurance required for water damage?',
  ],
};

test('computeSigningReadiness returns null when analysis is missing or failed', () => {
  assert.equal(computeSigningReadiness(undefined, 'en'), null);
  assert.equal(computeSigningReadiness(undefined, 'hi'), null);
});

test('computeSigningReadiness produces higher score for clear balanced document than high-risk document', () => {
  const clearScore = computeSigningReadiness(CLEAR_ANALYSIS, 'en');
  const riskyScore = computeSigningReadiness(RISKY_ANALYSIS, 'en');

  assert.ok(clearScore);
  assert.ok(riskyScore);
  assert.equal(clearScore.isPreliminary, false);
  assert.equal(riskyScore.isPreliminary, false);
  assert.ok(clearScore.score >= 78, `Expected clear score >= 78, got ${clearScore.score}`);
  assert.ok(riskyScore.score < 60, `Expected risky score < 60, got ${riskyScore.score}`);
  assert.ok(clearScore.score > riskyScore.score);
  assert.equal(clearScore.factors.length, 5);
  assert.equal(
    clearScore.factors.reduce((sum, f) => sum + f.score, 0),
    clearScore.score
  );
  assert.equal(
    riskyScore.factors.reduce((sum, f) => sum + f.score, 0),
    riskyScore.score
  );
});

test('computeSigningReadiness keeps numeric scores consistent across English and Hindi and localizes all labels', () => {
  const enResult = computeSigningReadiness(RISKY_ANALYSIS, 'en');
  const hiResult = computeSigningReadiness(RISKY_ANALYSIS, 'hi');

  assert.ok(enResult);
  assert.ok(hiResult);
  assert.equal(enResult.score, hiResult.score);
  assert.deepEqual(
    enResult.factors.map((f) => f.score),
    hiResult.factors.map((f) => f.score)
  );

  // Hindi labels and explanations must use Devanagari script
  assert.match(hiResult.sectionTitle, /[\u0900-\u097F]/);
  assert.match(hiResult.overallExplanation, /[\u0900-\u097F]/);
  assert.match(hiResult.disclaimer, /[\u0900-\u097F]/);
  for (const factor of hiResult.factors) {
    assert.match(factor.label, /[\u0900-\u097F]/);
    assert.match(factor.explanation, /[\u0900-\u097F]/);
  }
  assert.ok(hiResult.suggestedActions.length > 0);
  assert.ok(hiResult.actionItems.length > 0);
  assert.match(hiResult.actionItems[0].actionLabel, /[\u0900-\u097F]/);
  assert.match(hiResult.howCalculatedLabel, /[\u0900-\u097F]/);
  assert.ok(hiResult.issuesToReview.length > 0);
  assert.equal(hiResult.issuesToReview[0].title, 'Late Payment Penalties');
  assert.ok(hiResult.issuesToReview[0].explanation.length > 0);
});

test('computeSigningReadiness flags sparse documents as preliminary and avoids legal guarantee claims', () => {
  const sparseAnalysis: DocumentAnalysis = {
    documentType: 'Short Memo',
    summary: 'Brief note mentioning monthly service access.',
    importantClauses: [
      {
        id: 's-1',
        title: 'Access Note',
        severity: SeverityLevel.Informational,
        explanation: 'Mentions basic service access.',
        excerpt: '',
        page: null,
      },
    ],
    fees: [],
    cancellation: [],
    renewals: [],
    privacy: [],
    risks: [],
    obligations: [],
    questionsToConsider: [],
  };

  const enSparse = computeSigningReadiness(sparseAnalysis, 'en');
  const hiSparse = computeSigningReadiness(sparseAnalysis, 'hi');

  assert.ok(enSparse);
  assert.ok(hiSparse);
  assert.equal(enSparse.isPreliminary, true);
  assert.equal(enSparse.band, 'preliminary');
  assert.ok(enSparse.preliminaryNotice);
  assert.match(hiSparse.preliminaryNotice || '', /प्रारंभिक/);
  assert.match(enSparse.disclaimer, /not a legal guarantee/i);
  assert.match(enSparse.howCalculatedNote, /not a legal guarantee/i);
  assert.equal(enSparse.howCalculatedBullets.length, 5);
});
