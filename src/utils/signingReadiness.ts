import {
  AppLanguage,
  ClauseFinding,
  DocumentAnalysis,
  SeverityLevel,
} from '../types/document';
import { getAllFindings } from './documentLogic';

export type ReadinessBand = 'high' | 'moderate' | 'low' | 'preliminary';

export interface ReadinessFactor {
  id:
    | 'clauseClarity'
    | 'riskExposure'
    | 'informationCompleteness'
    | 'missingOrUnclearDetails'
    | 'obligationsAndDates';
  label: string;
  score: number; // 0..20
  maxScore: 20;
  explanation: string;
}

export interface ReadinessIssueItem {
  id: string;
  title: string;
  severity: SeverityLevel;
  page: number | null;
  explanation: string;
  excerpt?: string;
}

export interface ReadinessActionItem {
  id: string;
  actionLabel: string;
  detail: string;
  kind: 'deadline' | 'fees' | 'clarify' | 'review' | 'privacy';
}

export interface SigningReadinessResult {
  score: number; // 0..100
  band: ReadinessBand;
  bandLabel: string;
  isPreliminary: boolean;
  preliminaryNotice?: string;
  sectionTitle: string;
  scoreSubtitle: string;
  overallExplanation: string;
  factorsTitle: string;
  factorTierLabels: {
    strong: string;
    moderate: string;
    needsAttention: string;
  };
  factors: ReadinessFactor[];
  issuesTitle: string;
  issuesEmpty: string;
  issuesToReview: ReadinessIssueItem[];
  actionsTitle: string;
  suggestedActions: string[];
  actionItems: ReadinessActionItem[];
  howCalculatedLabel: string;
  howCalculatedSummary: string;
  howCalculatedBullets: string[];
  howCalculatedNote: string;
  disclaimer: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function hasNumericOrDateDetail(finding: ClauseFinding): boolean {
  const combined = `${finding.originalExcerpt || finding.excerpt} ${finding.translatedExplanation || finding.explanation}`;
  return /\d/.test(combined);
}

export function computeSigningReadiness(
  analysis: DocumentAnalysis | undefined,
  language: AppLanguage = 'en'
): SigningReadinessResult | null {
  if (!analysis || !analysis.summary?.trim()) {
    return null;
  }

  const isHi = language === 'hi';
  const allFindings = getAllFindings(analysis);
  const totalFindings = allFindings.length;

  const highAttentionFindings = allFindings.filter(
    (f) => f.severity === SeverityLevel.HighAttention
  );
  const reviewCarefullyFindings = allFindings.filter(
    (f) => f.severity === SeverityLevel.ReviewCarefully
  );

  // Deduplicate issues by originalTitle/title + originalExcerpt/excerpt
  const uniquePriorityFindings: ClauseFinding[] = [];
  for (const item of [...highAttentionFindings, ...reviewCarefullyFindings]) {
    const keyTitle = (item.originalTitle || item.title).toLowerCase();
    const keyExcerpt = (item.originalExcerpt || item.excerpt).toLowerCase();
    const exists = uniquePriorityFindings.some(
      (x) =>
        (x.originalTitle || x.title).toLowerCase() === keyTitle &&
        (x.originalExcerpt || x.excerpt).toLowerCase() === keyExcerpt
    );
    if (!exists) {
      uniquePriorityFindings.push(item);
    }
  }

  // Domain coverage across 6 core document areas
  const domainPresence = {
    importantClauses: analysis.importantClauses.length > 0,
    fees: analysis.fees.length > 0,
    cancellation: analysis.cancellation.length > 0,
    renewals: analysis.renewals.length > 0,
    privacy: analysis.privacy.length > 0,
    obligations: analysis.obligations.length > 0,
  };
  const coveredDomainsCount = Object.values(domainPresence).filter(Boolean).length;

  const findingsWithExcerpt = allFindings.filter(
    (f) => (f.originalExcerpt || f.excerpt).trim().length > 0
  ).length;
  const findingsWithClearExplanation = allFindings.filter(
    (f) => (f.translatedExplanation || f.explanation).trim().length >= 25
  ).length;

  // Determine if extracted information is insufficient / preliminary
  const isPreliminary =
    totalFindings < 3 ||
    coveredDomainsCount < 2 ||
    (findingsWithExcerpt === 0 && analysis.summary.trim().length < 50);

  // 1. Clause Clarity (0..20)
  let clauseClarityScore: number;
  if (totalFindings === 0) {
    clauseClarityScore = analysis.summary.trim().length >= 40 ? 6 : 3;
  } else {
    const excerptRatio = findingsWithExcerpt / totalFindings;
    const explanationRatio = findingsWithClearExplanation / totalFindings;
    const summaryPoints =
      analysis.summary.trim().length >= 60
        ? 4
        : analysis.summary.trim().length >= 25
          ? 2
          : 0;
    const severityBurdenPenalty = Math.min(
      6,
      highAttentionFindings.length + Math.floor(reviewCarefullyFindings.length / 2)
    );
    clauseClarityScore = clamp(
      excerptRatio * 10 +
        explanationRatio * 6 +
        summaryPoints -
        severityBurdenPenalty,
      0,
      20
    );
  }

  // 2. Potential Risk Exposure (0..20)
  let riskExposureScore: number;
  if (totalFindings === 0) {
    riskExposureScore = 10;
  } else {
    const riskHighCount = analysis.risks.filter(
      (r) => r.severity === SeverityLevel.HighAttention
    ).length;
    const otherHighCount = Math.max(0, highAttentionFindings.length - riskHighCount);
    const riskDeduction =
      riskHighCount * 4.5 +
      otherHighCount * 3.5 +
      reviewCarefullyFindings.length * 1.5;
    riskExposureScore = clamp(20 - riskDeduction, 0, 20);
  }

  // 3. Completeness of Important Information (0..20)
  const informationCompletenessScore = clamp(
    (domainPresence.importantClauses ? 4 : 0) +
      (domainPresence.fees ? 3 : 0) +
      (domainPresence.cancellation ? 4 : 0) +
      (domainPresence.renewals ? 3 : 0) +
      (domainPresence.privacy ? 3 : 0) +
      (domainPresence.obligations ? 3 : 0),
    0,
    20
  );

  // 4. Missing or Unclear Details (0..20)
  const criticalMissingDomains = [
    !domainPresence.importantClauses,
    !domainPresence.cancellation,
    !domainPresence.renewals,
    !domainPresence.obligations,
  ].filter(Boolean).length;
  const openQuestionsPenalty = Math.min(
    10,
    Math.round(analysis.questionsToConsider.length * 2.5)
  );
  const missingDomainsPenalty = Math.min(8, criticalMissingDomains * 2);
  const thinContentPenalty =
    totalFindings < 2 || analysis.summary.trim().length < 40 ? 4 : 0;
  const missingOrUnclearDetailsScore = clamp(
    20 - openQuestionsPenalty - missingDomainsPenalty - thinContentPenalty,
    0,
    20
  );

  // 5. Important Obligations & Dates (0..20)
  const obligationRelated = [
    ...analysis.obligations,
    ...analysis.renewals,
    ...analysis.cancellation,
  ];
  const obligationBase =
    (domainPresence.obligations ? 5 : 0) +
    (domainPresence.renewals ? 4 : 0) +
    (domainPresence.cancellation ? 3 : 0);
  const obligationExcerpts = obligationRelated.some(
    (f) => (f.originalExcerpt || f.excerpt).trim().length > 0
  )
    ? 4
    : 0;
  const obligationSpecificity = obligationRelated.some(hasNumericOrDateDetail)
    ? 4
    : obligationRelated.length > 0
      ? 2
      : 0;
  const highStakeTrapPenalty = Math.min(
    9,
    obligationRelated.filter((f) => f.severity === SeverityLevel.HighAttention)
      .length * 3
  );
  const obligationsAndDatesScore = clamp(
    obligationBase + obligationExcerpts + obligationSpecificity - highStakeTrapPenalty,
    0,
    20
  );

  const totalScore = clamp(
    clauseClarityScore +
      riskExposureScore +
      informationCompletenessScore +
      missingOrUnclearDetailsScore +
      obligationsAndDatesScore,
    0,
    100
  );

  let band: ReadinessBand;
  if (isPreliminary) {
    band = 'preliminary';
  } else if (totalScore >= 78) {
    band = 'high';
  } else if (totalScore >= 55) {
    band = 'moderate';
  } else {
    band = 'low';
  }

  const bandLabels: Record<ReadinessBand, string> = isHi
    ? {
        high: 'स्पष्ट और सुव्यवस्थित',
        moderate: 'समीक्षा अनुशंसित',
        low: 'सावधानीपूर्वक समीक्षा आवश्यक',
        preliminary: 'प्रारंभिक मूल्यांकन',
      }
    : {
        high: 'Clear & Well-Defined',
        moderate: 'Review Recommended',
        low: 'Careful Review Needed',
        preliminary: 'Preliminary Assessment',
      };

  const missingDomainLabels: string[] = [];
  if (!domainPresence.cancellation) {
    missingDomainLabels.push(isHi ? 'रद्दीकरण/रिफंड नियम' : 'cancellation/refund terms');
  }
  if (!domainPresence.renewals) {
    missingDomainLabels.push(isHi ? 'नवीनीकरण/समय-सीमा' : 'renewal/deadline terms');
  }
  if (!domainPresence.fees) {
    missingDomainLabels.push(isHi ? 'शुल्क विवरण' : 'fee details');
  }
  if (!domainPresence.privacy) {
    missingDomainLabels.push(isHi ? 'गोपनीयता/डेटा नियम' : 'privacy/data terms');
  }
  if (!domainPresence.obligations) {
    missingDomainLabels.push(isHi ? 'उपयोगकर्ता दायित्व' : 'user obligations');
  }

  const preliminaryNotice = isPreliminary
    ? isHi
      ? `यह प्रारंभिक स्कोर है क्योंकि निकाले गए दस्तावेज़ में सीमित जानकारी उपलब्ध थी (${totalFindings} मुख्य बिंदु और ${coveredDomainsCount}/6 प्रमुख अनुभाग)। पूर्ण रिपोर्ट के लिए पूरा दस्तावेज़ अपलोड करें।`
      : `Preliminary score: only limited details were extracted (${totalFindings} finding(s) across ${coveredDomainsCount}/6 core sections). Upload a more complete document for a fuller assessment.`
    : undefined;

  const overallExplanation = isHi
    ? isPreliminary
      ? `सीमित उपलब्ध पाठ के आधार पर यह प्रारंभिक स्कोर ${totalScore}/100 है। ${highAttentionFindings.length} विशेष ध्यान देने वाले बिंदु और ${reviewCarefullyFindings.length} सावधानी से जांचने वाले बिंदु पहचाने गए।`
      : `दस्तावेज़ की स्पष्टता, जोखिम स्तर और प्रमुख शर्तों की पूर्णता के आधार पर इसे ${totalScore}/100 अंक मिले हैं। इसमें ${totalFindings} मुख्य बिंदुओं में से ${highAttentionFindings.length} विशेष ध्यान देने वाले और ${reviewCarefullyFindings.length} सावधानी से जांचने वाले बिंदु हैं${missingDomainLabels.length > 0 ? `, तथा ${missingDomainLabels.slice(0, 2).join(' व ')} स्पष्ट रूप से नहीं मिले` : ''}।`
    : isPreliminary
      ? `Based on limited extracted content, this preliminary score is ${totalScore}/100, with ${highAttentionFindings.length} high-attention and ${reviewCarefullyFindings.length} review-carefully finding(s) identified.`
      : `This score of ${totalScore}/100 reflects ${totalFindings} extracted finding(s) across ${coveredDomainsCount}/6 agreement areas, including ${highAttentionFindings.length} high-attention item(s) and ${reviewCarefullyFindings.length} review-carefully clause(s)${missingDomainLabels.length > 0 ? `, with ${missingDomainLabels.slice(0, 2).join(' and ')} not explicitly detailed` : ''}.`;

  const factors: ReadinessFactor[] = [
    {
      id: 'clauseClarity',
      label: isHi ? 'धाराओं की स्पष्टता' : 'Clause Clarity',
      score: clauseClarityScore,
      maxScore: 20,
      explanation: isHi
        ? `${totalFindings} में से ${findingsWithExcerpt} बिंदुओं में मूल दस्तावेज़ अंश शामिल हैं और ${reviewCarefullyFindings.length} शर्तें सावधानीपूर्वक व्याख्या मांगती हैं।`
        : `${findingsWithExcerpt} of ${totalFindings} finding(s) include verbatim excerpts; ${reviewCarefullyFindings.length} clause(s) need careful interpretation.`,
    },
    {
      id: 'riskExposure',
      label: isHi ? 'जोखिम और चिंता स्तर' : 'Risk & Concern Exposure',
      score: riskExposureScore,
      maxScore: 20,
      explanation: isHi
        ? `${highAttentionFindings.length} उच्च-ध्यान शर्तें और ${analysis.risks.length} संभावित जोखिम बिंदु पहचाने गए।`
        : `${highAttentionFindings.length} high-attention finding(s) and ${analysis.risks.length} risk item(s) were flagged.`,
    },
    {
      id: 'informationCompleteness',
      label: isHi ? 'जानकारी की पूर्णता' : 'Information Completeness',
      score: informationCompletenessScore,
      maxScore: 20,
      explanation: isHi
        ? `6 प्रमुख अनुबंध क्षेत्रों में से ${coveredDomainsCount} अनुभागों की जानकारी स्पष्ट रूप से मिली।`
        : `${coveredDomainsCount} of 6 key document areas (clauses, fees, cancellation, renewals, privacy, obligations) are covered.`,
    },
    {
      id: 'missingOrUnclearDetails',
      label: isHi ? 'अस्पष्ट या छूटे विवरण' : 'Clarity of Open Details',
      score: missingOrUnclearDetailsScore,
      maxScore: 20,
      explanation: isHi
        ? `हस्ताक्षर से पहले स्पष्ट करने योग्य ${analysis.questionsToConsider.length} प्रश्न${missingDomainLabels.length > 0 ? ` और ${missingDomainLabels.length} अनुपलब्ध क्षेत्र` : ''} मिले।`
        : `${analysis.questionsToConsider.length} open question(s) to confirm${missingDomainLabels.length > 0 ? ` and ${missingDomainLabels.length} unstated area(s)` : ''}.`,
    },
    {
      id: 'obligationsAndDates',
      label: isHi ? 'ज़िम्मेदारियाँ और समय-सीमा' : 'Obligations & Key Dates',
      score: obligationsAndDatesScore,
      maxScore: 20,
      explanation: isHi
        ? `${analysis.obligations.length} उपयोगकर्ता दायित्व, ${analysis.renewals.length} नवीनीकरण शर्तें और ${analysis.cancellation.length} रद्दीकरण नियम मिले।`
        : `${analysis.obligations.length} user obligation(s), ${analysis.renewals.length} renewal rule(s), and ${analysis.cancellation.length} cancellation term(s) found.`,
    },
  ];

  const issuesToReview: ReadinessIssueItem[] = uniquePriorityFindings
    .slice(0, 5)
    .map((item) => ({
      id: item.id,
      title: item.translatedTitle || item.title,
      severity: item.severity,
      page: item.page,
      explanation: item.translatedExplanation || item.explanation,
      excerpt: (item.originalExcerpt || item.excerpt || '').trim() || undefined,
    }));

  // Build practical suggested actions combining document questions + tailored actions
  const rawActionCandidates: Array<Omit<ReadinessActionItem, 'id'>> = [];

  for (const question of analysis.questionsToConsider.slice(0, 2)) {
    const trimmedQ = question.trim();
    if (trimmedQ) {
      rawActionCandidates.push({
        kind: 'clarify',
        actionLabel: isHi ? 'स्पष्टीकरण मांगें' : 'Ask for clarification',
        detail: trimmedQ,
      });
    }
  }

  if (analysis.renewals.length > 0) {
    rawActionCandidates.push({
      kind: 'deadline',
      actionLabel: isHi ? 'निर्धारित समय-सीमा जांचें' : 'Check the stated deadline',
      detail: isHi
        ? 'नवीनीकरण या नॉन-रिन्यूअल सूचना की अंतिम तिथि से पहले कैलेंडर रिमाइंडर सेट करें।'
        : 'Set a calendar reminder well ahead of any renewal or non-renewal notice deadline.',
    });
  }
  if (analysis.fees.length > 0) {
    rawActionCandidates.push({
      kind: 'fees',
      actionLabel: isHi ? 'शुल्क शर्तों की पुष्टि करें' : 'Confirm fee terms',
      detail: isHi
        ? 'सभी आवर्ती शुल्क, विलंब जुर्माना और संभावित कटौतियों की लिखित पुष्टि कर लें।'
        : 'Confirm all recurring charges, late fees, and potential deductions in writing before signing.',
    });
  }
  if (!domainPresence.cancellation) {
    rawActionCandidates.push({
      kind: 'clarify',
      actionLabel: isHi ? 'स्पष्टीकरण मांगें' : 'Ask for clarification',
      detail: isHi
        ? 'रद्दीकरण, समय-पूर्व समाप्ति और रिफंड की शर्तें लिखित रूप में स्पष्ट करवाएँ।'
        : 'Ask for written clarification on cancellation, early termination, and refund conditions since none were detailed.',
    });
  } else if (
    analysis.cancellation.some((f) => f.severity === SeverityLevel.HighAttention)
  ) {
    rawActionCandidates.push({
      kind: 'review',
      actionLabel: isHi ? 'इस धारा की समीक्षा करें' : 'Review this clause',
      detail: isHi
        ? 'समय से पहले समझौता समाप्त करने के शुल्क और नोटिस अवधि पर बातचीत या पुष्टि करें।'
        : 'Review and confirm whether early termination fees or notice windows can be adjusted before committing.',
    });
  }
  if (
    analysis.privacy.some(
      (f) =>
        f.severity === SeverityLevel.HighAttention ||
        f.severity === SeverityLevel.ReviewCarefully
    )
  ) {
    rawActionCandidates.push({
      kind: 'privacy',
      actionLabel: isHi ? 'गोपनीयता नियंत्रण जांचें' : 'Verify privacy controls',
      detail: isHi
        ? 'गोपनीयता सेटिंग्स में थर्ड-पार्टी डेटा साझाकरण या ऑप्ट-आउट विकल्पों की जांच करें।'
        : 'Check privacy preferences or opt-out controls for third-party data sharing.',
    });
  }
  if (isPreliminary || rawActionCandidates.length === 0) {
    rawActionCandidates.push({
      kind: 'review',
      actionLabel: isHi ? 'इस धारा की समीक्षा करें' : 'Review this clause',
      detail: isHi
        ? 'किसी अस्पष्ट बिंदु की पुष्टि के लिए नीचे "FinePrint से पूछें" का उपयोग करें या पूरा दस्तावेज़ जांचें।'
        : 'Use Ask FinePrint to verify any remaining specifics or review the complete original text before agreeing.',
    });
  }

  // Deduplicate by detail text and cap at 4
  const seenDetails = new Set<string>();
  const actionItems: ReadinessActionItem[] = [];
  for (const candidate of rawActionCandidates) {
    if (seenDetails.has(candidate.detail)) continue;
    seenDetails.add(candidate.detail);
    actionItems.push({
      id: `action-${actionItems.length + 1}`,
      ...candidate,
    });
    if (actionItems.length >= 4) break;
  }

  const uniqueActions = actionItems.map((item) => item.detail);

  return {
    score: totalScore,
    band,
    bandLabel: bandLabels[band],
    isPreliminary,
    preliminaryNotice,
    sectionTitle: isHi ? 'हस्ताक्षर तैयारी स्कोर' : 'Signing Readiness Score',
    scoreSubtitle: isHi
      ? 'विश्लेषित दस्तावेज़ शर्तों पर आधारित सूचनात्मक आकलन'
      : 'Explainable readiness summary based on analyzed terms',
    overallExplanation,
    factorsTitle: isHi ? 'स्कोर घटकों का विवरण' : 'Score Breakdown',
    factorTierLabels: isHi
      ? {
          strong: 'मज़बूत',
          moderate: 'मध्यम',
          needsAttention: 'ध्यान आवश्यक',
        }
      : {
          strong: 'Strong',
          moderate: 'Moderate',
          needsAttention: 'Needs attention',
        },
    factors,
    issuesTitle: isHi
      ? 'हस्ताक्षर से पहले जांचने योग्य मुख्य बिंदु'
      : 'Issues to Review Before Signing',
    issuesEmpty: isHi
      ? 'कोई उच्च-चिंता बिंदु चिह्नित नहीं हुआ है; फिर भी प्रमुख तिथियाँ और शुल्क जांच लें।'
      : 'No elevated concern clauses were flagged; still confirm key dates and amounts match your expectations.',
    issuesToReview,
    actionsTitle: isHi ? 'सुझाए गए व्यावहारिक कदम' : 'Suggested Actions',
    suggestedActions: uniqueActions,
    actionItems,
    howCalculatedLabel: isHi
      ? 'यह स्कोर कैसे तय किया जाता है?'
      : 'How is this score calculated?',
    howCalculatedSummary: isHi
      ? 'FinePrint आपके विश्लेषित दस्तावेज़ में 5 मुख्य पहलुओं के आधार पर 0–100 का स्कोर तैयार करता है:'
      : 'FinePrint derives this 0–100 score directly from five structured dimensions of your analyzed document:',
    howCalculatedBullets: isHi
      ? [
          'धाराओं की स्पष्टता और मूल दस्तावेज़ अंशों की उपलब्धता',
          'संभावित जोखिम और उच्च-ध्यान शर्तों की संख्या तथा गंभीरता',
          'मुख्य अनुबंध क्षेत्रों (शुल्क, रद्दीकरण, नवीनीकरण, गोपनीयता, दायित्व) की पूर्णता',
          'अस्पष्ट या छूटे विवरण और हस्ताक्षर से पहले पूछने योग्य प्रश्न',
          'प्रमुख उपयोगकर्ता दायित्व, समय-सीमा और संगति',
        ]
      : [
          'Clause clarity and presence of verbatim supporting excerpts',
          'Risk exposure based on flagged High Attention and Review Carefully terms',
          'Completeness and consistency across fees, cancellation, renewals, privacy, and obligations',
          'Open or unclear details and remaining questions to clarify',
          'Important obligations, notice windows, and key dates',
        ],
    howCalculatedNote: isHi
      ? 'यह केवल एक सूचनात्मक मूल्यांकन है—कोई कानूनी गारंटी या पेशेवर कानूनी सलाह नहीं।'
      : 'Informational assessment only—not a legal guarantee or professional legal advice.',
    disclaimer: isHi
      ? 'यह स्कोर केवल दस्तावेज़ की स्पष्टता और चिह्नित बिंदुओं का सूचनात्मक सारांश है—यह कोई कानूनी गारंटी या कानूनी सलाह नहीं है।'
      : 'This score summarizes document clarity and flagged items for informational review only—it is not a legal guarantee or legal advice.',
  };
}
