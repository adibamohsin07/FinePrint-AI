import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardStats,
  countAnalysisConcerns,
  countTotalFindings,
  filterDocuments,
  formatFileSize,
  MAX_FILE_SIZE_BYTES,
  UNREADABLE_TEXT_ERROR,
  UNSUPPORTED_FILE_TYPE_ERROR,
  validateDocumentFile,
} from './documentLogic';
import {
  applyTranslatedFieldsToAnalysis,
  MALFORMED_ANALYSIS_ERROR,
  needsHindiTranslationRepair,
  parseGeminiAnalysisJson,
} from './geminiParser';
import {
  AnalysisStatus,
  DocumentCategory,
  DocumentRecord,
  SeverityLevel,
} from '../types/document';

test('validateDocumentFile accepts valid PDF and TXT files', () => {
  const pdfResult = validateDocumentFile({
    name: 'apartment-lease.pdf',
    size: 204800,
    type: 'application/pdf',
  });
  assert.equal(pdfResult.valid, true);
  assert.equal(pdfResult.fileType, 'PDF');

  const txtResult = validateDocumentFile({
    name: 'service-terms.txt',
    size: 1240,
    type: 'text/plain',
  });
  assert.equal(txtResult.valid, true);
  assert.equal(txtResult.fileType, 'TXT');
});

test('validateDocumentFile rejects unsupported types, empty files, and oversized files with exact messages', () => {
  const wrongExt = validateDocumentFile({
    name: 'contract.docx',
    size: 10240,
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  assert.equal(wrongExt.valid, false);
  assert.equal(wrongExt.error, UNSUPPORTED_FILE_TYPE_ERROR);

  const emptyFile = validateDocumentFile({
    name: 'empty.txt',
    size: 0,
    type: 'text/plain',
  });
  assert.equal(emptyFile.valid, false);
  assert.equal(emptyFile.error, UNREADABLE_TEXT_ERROR);

  const tooBig = validateDocumentFile({
    name: 'huge.pdf',
    size: MAX_FILE_SIZE_BYTES + 1,
    type: 'application/pdf',
  });
  assert.equal(tooBig.valid, false);
  assert.match(tooBig.error || '', /exceeds the 10 MB/);
});

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(0), '0 B');
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});

test('parseGeminiAnalysisJson parses valid JSON and normalizes severities and empty arrays', () => {
  const validJson = JSON.stringify({
    documentType: 'Residential Lease Agreement',
    summary: 'A 12-month apartment lease with a late fee and 60-day renewal notice.',
    importantClauses: [
      {
        title: 'Security Deposit Return',
        severity: 'Informational',
        explanation: 'Landlord returns deposit within 30 days.',
        excerpt: 'Deposit shall be returned within 30 days of move-out.',
        page: 2,
      },
    ],
    fees: [
      {
        title: 'Late Payment Penalty',
        severity: 'High Attention',
        explanation: '$75 charged after day 3.',
        excerpt: 'Rent paid after day 3 incurs a $75 late fee.',
        page: 1,
      },
    ],
    cancellation: [],
    renewals: [],
    privacy: [],
    risks: [],
    obligations: [
      {
        title: 'Maintain Renter Insurance',
        severity: 'Review Carefully',
        explanation: 'Tenant must carry liability coverage.',
        excerpt: 'Tenant shall maintain $100,000 renter liability insurance.',
        page: null,
      },
    ],
    questionsToConsider: ['Can the late fee grace period be extended?'],
  });

  const parsed = parseGeminiAnalysisJson(validJson);
  assert.equal(parsed.documentType, 'Residential Lease Agreement');
  assert.equal(parsed.fees.length, 1);
  assert.equal(parsed.fees[0].severity, SeverityLevel.HighAttention);
  assert.equal(parsed.fees[0].page, 1);
  assert.equal(parsed.obligations[0].page, null);
  assert.equal(parsed.cancellation.length, 0);
  assert.equal(parsed.questionsToConsider.length, 1);
});

test('parseGeminiAnalysisJson handles fenced JSON and throws friendly error on malformed JSON', () => {
  const fenced = '```json\n{"documentType":"NDA","summary":"Confidentiality terms.","importantClauses":[],"fees":[],"cancellation":[],"renewals":[],"privacy":[],"risks":[],"obligations":[],"questionsToConsider":[]}\n```';
  const parsed = parseGeminiAnalysisJson(fenced);
  assert.equal(parsed.documentType, 'NDA');

  assert.throws(() => parseGeminiAnalysisJson('{bad json'), {
    message: MALFORMED_ANALYSIS_ERROR,
  });
  assert.throws(() => parseGeminiAnalysisJson('{"documentType":"NDA"}'), {
    message: MALFORMED_ANALYSIS_ERROR,
  });
});

test('computeDashboardStats returns zero initially and counts only analyzed user records accurately', () => {
  assert.deepEqual(computeDashboardStats([]), {
    documentsAnalyzed: 0,
    concernsIdentified: 0,
    documentsReviewed: 0,
  });

  const docs: DocumentRecord[] = [
    {
      id: '1',
      name: 'terms.pdf',
      category: DocumentCategory.TermsAndConditions,
      detectedDocumentType: 'Terms of Service',
      fileType: 'PDF',
      fileSizeBytes: 45000,
      uploadedAt: '2026-11-21T11:00:00.000Z',
      analyzedAt: '2026-11-21T11:01:00.000Z',
      status: AnalysisStatus.Analyzed,
      isSample: false,
      reviewed: true,
      analysis: {
        documentType: 'Terms of Service',
        summary: 'Summary',
        importantClauses: [],
        fees: [
          {
            id: 'c1',
            title: 'Admin Fee',
            severity: SeverityLevel.HighAttention,
            explanation: 'Explanation',
            excerpt: 'Clause',
            page: 1,
          },
        ],
        cancellation: [
          {
            id: 'c2',
            title: 'Notice Period',
            severity: SeverityLevel.Informational,
            explanation: 'Explanation 2',
            excerpt: 'Clause 2',
            page: 2,
          },
        ],
        renewals: [],
        privacy: [],
        risks: [],
        obligations: [],
        questionsToConsider: [],
      },
      chatMessages: [],
    },
  ];

  assert.equal(countTotalFindings(docs[0].analysis), 2);
  assert.equal(countAnalysisConcerns(docs[0].analysis), 1);
  assert.deepEqual(computeDashboardStats(docs), {
    documentsAnalyzed: 1,
    concernsIdentified: 1,
    documentsReviewed: 1,
  });
});

test('filterDocuments filters by search query, detected document type, and category', () => {
  const docs: DocumentRecord[] = [
    {
      id: '1',
      name: 'Apartment Lease 2026.pdf',
      category: DocumentCategory.RentalAgreement,
      detectedDocumentType: 'Residential Lease',
      fileType: 'PDF',
      fileSizeBytes: 12000,
      uploadedAt: '2026-11-21T10:00:00.000Z',
      status: AnalysisStatus.Analyzed,
      isSample: false,
      reviewed: true,
      chatMessages: [],
    },
    {
      id: '2',
      name: 'Cloud Storage Privacy.txt',
      category: DocumentCategory.PrivacyPolicy,
      detectedDocumentType: 'Consumer Privacy Notice',
      fileType: 'TXT',
      fileSizeBytes: 4200,
      uploadedAt: '2026-11-21T10:05:00.000Z',
      status: AnalysisStatus.Analyzed,
      isSample: false,
      reviewed: true,
      chatMessages: [],
    },
  ];

  assert.equal(filterDocuments(docs, 'residential', 'all').length, 1);
  assert.equal(filterDocuments(docs, '', DocumentCategory.PrivacyPolicy).length, 1);
  assert.equal(filterDocuments(docs, 'apartment', DocumentCategory.PrivacyPolicy).length, 0);
});

test('validateDocumentFile returns localized Hindi validation errors when language is hi', () => {
  const wrongExtHi = validateDocumentFile(
    {
      name: 'contract.docx',
      size: 10240,
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    },
    'hi'
  );
  assert.equal(wrongExtHi.valid, false);
  assert.match(wrongExtHi.error || '', /PDF या TXT/);

  const emptyHi = validateDocumentFile(
    {
      name: 'empty.txt',
      size: 0,
      type: 'text/plain',
    },
    'hi'
  );
  assert.equal(emptyHi.valid, false);
  assert.match(emptyHi.error || '', /टेक्स्ट नहीं निकाल सके/);
});

test('parseGeminiAnalysisJson supports explicit originalTitle, translatedTitle, translatedExplanation, and originalExcerpt fields', () => {
  const payload = JSON.stringify({
    documentType: 'आवासीय किराया समझौता',
    summary: 'यह 12 महीने का किराया समझौता है।',
    importantClauses: [],
    fees: [
      {
        originalTitle: 'Late Payment Penalties',
        translatedTitle: 'देर से भुगतान करने पर जुर्माना',
        severity: 'High Attention',
        translatedExplanation: 'किराया हर महीने की 5 तारीख तक देना होगा। इसके बाद ₹500 का जुर्माना लगेगा।',
        originalExcerpt: 'Rent is due on the 5th of each month. A ₹500 late fee applies thereafter.',
        page: 1,
      },
    ],
    cancellation: [],
    renewals: [
      {
        originalTitle: 'Automatic Renewal Clause',
        translatedTitle: 'स्वतः नवीनीकरण की शर्त',
        severity: 'Review Carefully',
        translatedExplanation: 'यह समझौता अपने आप अगले 6 महीनों के लिए नवीनीकृत हो जाएगा।',
        originalExcerpt: 'The lease will automatically renew for a 6-month period unless 45 days written notice is given.',
        page: 2,
      },
    ],
    privacy: [],
    risks: [],
    obligations: [],
    questionsToConsider: ['क्या स्वतः नवीनीकरण से पहले 45 दिन का रिमाइंडर लगाया गया है?'],
  });

  const parsed = parseGeminiAnalysisJson(payload);
  assert.equal(parsed.fees[0].originalTitle, 'Late Payment Penalties');
  assert.equal(parsed.fees[0].translatedTitle, 'देर से भुगतान करने पर जुर्माना');
  assert.equal(parsed.fees[0].title, 'देर से भुगतान करने पर जुर्माना');
  assert.equal(
    parsed.fees[0].originalExcerpt,
    'Rent is due on the 5th of each month. A ₹500 late fee applies thereafter.'
  );
  assert.equal(parsed.fees[0].excerpt, parsed.fees[0].originalExcerpt);
  assert.equal(needsHindiTranslationRepair(parsed), false);
});

test('needsHindiTranslationRepair flags untranslated English titles or explanations and applyTranslatedFieldsToAnalysis preserves originalExcerpt verbatim', () => {
  const mixedAnalysis = parseGeminiAnalysisJson(
    JSON.stringify({
      documentType: 'आवासीय किराया समझौता',
      summary: 'यह किराया समझौता है।',
      importantClauses: [],
      fees: [
        {
          originalTitle: 'Late Payment Penalties',
          translatedTitle: 'Late Payment Penalties',
          severity: 'High Attention',
          translatedExplanation: 'Rent is due on the 5th of each month with a ₹500 penalty.',
          originalExcerpt: 'Rent is due on the 5th of each month. Late fee is ₹500.',
          page: 1,
        },
      ],
      cancellation: [],
      renewals: [],
      privacy: [],
      risks: [],
      obligations: [],
      questionsToConsider: ['क्या शुल्क स्पष्ट हैं?'],
    })
  );

  assert.equal(needsHindiTranslationRepair(mixedAnalysis), true);

  const repaired = applyTranslatedFieldsToAnalysis(mixedAnalysis, {
    documentType: 'आवासीय किराया समझौता',
    summary: 'यह किराया समझौता है।',
    questionsToConsider: ['क्या शुल्क स्पष्ट हैं?'],
    findings: [
      {
        id: mixedAnalysis.fees[0].id,
        translatedTitle: 'देर से भुगतान करने पर जुर्माना',
        translatedExplanation: 'किराया हर महीने की 5 तारीख तक देना होगा, अन्यथा ₹500 जुर्माना लगेगा।',
      },
    ],
  });

  assert.equal(needsHindiTranslationRepair(repaired), false);
  assert.equal(repaired.fees[0].originalTitle, 'Late Payment Penalties');
  assert.equal(repaired.fees[0].translatedTitle, 'देर से भुगतान करने पर जुर्माना');
  assert.equal(
    repaired.fees[0].originalExcerpt,
    'Rent is due on the 5th of each month. Late fee is ₹500.'
  );
  assert.equal(
    repaired.fees[0].excerpt,
    'Rent is due on the 5th of each month. Late fee is ₹500.'
  );
});


