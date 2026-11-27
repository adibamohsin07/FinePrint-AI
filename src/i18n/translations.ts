import {
  AnalysisStage,
  AnalysisStatus,
  AppLanguage,
  DocumentCategory,
  SeverityLevel,
} from '../types/document';

export interface Translations {
  common: {
    appName: string;
    tagline: string;
    informationalDisclaimer: string;
    newAnalysis: string;
    open: string;
    viewAll: string;
    unknownDate: string;
    pageLabel: (page: number) => string;
    pagesLabel: (count: number) => string;
  };
  nav: {
    overview: string;
    analyze: string;
    documents: string;
    history: string;
    howItWorks: string;
    settings: string;
    analysisReport: string;
    collapseSidebar: string;
    expandSidebar: string;
    openMenu: string;
    closeMenu: string;
    homeAria: string;
  };
  languageSwitcher: {
    label: string;
    english: string;
    hindi: string;
  };
  categories: Record<DocumentCategory, string>;
  severities: Record<SeverityLevel, string>;
  overview: {
    welcomeHeading: string;
    welcomeSubtitle: string;
    heroHeading: string;
    heroDescription: string;
    uploadDocumentBtn: string;
    trySampleLeaseBtn: string;
    heroFallbackTitle: string;
    heroFallbackDesc: string;
    statDocumentsAnalyzed: string;
    statDocumentsAnalyzedDesc: string;
    statConcernsIdentified: string;
    statConcernsIdentifiedDesc: string;
    statDocumentsReviewed: string;
    statDocumentsReviewedDesc: string;
    sampleSectionTitle: string;
    sampleSectionSubtitle: string;
    samplePreviewBadge: string;
    inspectSampleBtn: string;
    recentDocumentsTitle: string;
    noDocumentsTitle: string;
    noDocumentsDesc: string;
    uploadFirstDocBtn: string;
  };
  analyze: {
    pageTitle: string;
    pageSubtitle: string;
    step1Title: string;
    step1Subtitle: string;
    step2Title: string;
    step2Subtitle: string;
    dropzoneTitle: string;
    dropzoneSubtitle: string;
    browseFilesBtn: string;
    replaceBtn: string;
    removeBtn: string;
    selectFilePromptError: string;
    genericAnalyzeError: string;
    localExtractionNote: string;
    analyzeBtn: string;
    analyzingBtn: string;
    stages: Record<AnalysisStage, string>;
    sampleSectionTitle: string;
    sampleSectionSubtitle: string;
    sampleTag: string;
    openSampleBtn: string;
  };
  errors: {
    unsupportedFileType: string;
    unreadableText: string;
    fileSizeExceeded: (fileName: string, sizeLabel: string) => string;
    networkAnalyzeError: string;
    malformedAnalysisError: string;
    networkAskError: string;
    genericAskError: string;
    missingDocTextForAsk: string;
    notFoundInDocument: string;
  };
  analysisDashboard: {
    backToDocuments: string;
    backToOverview: string;
    analyzedOn: (date: string) => string;
    sampleDemonstrationBadge: string;
    geminiCompleteBadge: string;
    analyzeAnotherBtn: string;
    sampleBannerTitle: string;
    sampleBannerBody: string;
    documentOverviewTitle: string;
    findingsCount: (count: number) => string;
    detectedDocTypeLabel: string;
    importantClausesTitle: string;
    importantClausesEmpty: string;
    feesTitle: string;
    feesEmpty: string;
    cancellationTitle: string;
    cancellationEmpty: string;
    renewalsTitle: string;
    renewalsEmpty: string;
    privacyTitle: string;
    privacyEmpty: string;
    concernsTitle: string;
    concernsEmpty: string;
    itemsCount: (count: number) => string;
    obligationsTitle: string;
    obligationsEmpty: string;
    questionsTitle: string;
    supportingExcerptLabel: string;
    disclaimerTitle: string;
    highAttentionDesc: string;
    reviewCarefullyDesc: string;
    informationalDesc: string;
    disclaimerBody: string;
    analyzedLanguageNote: (analyzedLangLabel: string) => string;
    translatingReport: string;
    translationError: string;
    justAnalyzedBanner: string;
    dismissNotification: string;
    executiveSummaryLabel: string;
    finePrintInterpretationLabel: string;
    totalFindingsMetric: string;
    highAttentionMetric: string;
    reviewCarefullyMetric: string;
    openQuestionsMetric: string;
    jumpToSectionLabel: string;
    listenToSummaryBtn: string;
    generatingAudioBtn: string;
    playSummaryBtn: string;
    playingSummaryBtn: string;
    pauseAudioBtn: string;
    voiceNotConfiguredError: string;
    voiceGenerateError: string;
  };
  askFinePrint: {
    title: string;
    sampleSubtitle: string;
    realSubtitle: string;
    exampleQuestionsLabel: string;
    exampleQuestions: string[];
    emptyTitle: string;
    emptySubtitle: string;
    youLabel: string;
    sampleAssistantLabel: string;
    realAssistantLabel: string;
    checkingDocument: string;
    inputLabel: string;
    inputPlaceholder: string;
    sendAriaLabel: string;
    genericError: string;
  };
  myDocuments: {
    pageTitle: string;
    pageSubtitle: string;
    uploadBtn: string;
    searchPlaceholder: string;
    searchAria: string;
    filterAria: string;
    allCategories: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyActionBtn: string;
    noMatchesText: string;
    clearFiltersBtn: string;
    colFilename: string;
    colDocType: string;
    colStatus: string;
    colDateAnalyzed: string;
    colFindings: string;
    colActions: string;
    statusLabels: Record<AnalysisStatus, string>;
    openAnalysisBtn: string;
    deleteBtn: string;
  };
  history: {
    pageTitle: string;
    pageSubtitle: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyActionBtn: string;
    statusAnalyzed: string;
    statusSample: string;
    entrySummary: (findingsCount: number, concernsCount: number) => string;
    openReportBtn: string;
  };
  howItWorks: {
    pageTitle: string;
    pageSubtitle: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
    }>;
    supportedTitle: string;
    importantNotePrefix: string;
    importantNoteBody: string;
    ctaBtn: string;
  };
  settings: {
    pageTitle: string;
    pageSubtitle: string;
    clearedBanner: string;
    appInfoTitle: string;
    appLabel: string;
    taglineLabel: string;
    formatsLabel: string;
    formatsValue: string;
    pipelineLabel: string;
    pipelineValue: string;
    privacyTitle: string;
    privacyBody: string;
    disclaimerBox: string;
    storageTitle: string;
    storageCountText: (docs: number, history: number) => string;
    clearDataBtn: string;
    confirmPrompt: string;
    cancelBtn: string;
    confirmClearBtn: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  en: {
    common: {
      appName: 'FinePrint',
      tagline: "Understand what you're agreeing to.",
      informationalDisclaimer:
        "Understand what you're agreeing to. Informational guidance only, not legal advice.",
      newAnalysis: 'New Analysis',
      open: 'Open',
      viewAll: 'View all',
      unknownDate: 'Unknown date',
      pageLabel: (page) => `Page ${page}`,
      pagesLabel: (count) => `${count} page(s)`,
    },
    nav: {
      overview: 'Overview',
      analyze: 'Analyze Document',
      documents: 'My Documents',
      history: 'Analysis History',
      howItWorks: 'How It Works',
      settings: 'Settings',
      analysisReport: 'Analysis Report',
      collapseSidebar: 'Collapse sidebar',
      expandSidebar: 'Expand sidebar',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      homeAria: 'FinePrint Home',
    },
    languageSwitcher: {
      label: 'Language',
      english: 'English',
      hindi: 'हिंदी',
    },
    categories: {
      [DocumentCategory.RentalAgreement]: 'Rental Agreement',
      [DocumentCategory.TermsAndConditions]: 'Terms & Conditions',
      [DocumentCategory.PrivacyPolicy]: 'Privacy Policy',
      [DocumentCategory.SubscriptionAgreement]: 'Subscription Agreement',
      [DocumentCategory.EmploymentAgreement]: 'Employment Agreement',
      [DocumentCategory.WarrantyPolicy]: 'Warranty Policy',
    },
    severities: {
      [SeverityLevel.HighAttention]: 'High Attention',
      [SeverityLevel.ReviewCarefully]: 'Review Carefully',
      [SeverityLevel.Informational]: 'Informational',
    },
    overview: {
      welcomeHeading: 'Welcome to FinePrint',
      welcomeSubtitle: 'Understand the details before you sign.',
      heroHeading: "The details matter. We'll find them.",
      heroDescription:
        'Upload rental leases, subscription terms, privacy policies, or employment contracts to surface important clauses, hidden fees, renewal deadlines, and potential risks explained in plain English.',
      uploadDocumentBtn: 'Upload a Document',
      trySampleLeaseBtn: 'Try a Sample Lease',
      heroFallbackTitle: 'Clause & Policy Inspection',
      heroFallbackDesc: 'Structured plain-English summaries for agreements and terms.',
      statDocumentsAnalyzed: 'Documents analyzed',
      statDocumentsAnalyzedDesc: 'Completed from your uploaded PDF and TXT files',
      statConcernsIdentified: 'Potential concerns identified',
      statConcernsIdentifiedDesc:
        'High Attention and Review Carefully findings across your files',
      statDocumentsReviewed: 'Documents reviewed',
      statDocumentsReviewedDesc: 'Total documents opened in your local workspace',
      sampleSectionTitle: 'Explore Sample Walkthroughs',
      sampleSectionSubtitle:
        'Preview how FinePrint organizes clauses before uploading your own document.',
      samplePreviewBadge: 'Sample Preview',
      inspectSampleBtn: 'Inspect Sample',
      recentDocumentsTitle: 'Recent Documents',
      noDocumentsTitle: 'No documents uploaded yet',
      noDocumentsDesc:
        'Upload a PDF or TXT file to prepare it for analysis and track it in your library.',
      uploadFirstDocBtn: 'Upload First Document',
    },
    analyze: {
      pageTitle: 'Analyze Document',
      pageSubtitle:
        'Upload a contract, policy, or agreement (.pdf or .txt, up to 10 MB) to extract clauses, fees, deadlines, and obligations in plain English.',
      step1Title: '1. Select Document Category',
      step1Subtitle:
        'Choose the document category to give FinePrint context before analysis.',
      step2Title: '2. Upload Your Document',
      step2Subtitle:
        'Accepted formats: PDF (.pdf) and Plain Text (.txt) · Maximum file size: 10 MB.',
      dropzoneTitle: 'Drag and drop your document here',
      dropzoneSubtitle: 'or browse from your computer to select a PDF or TXT file',
      browseFilesBtn: 'Browse Files',
      replaceBtn: 'Replace',
      removeBtn: 'Remove',
      selectFilePromptError:
        'Please select a PDF or TXT document before starting analysis.',
      genericAnalyzeError: "We couldn't complete the analysis. Please try again.",
      localExtractionNote:
        'Text is extracted locally in your browser before secure analysis.',
      analyzeBtn: 'Analyze Document',
      analyzingBtn: 'Analyzing...',
      stages: {
        reading: 'Reading your document...',
        analyzing: 'Finding important clauses...',
        preparing: 'Preparing your FinePrint report...',
      },
      sampleSectionTitle: 'Explore With a Sample Document',
      sampleSectionSubtitle:
        'Test the Analysis Dashboard and Ask FinePrint Q&A using clearly labeled sample walkthroughs—without uploading a personal file.',
      sampleTag: 'Sample',
      openSampleBtn: 'Open Sample Analysis',
    },
    errors: {
      unsupportedFileType:
        'Unsupported file type. Please upload a PDF or TXT document.',
      unreadableText:
        "We couldn't extract readable text from this document. Please try another PDF or TXT file.",
      fileSizeExceeded: (fileName, sizeLabel) =>
        `"${fileName}" (${sizeLabel}) exceeds the 10 MB upload limit. Please select a smaller PDF or TXT file.`,
      networkAnalyzeError:
        'Unable to reach the analysis service. Please check your connection and try again.',
      malformedAnalysisError: "We couldn't complete the analysis. Please try again.",
      networkAskError: 'Unable to reach FinePrint Q&A right now. Please try again.',
      genericAskError: "We couldn't complete your question. Please try again.",
      missingDocTextForAsk:
        'Full document text is no longer in active browser memory from an earlier session. Please re-upload the document to ask new questions against the full text.',
      notFoundInDocument: "I couldn't find that information in this document.",
    },
    analysisDashboard: {
      backToDocuments: 'Back to My Documents',
      backToOverview: 'Back to Overview',
      analyzedOn: (date) => `Analyzed ${date}`,
      sampleDemonstrationBadge: 'Sample Demonstration',
      geminiCompleteBadge: 'Gemini Analysis Complete',
      analyzeAnotherBtn: 'Analyze Another Document',
      sampleBannerTitle: 'Sample Demonstration:',
      sampleBannerBody:
        "You are viewing an illustrative sample walkthrough so you can explore FinePrint's layout and severity labels. Upload a PDF or TXT document to run live analysis on your own file.",
      documentOverviewTitle: 'Document Overview',
      findingsCount: (count) => `${count} finding(s) extracted`,
      detectedDocTypeLabel: 'Detected Document Type:',
      importantClausesTitle: 'Important Clauses',
      importantClausesEmpty:
        'No separate general important clauses were identified beyond the specialized sections below.',
      feesTitle: 'Fees & Charges',
      feesEmpty:
        'No specific fees or additional charges were detected in this document.',
      cancellationTitle: 'Cancellation & Refunds',
      cancellationEmpty:
        'No cancellation or refund conditions were found in this document.',
      renewalsTitle: 'Renewals & Deadlines',
      renewalsEmpty:
        'No renewal terms or notice deadlines were detected in this document.',
      privacyTitle: 'Privacy & Data',
      privacyEmpty:
        'No privacy or data-sharing clauses were found in this document.',
      concernsTitle: 'Potential Concerns',
      concernsEmpty:
        'No elevated concerns or risk clauses were flagged in this document.',
      itemsCount: (count) => `${count} item(s)`,
      obligationsTitle: 'User Obligations',
      obligationsEmpty:
        'No explicit user obligations or action items were listed in this document.',
      questionsTitle: 'Questions to Consider Before Accepting',
      supportingExcerptLabel: 'Original Document Excerpt',
      disclaimerTitle: 'Severity Guide & Disclaimer',
      highAttentionDesc:
        'Financial penalties, strict deadlines, or notable obligation shifts.',
      reviewCarefullyDesc:
        'Conditional rules or terms worth confirming before signing.',
      informationalDesc: 'Standard baseline clauses explained for clarity.',
      disclaimerBody:
        'FinePrint is an informational assistant designed to explain document wording in simple language. It does not state whether any document is legally safe or unsafe and is not a substitute for legal advice.',
      analyzedLanguageNote: (langLabel) =>
        `This report was originally generated in ${langLabel}. Switch languages anytime to view translated explanations.`,
      translatingReport: 'Translating explanations into English...',
      translationError:
        'Unable to translate the existing explanations right now. Please try switching again.',
      justAnalyzedBanner:
        'Analysis complete. Review the Signing Readiness Score, priority issues, and clause breakdowns below.',
      dismissNotification: 'Dismiss notification',
      executiveSummaryLabel: 'Executive Summary',
      finePrintInterpretationLabel: 'FinePrint Interpretation',
      totalFindingsMetric: 'Total findings',
      highAttentionMetric: 'High attention',
      reviewCarefullyMetric: 'Review carefully',
      openQuestionsMetric: 'Open questions',
      jumpToSectionLabel: 'Sections',
      listenToSummaryBtn: 'Listen to Summary',
      generatingAudioBtn: 'Generating audio...',
      playSummaryBtn: 'Play Summary',
      playingSummaryBtn: 'Playing Summary',
      pauseAudioBtn: 'Pause',
      voiceNotConfiguredError: 'Voice summary is not configured yet.',
      voiceGenerateError: 'Unable to generate the voice summary. Please try again.',
    },
    askFinePrint: {
      title: 'Ask FinePrint',
      sampleSubtitle: 'Sample Q&A preview based on this demonstration document',
      realSubtitle: 'Answers grounded strictly in your uploaded document',
      exampleQuestionsLabel: 'Example questions',
      exampleQuestions: [
        'Can I cancel this agreement?',
        'Are there any additional charges?',
        'When does this contract renew?',
        'What happens if I terminate early?',
        'Does this document mention sharing my personal data?',
      ],
      emptyTitle: 'Ask a question about this document',
      emptySubtitle: 'Select an example question above or type your own below.',
      youLabel: 'You',
      sampleAssistantLabel: 'FinePrint · Sample Q&A',
      realAssistantLabel: 'FinePrint · Document Q&A',
      checkingDocument: 'Checking your document...',
      inputLabel: 'Ask a question about this document',
      inputPlaceholder: 'Ask about fees, cancellation, or privacy...',
      sendAriaLabel: 'Send question',
      genericError: "We couldn't answer your question right now. Please try again.",
    },
    myDocuments: {
      pageTitle: 'My Documents',
      pageSubtitle:
        'Analyzed agreements, policies, and saved reports in your workspace.',
      uploadBtn: 'Upload Document',
      searchPlaceholder: 'Search by filename or document type...',
      searchAria: 'Search documents',
      filterAria: 'Filter by category',
      allCategories: 'All Categories',
      emptyTitle: 'Your document library is empty',
      emptyDesc:
        'Analyzed PDF and TXT documents will appear here with their document type, date analyzed, findings count, and quick access to the saved report.',
      emptyActionBtn: 'Analyze Your First Document',
      noMatchesText: 'No documents match your search filters',
      clearFiltersBtn: 'Clear filters',
      colFilename: 'Filename',
      colDocType: 'Document Type',
      colStatus: 'Status',
      colDateAnalyzed: 'Date Analyzed',
      colFindings: 'Findings',
      colActions: 'Actions',
      statusLabels: {
        [AnalysisStatus.SamplePreview]: 'Sample Preview',
        [AnalysisStatus.Analyzed]: 'Analysis Complete',
      },
      openAnalysisBtn: 'Open analysis',
      deleteBtn: 'Delete',
    },
    history: {
      pageTitle: 'Analysis History',
      pageSubtitle: 'Chronological log of completed document analyses in FinePrint.',
      emptyTitle: 'No analysis history yet',
      emptyDesc:
        'Once you upload and analyze a document, a timeline entry will be recorded here automatically.',
      emptyActionBtn: 'Start New Analysis',
      statusAnalyzed: 'Analysis Complete',
      statusSample: 'Sample Walkthrough',
      entrySummary: (findingsCount, concernsCount) =>
        `${findingsCount} finding(s) extracted · ${concernsCount} flagged for attention`,
      openReportBtn: 'Open Report',
    },
    howItWorks: {
      pageTitle: 'How It Works',
      pageSubtitle:
        'Three straightforward steps to turn dense agreement language into clear, readable insights.',
      steps: [
        {
          number: '01.',
          title: 'Upload your document.',
          description:
            'Drag and drop or browse for a PDF or plain text file—such as a rental lease, software subscription, privacy policy, employment contract, or warranty document.',
        },
        {
          number: '02.',
          title: 'AI examines important clauses.',
          description:
            'FinePrint organizes the document across eight core review areas: overview, important clauses, hidden fees, cancellation rules, renewal deadlines, privacy terms, and potential risks.',
        },
        {
          number: '03.',
          title: 'Understand the document through simple explanations.',
          description:
            'Every highlighted clause pairs the original contract wording with a plain-English explanation, why it matters to you, and its source page or section—plus interactive Q&A via Ask FinePrint.',
        },
      ],
      supportedTitle: 'Common Document Categories Supported',
      importantNotePrefix: 'Important note:',
      importantNoteBody:
        'FinePrint is an informational assistant designed to help explain everyday document terms. It does not determine whether a contract is legally safe or unsafe and does not replace advice from a qualified attorney.',
      ctaBtn: 'Try Analyze Document',
    },
    settings: {
      pageTitle: 'Settings',
      pageSubtitle:
        'Application details, privacy practices, and local browser data controls.',
      clearedBanner:
        'Local application documents and analysis history have been cleared.',
      appInfoTitle: 'Application Information',
      appLabel: 'Application',
      taglineLabel: 'Tagline',
      formatsLabel: 'Supported Input Formats',
      formatsValue: 'PDF (.pdf), Plain Text (.txt) · Max 10 MB',
      pipelineLabel: 'AI Analysis Pipeline',
      pipelineValue: 'Active via server-side Gemini API',
      privacyTitle: 'Privacy & Data Handling',
      privacyBody:
        "Uploaded PDF and TXT files are parsed locally in your browser to extract text, and only the extracted text needed for analysis or Q&A is sent securely through FinePrint's server endpoint to Gemini. Saved analysis reports and metadata are stored locally in your browser (localStorage), without persisting raw document contents unnecessarily.",
      disclaimerBox:
        'FinePrint is an informational assistant designed to clarify complex wording. It does not certify any agreement as legally safe or unsafe and is not a substitute for professional legal counsel.',
      storageTitle: 'Local Storage & Reset',
      storageCountText: (docs, history) =>
        `Currently storing ${docs} document(s) and ${history} history entry(ies) locally.`,
      clearDataBtn: 'Clear local application data',
      confirmPrompt:
        'Remove all locally stored documents, chat threads, and analysis history? This cannot be undone.',
      cancelBtn: 'Cancel',
      confirmClearBtn: 'Confirm Clear Data',
    },
  },
  hi: {
    common: {
      appName: 'FinePrint',
      tagline: 'समझें कि आप किस बात पर सहमति दे रहे हैं।',
      informationalDisclaimer:
        'समझें कि आप किस बात पर सहमति दे रहे हैं। यह केवल सामान्य जानकारी के लिए है, कानूनी सलाह नहीं है।',
      newAnalysis: 'नया विश्लेषण',
      open: 'खोलें',
      viewAll: 'सभी देखें',
      unknownDate: 'अज्ञात तिथि',
      pageLabel: (page) => `पृष्ठ ${page}`,
      pagesLabel: (count) => `${count} पृष्ठ`,
    },
    nav: {
      overview: 'अवलोकन',
      analyze: 'दस्तावेज़ विश्लेषण',
      documents: 'मेरे दस्तावेज़',
      history: 'विश्लेषण इतिहास',
      howItWorks: 'यह कैसे काम करता है',
      settings: 'सेटिंग्स',
      analysisReport: 'विश्लेषण रिपोर्ट',
      collapseSidebar: 'साइडबार छोटा करें',
      expandSidebar: 'साइडबार बड़ा करें',
      openMenu: 'नेविगेशन मेनू खोलें',
      closeMenu: 'नेविगेशन मेनू बंद करें',
      homeAria: 'FinePrint होम',
    },
    languageSwitcher: {
      label: 'भाषा',
      english: 'English',
      hindi: 'हिंदी',
    },
    categories: {
      [DocumentCategory.RentalAgreement]: 'किराया समझौता',
      [DocumentCategory.TermsAndConditions]: 'नियम एवं शर्तें',
      [DocumentCategory.PrivacyPolicy]: 'गोपनीयता नीति',
      [DocumentCategory.SubscriptionAgreement]: 'सब्सक्रिप्शन समझौता',
      [DocumentCategory.EmploymentAgreement]: 'रोज़गार अनुबंध',
      [DocumentCategory.WarrantyPolicy]: 'वारंटी नीति',
    },
    severities: {
      [SeverityLevel.HighAttention]: 'विशेष ध्यान दें',
      [SeverityLevel.ReviewCarefully]: 'सावधानी से जांचें',
      [SeverityLevel.Informational]: 'जानकारी के लिए',
    },
    overview: {
      welcomeHeading: 'FinePrint में आपका स्वागत है',
      welcomeSubtitle: 'हस्ताक्षर करने से पहले हर विवरण को समझें।',
      heroHeading: 'हर बारीकी मायने रखती है। हम उसे आपके लिए खोजेंगे।',
      heroDescription:
        'किराए के समझौते, सब्सक्रिप्शन शर्तें, गोपनीयता नीतियाँ या रोज़गार अनुबंध अपलोड करें और महत्वपूर्ण धाराएँ, छिपे शुल्क, नवीनीकरण समय-सीमा और संभावित जोखिम सरल हिंदी में समझें।',
      uploadDocumentBtn: 'दस्तावेज़ अपलोड करें',
      trySampleLeaseBtn: 'नमूना समझौता देखें',
      heroFallbackTitle: 'नियम व नीति जाँच',
      heroFallbackDesc: 'समझौतों और शर्तों का सरल और स्पष्ट सारांश।',
      statDocumentsAnalyzed: 'विश्लेषित दस्तावेज़',
      statDocumentsAnalyzedDesc: 'आपकी अपलोड की गई PDF और TXT फ़ाइलों से पूर्ण विश्लेषण',
      statConcernsIdentified: 'संभावित चिंताएँ पहचानी गईं',
      statConcernsIdentifiedDesc:
        'आपकी फ़ाइलों में विशेष ध्यान और सावधानी वाले मुख्य बिंदु',
      statDocumentsReviewed: 'समीक्षित दस्तावेज़',
      statDocumentsReviewedDesc: 'आपके स्थानीय कार्यक्षेत्र में खोले गए कुल दस्तावेज़',
      sampleSectionTitle: 'नमूना उदाहरण देखें',
      sampleSectionSubtitle:
        'अपना दस्तावेज़ अपलोड करने से पहले देखें कि FinePrint मुख्य बिंदुओं को कैसे व्यवस्थित करता है।',
      samplePreviewBadge: 'नमूना पूर्वावलोकन',
      inspectSampleBtn: 'नमूना देखें',
      recentDocumentsTitle: 'हाल के दस्तावेज़',
      noDocumentsTitle: 'अभी कोई दस्तावेज़ अपलोड नहीं किया गया है',
      noDocumentsDesc:
        'विश्लेषण शुरू करने और अपनी लाइब्रेरी में सहेजने के लिए PDF या TXT फ़ाइल अपलोड करें।',
      uploadFirstDocBtn: 'पहला दस्तावेज़ अपलोड करें',
    },
    analyze: {
      pageTitle: 'दस्तावेज़ विश्लेषण',
      pageSubtitle:
        'सरल हिंदी में मुख्य धाराएँ, शुल्क, समय-सीमा और ज़िम्मेदारियाँ समझने के लिए कोई अनुबंध, नीति या समझौता (.pdf या .txt, अधिकतम 10 MB) अपलोड करें।',
      step1Title: '1. दस्तावेज़ की श्रेणी चुनें',
      step1Subtitle:
        'विश्लेषण से पहले FinePrint को सही संदर्भ देने के लिए दस्तावेज़ का प्रकार चुनें।',
      step2Title: '2. अपना दस्तावेज़ अपलोड करें',
      step2Subtitle:
        'स्वीकृत प्रारूप: PDF (.pdf) और सादा टेक्स्ट (.txt) · अधिकतम फ़ाइल आकार: 10 MB।',
      dropzoneTitle: 'अपना दस्तावेज़ यहाँ खींचें और छोड़ें',
      dropzoneSubtitle: 'या अपने कंप्यूटर से PDF या TXT फ़ाइल चुनने के लिए ब्राउज़ करें',
      browseFilesBtn: 'फ़ाइलें ब्राउज़ करें',
      replaceBtn: 'बदलें',
      removeBtn: 'हटाएँ',
      selectFilePromptError:
        'कृपया विश्लेषण शुरू करने से पहले एक PDF या TXT दस्तावेज़ चुनें।',
      genericAnalyzeError:
        'हम विश्लेषण पूरा नहीं कर सके। कृपया पुनः प्रयास करें।',
      localExtractionNote:
        'सुरक्षित विश्लेषण से पहले टेक्स्ट आपके ब्राउज़र में ही स्थानीय रूप से निकाला जाता है।',
      analyzeBtn: 'दस्तावेज़ का विश्लेषण करें',
      analyzingBtn: 'विश्लेषण हो रहा है...',
      stages: {
        reading: 'आपका दस्तावेज़ पढ़ा जा रहा है...',
        analyzing: 'महत्वपूर्ण धाराएँ और शर्तें खोजी जा रही हैं...',
        preparing: 'आपकी FinePrint रिपोर्ट तैयार की जा रही है...',
      },
      sampleSectionTitle: 'नमूना दस्तावेज़ के साथ जांचें',
      sampleSectionSubtitle:
        'बिना अपनी व्यक्तिगत फ़ाइल अपलोड किए, स्पष्ट रूप से चिह्नित नमूना दस्तावेज़ों के ज़रिए विश्लेषण डैशबोर्ड और Ask FinePrint का उपयोग करके देखें।',
      sampleTag: 'नमूना',
      openSampleBtn: 'नमूना विश्लेषण खोलें',
    },
    errors: {
      unsupportedFileType:
        'असमर्थित फ़ाइल प्रकार। कृपया PDF या TXT दस्तावेज़ अपलोड करें।',
      unreadableText:
        'हम इस दस्तावेज़ से पढ़ने योग्य टेक्स्ट नहीं निकाल सके। कृपया कोई अन्य PDF या TXT फ़ाइल आज़माएँ।',
      fileSizeExceeded: (fileName, sizeLabel) =>
        `"${fileName}" (${sizeLabel}) 10 MB की अधिकतम सीमा से अधिक है। कृपया कोई छोटी PDF या TXT फ़ाइल चुनें।`,
      networkAnalyzeError:
        'विश्लेषण सेवा से संपर्क नहीं हो सका। कृपया अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।',
      malformedAnalysisError:
        'हम विश्लेषण पूरा नहीं कर सके। कृपया पुनः प्रयास करें।',
      networkAskError:
        'अभी Ask FinePrint से संपर्क नहीं हो पा रहा है। कृपया पुनः प्रयास करें।',
      genericAskError:
        'हम आपके प्रश्न का उत्तर पूरा नहीं कर सके। कृपया पुनः प्रयास करें।',
      missingDocTextForAsk:
        'पिछले सत्र के इस दस्तावेज़ का पूरा टेक्स्ट अब ब्राउज़र मेमोरी में उपलब्ध नहीं है। पूरे टेक्स्ट पर नए प्रश्न पूछने के लिए कृपया दस्तावेज़ को फिर से अपलोड करें।',
      notFoundInDocument: 'मुझे इस दस्तावेज़ में यह जानकारी नहीं मिली।',
    },
    analysisDashboard: {
      backToDocuments: 'मेरे दस्तावेज़ पर वापस जाएँ',
      backToOverview: 'अवलोकन पर वापस जाएँ',
      analyzedOn: (date) => `विश्लेषण तिथि: ${date}`,
      sampleDemonstrationBadge: 'नमूना प्रदर्शन',
      geminiCompleteBadge: 'Gemini विश्लेषण पूर्ण',
      analyzeAnotherBtn: 'अन्य दस्तावेज़ का विश्लेषण करें',
      sampleBannerTitle: 'नमूना प्रदर्शन:',
      sampleBannerBody:
        'आप FinePrint के लेआउट और गंभीरता स्तरों को समझने के लिए एक नमूना दस्तावेज़ देख रहे हैं। अपनी फ़ाइल का वास्तविक विश्लेषण करने के लिए PDF या TXT दस्तावेज़ अपलोड करें।',
      documentOverviewTitle: 'दस्तावेज़ अवलोकन',
      findingsCount: (count) => `${count} मुख्य बिंदु मिले`,
      detectedDocTypeLabel: 'पहचाना गया दस्तावेज़ प्रकार:',
      importantClausesTitle: 'महत्वपूर्ण धाराएँ',
      importantClausesEmpty:
        'नीचे दिए गए विशेष अनुभागों के अलावा कोई अन्य सामान्य महत्वपूर्ण धारा नहीं मिली।',
      feesTitle: 'शुल्क और अतिरिक्त चार्ज',
      feesEmpty: 'इस दस्तावेज़ में कोई विशेष शुल्क या अतिरिक्त चार्ज नहीं मिला।',
      cancellationTitle: 'रद्दीकरण और रिफंड शर्तें',
      cancellationEmpty:
        'इस दस्तावेज़ में रद्दीकरण या रिफंड से संबंधित कोई शर्त नहीं मिली।',
      renewalsTitle: 'नवीनीकरण और समय-सीमा',
      renewalsEmpty:
        'इस दस्तावेज़ में नवीनीकरण या सूचना समय-सीमा की कोई शर्त नहीं मिली।',
      privacyTitle: 'गोपनीयता और डेटा साझाकरण',
      privacyEmpty:
        'इस दस्तावेज़ में गोपनीयता या डेटा साझा करने से जुड़ा कोई प्रावधान नहीं मिला।',
      concernsTitle: 'संभावित चिंताजनक बिंदु',
      concernsEmpty:
        'इस दस्तावेज़ में कोई उच्च चिंता या जोखिम वाली धारा चिह्नित नहीं हुई।',
      itemsCount: (count) => `${count} बिंदु`,
      obligationsTitle: 'उपयोगकर्ता की ज़िम्मेदारियाँ',
      obligationsEmpty:
        'इस दस्तावेज़ में उपयोगकर्ता के लिए कोई स्पष्ट दायित्व या अनिवार्य कार्य सूचीबद्ध नहीं है।',
      questionsTitle: 'स्वीकार करने से पहले विचार करने योग्य प्रश्न',
      supportingExcerptLabel: 'मूल दस्तावेज़ अंश',
      disclaimerTitle: 'गंभीरता मार्गदर्शिका और अस्वीकरण',
      highAttentionDesc: 'आर्थिक जुर्माना, सख्त समय-सीमा या बड़े दायित्व।',
      reviewCarefullyDesc: 'शर्तों से जुड़े नियम जिन्हें हस्ताक्षर से पहले जांचना चाहिए।',
      informationalDesc: 'स्पष्टता के लिए समझाए गए सामान्य नियम।',
      disclaimerBody:
        'FinePrint एक जानकारी देने वाला सहायक है, जिसे दस्तावेज़ की भाषा को सरल शब्दों में समझाने के लिए बनाया गया है। यह नहीं बताता कि कोई दस्तावेज़ कानूनी रूप से सुरक्षित है या असुरक्षित, और यह कानूनी सलाह का विकल्प नहीं है।',
      analyzedLanguageNote: (langLabel) =>
        `यह रिपोर्ट मूल रूप से ${langLabel} में तैयार की गई थी। अनुवादित विवरण देखने के लिए आप कभी भी भाषा बदल सकते हैं।`,
      translatingReport: 'सभी विवरणों का हिंदी में अनुवाद किया जा रहा है...',
      translationError:
        'अभी मौजूदा विवरणों का हिंदी में अनुवाद नहीं हो सका। कृपया पुनः प्रयास करें।',
      justAnalyzedBanner:
        'विश्लेषण सफलतापूर्वक पूरा हुआ। नीचे हस्ताक्षर तैयारी स्कोर, मुख्य बिंदु और धाराओं का विवरण देखें।',
      dismissNotification: 'सूचना बंद करें',
      executiveSummaryLabel: 'मुख्य सारांश',
      finePrintInterpretationLabel: 'FinePrint व्याख्या',
      totalFindingsMetric: 'कुल निष्कर्ष',
      highAttentionMetric: 'विशेष ध्यान',
      reviewCarefullyMetric: 'सावधानी से जांचें',
      openQuestionsMetric: 'मुख्य प्रश्न',
      jumpToSectionLabel: 'अनुभाग',
      listenToSummaryBtn: 'सारांश सुनें',
      generatingAudioBtn: 'ऑडियो तैयार हो रहा है...',
      playSummaryBtn: 'सारांश चलाएँ',
      playingSummaryBtn: 'सारांश चल रहा है',
      pauseAudioBtn: 'रोकें',
      voiceNotConfiguredError: 'वॉइस सारांश अभी कॉन्फ़िगर नहीं किया गया है।',
      voiceGenerateError: 'वॉइस सारांश तैयार नहीं किया जा सका। कृपया पुनः प्रयास करें।',
    },
    askFinePrint: {
      title: 'FinePrint से पूछें',
      sampleSubtitle: 'इस नमूना दस्तावेज़ पर आधारित प्रश्नोत्तर पूर्वावलोकन',
      realSubtitle: 'उत्तर पूरी तरह आपके अपलोड किए गए दस्तावेज़ पर आधारित हैं',
      exampleQuestionsLabel: 'उदाहरण प्रश्न',
      exampleQuestions: [
        'क्या इस समझौते में कोई अतिरिक्त शुल्क है?',
        'मैं यह एग्रीमेंट कब रद्द कर सकता हूँ?',
        'यह अनुबंध कब नवीनीकृत होता है?',
        'समय से पहले समाप्त करने पर क्या होता है?',
        'क्या मेरी निजी जानकारी किसी दूसरी कंपनी के साथ साझा की जाएगी?',
      ],
      emptyTitle: 'इस दस्तावेज़ के बारे में कोई प्रश्न पूछें',
      emptySubtitle: 'ऊपर दिए गए उदाहरण प्रश्नों में से चुनें या नीचे अपना प्रश्न लिखें।',
      youLabel: 'आप',
      sampleAssistantLabel: 'FinePrint · नमूना प्रश्नोत्तर',
      realAssistantLabel: 'FinePrint · दस्तावेज़ प्रश्नोत्तर',
      checkingDocument: 'आपके दस्तावेज़ की जांच की जा रही है...',
      inputLabel: 'इस दस्तावेज़ के बारे में प्रश्न पूछें',
      inputPlaceholder: 'शुल्क, रद्दीकरण या गोपनीयता के बारे में पूछें...',
      sendAriaLabel: 'प्रश्न भेजें',
      genericError:
        'अभी हम आपके प्रश्न का उत्तर नहीं दे सके। कृपया पुनः प्रयास करें।',
    },
    myDocuments: {
      pageTitle: 'मेरे दस्तावेज़',
      pageSubtitle:
        'आपके कार्यक्षेत्र में सहेजे गए विश्लेषित समझौते, नीतियाँ और रिपोर्ट।',
      uploadBtn: 'दस्तावेज़ अपलोड करें',
      searchPlaceholder: 'फ़ाइल नाम या दस्तावेज़ प्रकार से खोजें...',
      searchAria: 'दस्तावेज़ खोजें',
      filterAria: 'श्रेणी के अनुसार फ़िल्टर करें',
      allCategories: 'सभी श्रेणियाँ',
      emptyTitle: 'आपकी दस्तावेज़ लाइब्रेरी खाली है',
      emptyDesc:
        'विश्लेषित PDF और TXT दस्तावेज़ यहाँ उनके प्रकार, विश्लेषण तिथि, पाए गए बिंदुओं की संख्या और सहेजी गई रिपोर्ट के साथ दिखाई देंगे।',
      emptyActionBtn: 'अपना पहला दस्तावेज़ विश्लेषित करें',
      noMatchesText: 'आपकी खोज से कोई दस्तावेज़ मेल नहीं खाता',
      clearFiltersBtn: 'फ़िल्टर हटाएँ',
      colFilename: 'फ़ाइल नाम',
      colDocType: 'दस्तावेज़ प्रकार',
      colStatus: 'स्थिति',
      colDateAnalyzed: 'विश्लेषण तिथि',
      colFindings: 'निष्कर्ष',
      colActions: 'कार्रवाई',
      statusLabels: {
        [AnalysisStatus.SamplePreview]: 'नमूना पूर्वावलोकन',
        [AnalysisStatus.Analyzed]: 'विश्लेषण पूर्ण',
      },
      openAnalysisBtn: 'विश्लेषण खोलें',
      deleteBtn: 'हटाएँ',
    },
    history: {
      pageTitle: 'विश्लेषण इतिहास',
      pageSubtitle: 'FinePrint में पूर्ण किए गए दस्तावेज़ विश्लेषणों का क्रमिक रिकॉर्ड।',
      emptyTitle: 'अभी कोई विश्लेषण इतिहास नहीं है',
      emptyDesc:
        'जब आप कोई दस्तावेज़ अपलोड करके उसका विश्लेषण करेंगे, तो उसका विवरण यहाँ स्वतः दर्ज हो जाएगा।',
      emptyActionBtn: 'नया विश्लेषण शुरू करें',
      statusAnalyzed: 'विश्लेषण पूर्ण',
      statusSample: 'नमूना पूर्वावलोकन',
      entrySummary: (findingsCount, concernsCount) =>
        `${findingsCount} बिंदु निकाले गए · ${concernsCount} पर ध्यान देने की आवश्यकता`,
      openReportBtn: 'रिपोर्ट खोलें',
    },
    howItWorks: {
      pageTitle: 'यह कैसे काम करता है',
      pageSubtitle:
        'कठिन अनुबंध भाषा को स्पष्ट और सरल जानकारी में बदलने के तीन आसान चरण।',
      steps: [
        {
          number: '01.',
          title: 'अपना दस्तावेज़ अपलोड करें।',
          description:
            'PDF या सादा टेक्स्ट फ़ाइल खींचकर छोड़ें या ब्राउज़ करके चुनें—जैसे किराया समझौता, सॉफ़्टवेयर सब्सक्रिप्शन, गोपनीयता नीति, रोज़गार अनुबंध या वारंटी दस्तावेज़।',
        },
        {
          number: '02.',
          title: 'AI महत्वपूर्ण धाराओं की जांच करता है।',
          description:
            'FinePrint दस्तावेज़ को मुख्य क्षेत्रों में व्यवस्थित करता है: अवलोकन, महत्वपूर्ण धाराएँ, छिपे शुल्क, रद्दीकरण नियम, नवीनीकरण समय-सीमा, गोपनीयता शर्तें और संभावित जोखिम।',
        },
        {
          number: '03.',
          title: 'सरल भाषा में पूरा दस्तावेज़ समझें।',
          description:
            'हर मुख्य बिंदु में मूल दस्तावेज़ के सटीक अंश के साथ आसान भाषा में व्याख्या, पृष्ठ संख्या और FinePrint से सीधे सवाल पूछने की सुविधा मिलती है।',
        },
      ],
      supportedTitle: 'समर्थित सामान्य दस्तावेज़ श्रेणियाँ',
      importantNotePrefix: 'महत्वपूर्ण सूचना:',
      importantNoteBody:
        'FinePrint एक जानकारी देने वाला सहायक है, जिसे दस्तावेज़ की सामान्य शर्तों को समझाने के लिए बनाया गया है। यह तय नहीं करता कि कोई अनुबंध कानूनी रूप से सुरक्षित है या असुरक्षित, और यह किसी योग्य वकील की सलाह का विकल्प नहीं है।',
      ctaBtn: 'दस्तावेज़ विश्लेषण आज़माएँ',
    },
    settings: {
      pageTitle: 'सेटिंग्स',
      pageSubtitle:
        'एप्लिकेशन विवरण, गोपनीयता नीतियाँ और स्थानीय ब्राउज़र डेटा नियंत्रण।',
      clearedBanner:
        'स्थानीय एप्लिकेशन दस्तावेज़ और विश्लेषण इतिहास हटा दिए गए हैं।',
      appInfoTitle: 'एप्लिकेशन जानकारी',
      appLabel: 'एप्लिकेशन',
      taglineLabel: 'टैगलाइन',
      formatsLabel: 'समर्थित फ़ाइल प्रारूप',
      formatsValue: 'PDF (.pdf), सादा टेक्स्ट (.txt) · अधिकतम 10 MB',
      pipelineLabel: 'AI विश्लेषण प्रणाली',
      pipelineValue: 'सर्वर-साइड Gemini API के माध्यम से सक्रिय',
      privacyTitle: 'गोपनीयता और डेटा सुरक्षा',
      privacyBody:
        'अपलोड की गई PDF और TXT फ़ाइलों से टेक्स्ट आपके ब्राउज़र में ही स्थानीय रूप से निकाला जाता है, और केवल विश्लेषण या प्रश्नोत्तर के लिए आवश्यक टेक्स्ट सुरक्षित रूप से FinePrint के सर्वर के ज़रिए Gemini को भेजा जाता है। सहेजी गई रिपोर्ट और विवरण आपके ब्राउज़र (localStorage) में स्थानीय रूप से संग्रहीत होते हैं।',
      disclaimerBox:
        'FinePrint जटिल शब्दों को सरल बनाने वाला एक जानकारी सहायक है। यह किसी समझौते को कानूनी रूप से सुरक्षित या असुरक्षित घोषित नहीं करता और पेशेवर कानूनी सलाह का विकल्प नहीं है।',
      storageTitle: 'स्थानीय संग्रहण और रीसेट',
      storageCountText: (docs, history) =>
        `वर्तमान में स्थानीय रूप से ${docs} दस्तावेज़ और ${history} इतिहास प्रविष्टि(याँ) सहेजी गई हैं।`,
      clearDataBtn: 'स्थानीय एप्लिकेशन डेटा साफ़ करें',
      confirmPrompt:
        'क्या आप स्थानीय रूप से सहेजे गए सभी दस्तावेज़, चैट और विश्लेषण इतिहास हटाना चाहते हैं? इसे वापस नहीं लाया जा सकता।',
      cancelBtn: 'रद्द करें',
      confirmClearBtn: 'डेटा साफ़ करने की पुष्टि करें',
    },
  },
};

export function getTranslations(language: AppLanguage): Translations {
  return TRANSLATIONS[language] ?? TRANSLATIONS.en;
}

export function getCategoryLabel(
  category: DocumentCategory,
  language: AppLanguage
): string {
  return getTranslations(language).categories[category] ?? category;
}

export function getSeverityLabel(
  severity: SeverityLevel,
  language: AppLanguage
): string {
  return getTranslations(language).severities[severity] ?? severity;
}

export function formatLocalizedDate(
  isoString: string,
  language: AppLanguage
): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return getTranslations(language).common.unknownDate;
  }
  return date.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
