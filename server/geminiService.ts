import { GoogleGenAI, ThinkingLevel, Type, type Schema } from '@google/genai';
import {
  applyTranslatedFieldsToAnalysis,
  MALFORMED_ANALYSIS_ERROR,
  needsHindiTranslationRepair,
  parseGeminiAnalysisJson,
  type TranslatedAnalysisPayload,
} from '../src/utils/geminiParser.ts';
import type { AppLanguage, ClauseFinding, DocumentAnalysis } from '../src/types/document.ts';

const PRIMARY_MODEL = 'gemini-3.1-flash-lite';
const FALLBACK_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'Gemini API key is not configured on the server. Please verify GEMINI_API_KEY in Settings > Secrets.'
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 25_000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const FINDING_ITEM_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    originalTitle: {
      type: Type.STRING,
      description:
        'Short descriptive title for the finding in the document original language (for example, "Automatic Renewal Clause").',
    },
    translatedTitle: {
      type: Type.STRING,
      description:
        'Short descriptive title for the finding written strictly in the requested output language (for example, "स्वतः नवीनीकरण की शर्त" when Hindi is requested).',
    },
    severity: {
      type: Type.STRING,
      description: 'Must be one of: "High Attention", "Review Carefully", or "Informational".',
    },
    translatedExplanation: {
      type: Type.STRING,
      description:
        'Simple, natural explanation of what this clause means for the user, written strictly in the requested output language.',
    },
    originalExcerpt: {
      type: Type.STRING,
      description:
        'Verbatim original clause or supporting excerpt copied directly from the document WITHOUT translating, paraphrasing, or altering its wording.',
    },
    page: {
      type: Type.INTEGER,
      nullable: true,
      description: 'Page number where the clause appears when available, otherwise null.',
    },
  },
  required: [
    'originalTitle',
    'translatedTitle',
    'severity',
    'translatedExplanation',
    'originalExcerpt',
    'page',
  ],
};

const ANALYSIS_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    documentType: {
      type: Type.STRING,
      description: 'Detected type of the document written strictly in the requested output language.',
    },
    summary: {
      type: Type.STRING,
      description: 'Short plain-language summary of what the document covers written strictly in the requested output language.',
    },
    importantClauses: {
      type: Type.ARRAY,
      items: FINDING_ITEM_SCHEMA,
    },
    fees: {
      type: Type.ARRAY,
      items: FINDING_ITEM_SCHEMA,
    },
    cancellation: {
      type: Type.ARRAY,
      items: FINDING_ITEM_SCHEMA,
    },
    renewals: {
      type: Type.ARRAY,
      items: FINDING_ITEM_SCHEMA,
    },
    privacy: {
      type: Type.ARRAY,
      items: FINDING_ITEM_SCHEMA,
    },
    risks: {
      type: Type.ARRAY,
      items: FINDING_ITEM_SCHEMA,
    },
    obligations: {
      type: Type.ARRAY,
      items: FINDING_ITEM_SCHEMA,
    },
    questionsToConsider: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description:
        'Practical questions the user should consider before accepting the document, written strictly in the requested output language.',
    },
  },
  required: [
    'documentType',
    'summary',
    'importantClauses',
    'fees',
    'cancellation',
    'renewals',
    'privacy',
    'risks',
    'obligations',
    'questionsToConsider',
  ],
};

const TRANSLATION_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    documentType: {
      type: Type.STRING,
      description: 'Translated document type in the target language.',
    },
    summary: {
      type: Type.STRING,
      description: 'Translated plain-language document summary in the target language.',
    },
    questionsToConsider: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description: 'Translated questions to consider in the target language, matching input order.',
    },
    findings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description: 'Exact finding id copied from input.',
          },
          translatedTitle: {
            type: Type.STRING,
            description: 'Translated clause title strictly in the target language.',
          },
          translatedExplanation: {
            type: Type.STRING,
            description: 'Translated clause explanation strictly in the target language.',
          },
        },
        required: ['id', 'translatedTitle', 'translatedExplanation'],
      },
    },
  },
  required: ['documentType', 'summary', 'questionsToConsider', 'findings'],
};

function buildAnalysisSystemInstruction(language: AppLanguage): string {
  const languageDirective =
    language === 'hi'
      ? `OUTPUT LANGUAGE RULES (HINDI - DEVANAGARI SCRIPT MANDATORY):
- EVERY explanatory field MUST be written completely in simple, natural Hindi using Devanagari script (हिंदी):
  1. "documentType" (e.g., "आवासीय किराया समझौता")
  2. "summary"
  3. Every finding's "translatedTitle" (e.g., "स्वतः नवीनीकरण की शर्त", "देर से भुगतान करने पर जुर्माना")
  4. Every finding's "translatedExplanation"
  5. Every item in "questionsToConsider"
- NEVER leave "translatedTitle" or "translatedExplanation" in English, even if the uploaded document is in English.
  Example mapping:
  - originalTitle: "Automatic Renewal Clause" -> translatedTitle: "स्वतः नवीनीकरण की शर्त"
  - originalTitle: "Late Payment Penalties" -> translatedTitle: "देर से भुगतान करने पर जुर्माना"
  - translatedExplanation: "यदि आप अनुबंध समाप्त होने से कम से कम 45 दिन पहले लिखित सूचना नहीं देते हैं, तो यह समझौता अपने आप अगले 6 महीनों के लिए नवीनीकृत हो जाएगा।"
- CRITICAL ORIGINAL TEXT RULE: NEVER translate, rewrite, paraphrase, or alter "originalExcerpt". Copy each supporting "originalExcerpt" verbatim in the original language exactly as written in the uploaded document.
- Preserve all monetary amounts (e.g., $2,150, ₹500, ₹100), dates, percentages (e.g., 15%), deadlines, and legal accuracy without rounding or changing values.
- Do not translate proper names of people, companies, buildings, or places.
- Keep "severity" strictly as one of the exact English strings: "High Attention", "Review Carefully", or "Informational".`
      : `OUTPUT LANGUAGE RULES (ENGLISH):
- Write "documentType", "summary", every finding's "translatedTitle" and "translatedExplanation", and every item in "questionsToConsider" in simple, clear English.
- CRITICAL ORIGINAL TEXT RULE: Copy each supporting "originalExcerpt" verbatim exactly as it appears in the document without altering wording, numbers, dates, percentages, or deadlines.
- Keep "severity" strictly as one of: "High Attention", "Review Carefully", or "Informational".`;

  return `You are FinePrint, a document intelligence assistant.

Analyze ONLY the document content provided by the user.

Do not invent clauses, fees, deadlines or policies that are not present in the document.

Return structured JSON.

Identify:

1. Document type
2. Short document summary
3. Important clauses
4. Fees and charges
5. Cancellation and refund conditions
6. Renewal and deadline information
7. Privacy and data-sharing clauses
8. Potentially concerning clauses
9. Key obligations for the user
10. Questions the user should consider before accepting the document

For every important finding include:
- originalTitle (short descriptive title in the source document language)
- translatedTitle (short descriptive title strictly in the selected output language)
- severity
- translatedExplanation (simple explanation strictly in the selected output language)
- originalExcerpt (original clause or supporting excerpt copied verbatim from the document)
- page number when available (look for "--- Page N ---" markers if present; otherwise null)

Severity must be one of:
- High Attention
- Review Carefully
- Informational

${languageDirective}

If a category has no relevant information in the document, return an empty array [] instead of inventing information.

Do not provide legal advice.
Do not state that the document is legally safe or unsafe.
Explain what the document says in simple language.`;
}

function isTransientError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message.toLowerCase() : '';
  return (
    msg.includes('503') ||
    msg.includes('504') ||
    msg.includes('502') ||
    msg.includes('500') ||
    msg.includes('unavailable') ||
    msg.includes('deadline_exceeded') ||
    msg.includes('timeout')
  );
}

async function runWithModelFallback<T>(
  operation: (model: string) => Promise<T>
): Promise<T> {
  try {
    return await operation(PRIMARY_MODEL);
  } catch (primaryErr) {
    if (!isTransientError(primaryErr)) {
      throw primaryErr;
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
    return await operation(FALLBACK_MODEL);
  }
}

function collectFindingsForTranslation(analysis: DocumentAnalysis): Array<{
  id: string;
  originalTitle: string;
  currentTitle: string;
  currentExplanation: string;
}> {
  const lists: ClauseFinding[][] = [
    analysis.importantClauses,
    analysis.fees,
    analysis.cancellation,
    analysis.renewals,
    analysis.privacy,
    analysis.risks,
    analysis.obligations,
  ];
  return lists.flat().map((item) => ({
    id: item.id,
    originalTitle: item.originalTitle || item.title,
    currentTitle: item.translatedTitle || item.title,
    currentExplanation: item.translatedExplanation || item.explanation,
  }));
}

function parseTranslationPayload(rawText: string): TranslatedAnalysisPayload {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error(MALFORMED_ANALYSIS_ERROR);
  }

  const documentType =
    typeof parsed.documentType === 'string' ? parsed.documentType.trim() : '';
  const summary =
    typeof parsed.summary === 'string' ? parsed.summary.trim() : '';
  const questionsToConsider = Array.isArray(parsed.questionsToConsider)
    ? parsed.questionsToConsider.filter((q): q is string => typeof q === 'string')
    : [];
  const findings = Array.isArray(parsed.findings)
    ? parsed.findings
        .filter((f): f is Record<string, unknown> => Boolean(f) && typeof f === 'object')
        .map((f) => ({
          id: typeof f.id === 'string' ? f.id.trim() : '',
          translatedTitle:
            typeof f.translatedTitle === 'string' ? f.translatedTitle.trim() : '',
          translatedExplanation:
            typeof f.translatedExplanation === 'string'
              ? f.translatedExplanation.trim()
              : '',
        }))
        .filter((f) => f.id.length > 0)
    : [];

  return {
    documentType,
    summary,
    questionsToConsider,
    findings,
  };
}

export async function translateAnalysisWithGemini(params: {
  analysis: DocumentAnalysis;
  targetLanguage: AppLanguage;
}): Promise<DocumentAnalysis> {
  const ai = getGeminiClient();
  const targetLanguage: AppLanguage = params.targetLanguage === 'hi' ? 'hi' : 'en';
  const findingsInput = collectFindingsForTranslation(params.analysis);

  const systemInstruction =
    targetLanguage === 'hi'
      ? `You are FinePrint's accurate Hindi translator.
Translate ALL fields of the provided document analysis JSON into simple, natural Hindi written strictly in Devanagari script (हिंदी):
- "documentType"
- "summary"
- Every item in "questionsToConsider"
- Every finding's "translatedTitle" and "translatedExplanation"

STRICT RULES:
1. Do NOT leave any title, summary, documentType, explanation, or question in English.
   Example: "Automatic Renewal Clause" -> "स्वतः नवीनीकरण की शर्त"
   Example: "Late Payment Penalties" -> "देर से भुगतान करने पर जुर्माना"
2. Preserve EVERY monetary amount (₹, $), date, number, percentage, and deadline accurately without rounding or changing values.
3. Do NOT translate proper names of people, companies, properties, or places.
4. Keep legal and contractual meaning completely accurate without inventing or removing facts.
5. Keep each finding "id" identical to the input.`
      : `You are FinePrint's accurate English translator.
Translate ALL fields of the provided document analysis JSON into simple, clear English:
- "documentType"
- "summary"
- Every item in "questionsToConsider"
- Every finding's "translatedTitle" and "translatedExplanation" (if "originalTitle" is already in natural English, keep or refine it clearly)

STRICT RULES:
1. Preserve EVERY monetary amount (₹, $), date, number, percentage, and deadline accurately without rounding or changing values.
2. Do NOT alter proper names of people, companies, properties, or places.
3. Keep legal and contractual meaning completely accurate without inventing or removing facts.
4. Keep each finding "id" identical to the input.`;

  const runPass = async (source: DocumentAnalysis): Promise<DocumentAnalysis> => {
    const payloadToTranslate = {
      documentType: source.documentType,
      summary: source.summary,
      questionsToConsider: source.questionsToConsider,
      findings: collectFindingsForTranslation(source),
    };

    const response = await runWithModelFallback((model) =>
      ai.models.generateContent({
        model,
        contents: JSON.stringify(payloadToTranslate),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: TRANSLATION_RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const raw = response.text;
    if (!raw) {
      throw new Error(MALFORMED_ANALYSIS_ERROR);
    }
    const translatedPayload = parseTranslationPayload(raw);
    return applyTranslatedFieldsToAnalysis(source, translatedPayload);
  };

  if (
    !findingsInput.length &&
    !params.analysis.summary &&
    !params.analysis.questionsToConsider.length
  ) {
    return params.analysis;
  }

  let translated = await runPass(params.analysis);
  if (targetLanguage === 'hi' && needsHindiTranslationRepair(translated)) {
    translated = await runPass(translated);
  }

  return translated;
}

export async function analyzeDocumentWithGemini(params: {
  documentText: string;
  fileName?: string;
  categoryHint?: string;
  language?: AppLanguage;
}): Promise<DocumentAnalysis> {
  const ai = getGeminiClient();
  const language: AppLanguage = params.language === 'hi' ? 'hi' : 'en';

  const userContent = [
    params.fileName ? `Filename: ${params.fileName}` : '',
    params.categoryHint ? `User-selected category hint: ${params.categoryHint}` : '',
    `Selected explanation language: ${language === 'hi' ? 'Hindi (Devanagari script required for all titles, summaries, explanations, documentType, and questions)' : 'English'}`,
    'Document Content:',
    params.documentText,
  ]
    .filter(Boolean)
    .join('\n\n');

  const response = await runWithModelFallback((model) =>
    ai.models.generateContent({
      model,
      contents: userContent,
      config: {
        systemInstruction: buildAnalysisSystemInstruction(language),
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_RESPONSE_SCHEMA,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
  );

  const rawText = response.text;
  if (!rawText) {
    throw new Error(MALFORMED_ANALYSIS_ERROR);
  }

  const parsed = parseGeminiAnalysisJson(rawText);

  if (language === 'hi' && needsHindiTranslationRepair(parsed)) {
    return await translateAnalysisWithGemini({
      analysis: parsed,
      targetLanguage: 'hi',
    });
  }

  return parsed;
}

function buildAskSystemInstruction(language: AppLanguage): string {
  const notFoundLine =
    language === 'hi'
      ? 'मुझे इस दस्तावेज़ में यह जानकारी नहीं मिली।'
      : "I couldn't find that information in this document.";

  const responseLang =
    language === 'hi'
      ? 'simple, natural Hindi written in Devanagari script (हिंदी)'
      : 'simple, clear English';

  return `You are FinePrint, an informational document Q&A assistant.
The user may ask questions in either English or Hindi. Understand the question accurately regardless of which language it is written in.
Answer ONLY using the uploaded document content provided.
Do not invent facts, clauses, fees, dates, or policies not explicitly present in the document.
Preserve all monetary amounts, dates, percentages, and deadlines accurately.
Always write your final answer in ${responseLang}.
If the document does not contain the requested information, respond with exactly:
"${notFoundLine}"
Keep answers concise, factual, and easy to understand.
Cite page numbers or sections if they appear in the document.
Do not provide legal advice and do not state that the document is legally safe or unsafe.`;
}

export async function askFinePrintWithGemini(params: {
  documentText: string;
  documentName: string;
  question: string;
  language?: AppLanguage;
}): Promise<string> {
  const ai = getGeminiClient();
  const language: AppLanguage = params.language === 'hi' ? 'hi' : 'en';
  const fallbackNotFound =
    language === 'hi'
      ? 'मुझे इस दस्तावेज़ में यह जानकारी नहीं मिली।'
      : "I couldn't find that information in this document.";

  const prompt = [
    `Document Name: ${params.documentName}`,
    `Response Language: ${language === 'hi' ? 'Hindi (Devanagari)' : 'English'}`,
    'Document Content:',
    params.documentText,
    `User Question: ${params.question}`,
  ].join('\n\n');

  const response = await runWithModelFallback((model) =>
    ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: buildAskSystemInstruction(language),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
  );

  const answer = response.text?.trim();
  if (!answer) {
    return fallbackNotFound;
  }

  return answer;
}

