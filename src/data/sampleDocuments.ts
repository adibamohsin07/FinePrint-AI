import {
  AnalysisStatus,
  AppLanguage,
  ClauseFinding,
  DocumentAnalysis,
  DocumentCategory,
  DocumentRecord,
  SampleQAEntry,
  SeverityLevel,
} from '../types/document';

export interface SampleDocumentTemplate {
  id: string;
  name: string;
  category: DocumentCategory;
  shortDescription: string;
  fileSizeBytes: number;
  pageCount: number;
  analysis: NonNullable<DocumentRecord['analysis']>;
  sampleQA: SampleQAEntry[];
}

export const SAMPLE_DOCUMENTS: SampleDocumentTemplate[] = [
  {
    id: 'sample-rental-agreement',
    name: 'Oakwood_Residential_Lease_Sample.pdf',
    category: DocumentCategory.RentalAgreement,
    shortDescription:
      '12-month apartment lease with auto-renewal notice, subletting restrictions, and move-out deductions.',
    fileSizeBytes: 248320,
    pageCount: 8,
    analysis: {
      documentType: 'Residential Lease Agreement',
      summary:
        'This 12-month residential lease establishes a $2,150/month rent schedule, a refundable $2,150 security deposit, and strict maintenance and notice rules. Key clauses include a 60-day non-renewal deadline, mandatory move-out cleaning deductions, and a two-month early break fee.',
      importantClauses: [
        {
          id: 'rent-imp-1',
          title: 'Joint and Several Liability for Co-Tenants',
          severity: SeverityLevel.ReviewCarefully,
          explanation:
            'If you share this apartment with roommates and one roommate stops paying their share, the landlord can ask you to pay 100% of the monthly rent and damages.',
          excerpt:
            'Each Tenant signing this Agreement is jointly and severally liable for the full monthly rent and any damages to the Premises, regardless of individual roommate arrangements.',
          page: 2,
          sourceLabel: 'Section 3.1',
        },
        {
          id: 'rent-imp-2',
          title: 'Landlord Entry Notice Requirement',
          severity: SeverityLevel.Informational,
          explanation:
            'The landlord must give you at least 24 hours advance notice before entering the apartment for routine inspections or repairs.',
          excerpt:
            'Landlord may enter the Premises during reasonable hours upon providing at least twenty-four (24) hours advance written or electronic notice for inspections or repairs.',
          page: 5,
          sourceLabel: 'Section 11.4',
        },
      ],
      fees: [
        {
          id: 'rent-fee-1',
          title: 'Mandatory Professional Cleaning & Carpet Deduction',
          severity: SeverityLevel.HighAttention,
          explanation:
            'Even if you leave the apartment spotless, $425 ($275 cleaning + $150 carpet sanitization) is automatically deducted from your security deposit upon move-out.',
          excerpt:
            'Upon vacating, a non-negotiable $275 turnover cleaning fee and $150 carpet sanitization charge shall be deducted from the Security Deposit regardless of condition.',
          page: 3,
          sourceLabel: 'Section 6.3',
        },
        {
          id: 'rent-fee-2',
          title: 'Late Rent Grace Period & Daily Fee',
          severity: SeverityLevel.ReviewCarefully,
          explanation:
            'You have a 3-day grace period each month. Starting on day 4, you incur an immediate $75 late charge plus $15 for every additional day rent remains unpaid.',
          excerpt:
            'Rent received after 5:00 PM on the 3rd day of the month incurs an initial $75 late charge plus $15 for each additional day unpaid.',
          page: 2,
          sourceLabel: 'Section 4.2',
        },
      ],
      cancellation: [
        {
          id: 'rent-cancel-1',
          title: 'Early Lease Break Fee (Two Months Rent)',
          severity: SeverityLevel.HighAttention,
          explanation:
            'Ending the lease before the 12-month term expires requires 45 days written notice and an early termination fee equal to two months of rent ($4,300).',
          excerpt:
            'Tenant may terminate this fixed-term Lease prior to expiration only upon 45 days written notice and payment of an early termination fee equal to two (2) months of base rent ($4,300).',
          page: 7,
          sourceLabel: 'Section 14.1',
        },
      ],
      renewals: [
        {
          id: 'rent-renew-1',
          title: '60-Day Non-Renewal Notice Window',
          severity: SeverityLevel.HighAttention,
          explanation:
            'If you do not send written notice at least 60 days before the lease ends, the lease automatically converts to month-to-month at 115% of current rent ($2,472.50/month).',
          excerpt:
            'Unless Tenant delivers written notice of non-renewal at least sixty (60) calendar days before the Lease End Date, this Lease automatically converts to a month-to-month tenancy at 115% of the current monthly rent.',
          page: 1,
          sourceLabel: 'Section 2.4',
        },
      ],
      privacy: [
        {
          id: 'rent-priv-1',
          title: 'Credit Bureau & Resident Portal Data Sharing',
          severity: SeverityLevel.Informational,
          explanation:
            'Your rent payment history may be reported to consumer credit bureaus, and online rent payments are processed through a third-party resident portal provider.',
          excerpt:
            'Management may share payment history with consumer credit reporting agencies and use third-party resident portal processors for ACH payments.',
          page: 8,
          sourceLabel: 'Section 16.2',
        },
      ],
      risks: [
        {
          id: 'rent-risk-1',
          title: 'Unilateral Rule Changes With 15 Days Notice',
          severity: SeverityLevel.ReviewCarefully,
          explanation:
            'Property management can modify building rules covering parking, guests, and amenity hours with 15 days posted notice, and those changes become binding.',
          excerpt:
            'Landlord reserves the right to modify Community Rules regarding parking, guest stays, and amenity hours upon fifteen (15) days posted notice, which become binding upon Tenant.',
          page: 6,
          sourceLabel: 'Section 12.1',
        },
      ],
      obligations: [
        {
          id: 'rent-obl-1',
          title: 'Written Notice Before Move-Out & Timely Monthly Rent',
          severity: SeverityLevel.Informational,
          explanation:
            'You must pay $2,150 by the 3rd of each month and send written non-renewal notice at least 60 days before your lease end date.',
          excerpt:
            'Tenant agrees to remit base monthly rent on or before the first day of each calendar month and deliver written notice sixty (60) days prior to lease expiration.',
          page: 1,
          sourceLabel: 'Sections 2.4 & 4.1',
        },
      ],
      questionsToConsider: [
        'Can the non-negotiable $425 move-out cleaning deduction be removed or tied only to actual damage beyond normal wear and tear?',
        'Have you set a calendar reminder at least 65 days before the lease end date to avoid the automatic 15% month-to-month increase?',
        'If you are living with roommates, how will you handle rent coverage if someone moves out mid-lease?',
      ],
    },
    sampleQA: [
      {
        question: 'Can I cancel this agreement?',
        keywords: ['cancel', 'terminate', 'break', 'leave', 'exit', 'रद्द', 'समाप्त', 'तोड़'],
        answer:
          'Sample Reference (Page 7): You can end the lease early only by giving 45 days written notice and paying an early termination fee equal to two months of rent ($4,300). At the end of the 12-month term, you must deliver written non-renewal notice at least 60 calendar days before the end date.',
      },
      {
        question: 'Are there any additional charges?',
        keywords: ['charge', 'fee', 'cost', 'extra', 'hidden', 'deposit', 'शुल्क', 'चार्ज', 'अतिरिक्त', 'जुर्माना'],
        answer:
          'Sample Reference (Pages 2–3): Yes. There is an automatic $275 turnover cleaning fee and $150 carpet sanitization charge ($425 total) deducted from the security deposit at move-out, plus a $75 initial late fee and $15/day if rent is paid after the 3rd of the month.',
      },
      {
        question: 'What happens if I terminate early?',
        keywords: ['early', 'before', 'move out', 'penalty', 'जल्दी', 'पहले'],
        answer:
          'Sample Reference (Page 7): Terminating before the 12-month expiration requires 45 days written notice and an early termination fee of $4,300 (two months of base rent).',
      },
      {
        question: 'Does this document mention sharing my personal data?',
        keywords: ['privacy', 'information', 'data', 'credit', 'personal', 'share', 'निजी', 'जानकारी', 'डेटा', 'साझा', 'गोपनीयता'],
        answer:
          'Sample Reference (Page 8): Yes. Management may share your rent payment history with consumer credit reporting agencies and routes online ACH payments through a third-party resident portal processor.',
      },
    ],
  },
  {
    id: 'sample-subscription-agreement',
    name: 'CloudSuite_Annual_Subscription_Terms.txt',
    category: DocumentCategory.SubscriptionAgreement,
    shortDescription:
      'Annual SaaS plan with automatic renewal, seat overage billing, and arbitration clause.',
    fileSizeBytes: 18432,
    pageCount: 4,
    analysis: {
      documentType: 'Annual Software Subscription Agreement',
      summary:
        'This annual software license ($480/year upfront) auto-renews unless canceled 14 days prior, offers no refunds after 7 days, and immediately bills your card for added Editor seats.',
      importantClauses: [
        {
          id: 'sub-imp-1',
          title: 'Binding Arbitration & Class Action Waiver',
          severity: SeverityLevel.HighAttention,
          explanation:
            'Disputes must be handled through private individual arbitration rather than regular court or class action lawsuits.',
          excerpt:
            'Any dispute arising out of this Agreement shall be resolved exclusively through final and binding individual arbitration, and Customer waives any right to participate in a class action lawsuit.',
          page: 4,
        },
      ],
      fees: [
        {
          id: 'sub-fee-1',
          title: 'Automatic Pro-Rated Seat Expansion Billing',
          severity: SeverityLevel.ReviewCarefully,
          explanation:
            'Inviting a teammate with Editor permissions immediately charges $24/month per added seat to your payment method on file.',
          excerpt:
            'Inviting any collaborator with Editor permissions automatically adds a paid seat at the prevailing list rate ($24/month) billed immediately to the card on file.',
          page: 2,
        },
      ],
      cancellation: [
        {
          id: 'sub-cancel-1',
          title: 'No Mid-Year Refunds After 7-Day Window',
          severity: SeverityLevel.HighAttention,
          explanation:
            'After 7 calendar days from purchase, annual subscriptions are non-refundable. Canceling only stops next year’s renewal.',
          excerpt:
            'Annual subscriptions are non-refundable after seven (7) calendar days from initial purchase. Canceling stops the next renewal but does not refund remaining months.',
          page: 2,
        },
      ],
      renewals: [
        {
          id: 'sub-renew-1',
          title: 'Auto-Renewal With 14-Day Cutoff',
          severity: SeverityLevel.HighAttention,
          explanation:
            'Your subscription automatically renews each year at current list prices unless you cancel at least 14 days before your renewal date.',
          excerpt:
            'Subscription automatically renews for successive one-year terms at then-current list pricing unless canceled via Billing Settings at least fourteen (14) days before the renewal date.',
          page: 2,
        },
      ],
      privacy: [
        {
          id: 'sub-priv-1',
          title: 'Aggregated Telemetry & Product Analytics',
          severity: SeverityLevel.Informational,
          explanation:
            'The provider collects anonymized feature usage telemetry to improve performance and reliability.',
          excerpt:
            'Provider may collect anonymized usage telemetry and feature interaction metrics to improve product performance and reliability.',
          page: 3,
        },
      ],
      risks: [
        {
          id: 'sub-risk-1',
          title: '30-Day Data Deletion After Expiration',
          severity: SeverityLevel.ReviewCarefully,
          explanation:
            'Workspace files may be permanently deleted 30 days after expiration or termination without recovery options.',
          excerpt:
            'Thirty (30) days following subscription expiration or termination, Customer workspace files may be permanently purged without recovery options.',
          page: 3,
        },
      ],
      obligations: [
        {
          id: 'sub-obl-1',
          title: 'Manage Team Permissions & Export Data Before Cancellation',
          severity: SeverityLevel.Informational,
          explanation:
            'You are responsible for controlling who can invite paid Editors and exporting workspace files within 30 days if the plan ends.',
          excerpt:
            'Customer is responsible for all seat additions authorized by Workspace Admins and for exporting Customer files prior to the thirty (30) day post-termination purge.',
          page: 3,
        },
      ],
      questionsToConsider: [
        'Who on your team has permission to invite paid Editors without billing confirmation?',
        'Have you set a reminder at least 15 days before the annual renewal date?',
      ],
    },
    sampleQA: [
      {
        question: 'Can I cancel this agreement?',
        keywords: ['cancel', 'refund', 'stop', 'renew', 'रद्द', 'नवीनीकृत', 'रिफंड'],
        answer:
          'Sample Reference (Page 2): Yes, via Billing Settings at least 14 days before your renewal date. Refunds are only granted within the first 7 calendar days.',
      },
      {
        question: 'Are there any additional charges?',
        keywords: ['charge', 'fee', 'seat', 'extra', 'price', 'शुल्क', 'अतिरिक्त', 'चार्ज'],
        answer:
          'Sample Reference (Page 2): Inviting any collaborator with Editor permissions immediately charges $24/month per added seat to your card on file.',
      },
      {
        question: 'What happens if I terminate early?',
        keywords: ['early', 'terminate', 'data', 'export', 'समाप्त', 'पहले'],
        answer:
          'Sample Reference (Pages 2–3): Ending early stops future renewal without refunding unused months after day 7, and workspace files may be permanently purged 30 days after expiration.',
      },
      {
        question: 'Does this document mention sharing my personal data?',
        keywords: ['privacy', 'information', 'data', 'telemetry', 'share', 'निजी', 'जानकारी', 'डेटा', 'साझा'],
        answer:
          'Sample Reference (Page 3): The provider collects anonymized usage telemetry and interaction metrics to improve reliability.',
      },
    ],
  },
  {
    id: 'sample-privacy-policy',
    name: 'EverydayPay_Privacy_Policy_Sample.pdf',
    category: DocumentCategory.PrivacyPolicy,
    shortDescription:
      'Consumer fintech privacy notice covering third-party partners, ad targeting, and deletion rights.',
    fileSizeBytes: 156400,
    pageCount: 5,
    analysis: {
      documentType: 'Consumer Financial Privacy Policy',
      summary:
        'This privacy notice explains device, location, and banking token collection, retains transaction logs for 7 years even after account closure, and shares purchase category insights with ad partners unless you opt out.',
      importantClauses: [
        {
          id: 'priv-imp-1',
          title: 'Account & Device Telemetry Collection',
          severity: SeverityLevel.Informational,
          explanation:
            'The service collects identity verification info, linked bank tokens, IP address, device IDs, and approximate location during sign-in.',
          excerpt:
            'We collect identity verification details, linked bank routing tokens, IP address, device identifiers, and approximate geolocation during sign-in.',
          page: 1,
        },
      ],
      fees: [],
      cancellation: [
        {
          id: 'priv-cancel-1',
          title: 'Account Closure vs. Mandatory 7-Year Retention',
          severity: SeverityLevel.ReviewCarefully,
          explanation:
            'Closing your account stops marketing messages, but identity and transaction ledgers remain stored for 7 years under anti-money-laundering laws.',
          excerpt:
            'Closing your account stops active marketing communications, but transaction ledgers and identity records are retained for seven (7) years to comply with anti-money-laundering laws.',
          page: 3,
        },
      ],
      renewals: [
        {
          id: 'priv-renew-1',
          title: '45-Day Response Window for Data Requests',
          severity: SeverityLevel.Informational,
          explanation:
            'Verified data access or deletion requests are fulfilled within 45 days (extendable by another 45 days for complex requests).',
          excerpt:
            'Verified privacy requests will be fulfilled within forty-five (45) days, extendable once by an additional 45 days for complex requests.',
          page: 4,
        },
      ],
      privacy: [
        {
          id: 'priv-share-1',
          title: 'Opt-Out Required for Partner Marketing Sharing',
          severity: SeverityLevel.HighAttention,
          explanation:
            'Purchase category insights and hashed contact identifiers can be shared with affiliate and ad partners by default unless you turn off sharing in Privacy Preferences.',
          excerpt:
            'We may share purchase category insights and hashed contact identifiers with select affiliate and advertising partners unless you opt out via Privacy Preferences.',
          page: 2,
        },
      ],
      risks: [
        {
          id: 'priv-risk-1',
          title: 'Business Transfer Without New Consent',
          severity: SeverityLevel.ReviewCarefully,
          explanation:
            'If the company is acquired or sells assets, your personal data transfers automatically to the new owner.',
          excerpt:
            'In the event of a merger, acquisition, or asset sale, user personal information may be transferred to the acquiring entity as a business asset.',
          page: 3,
        },
      ],
      obligations: [
        {
          id: 'priv-obl-1',
          title: 'Manual Opt-Out in Privacy Preferences',
          severity: SeverityLevel.ReviewCarefully,
          explanation:
            'If you do not want data shared with advertising partners, you must manually opt out inside Privacy Preferences.',
          excerpt:
            'Users wishing to restrict affiliate and advertising partner sharing must submit an opt-out selection within account Privacy Preferences.',
          page: 2,
        },
      ],
      questionsToConsider: [
        'Do you want to turn off partner advertising sharing in Privacy Preferences right after creating an account?',
        'Are you comfortable with historical payment records being retained for 7 years after closing the account?',
      ],
    },
    sampleQA: [
      {
        question: 'Can I cancel this agreement?',
        keywords: ['cancel', 'close', 'delete', 'opt out', 'रद्द', 'खाता', 'बंद'],
        answer:
          'Sample Reference (Page 3): You can close your account at any time to stop active marketing, though financial transaction records are retained for 7 years for regulatory compliance.',
      },
      {
        question: 'Are there any additional charges?',
        keywords: ['charge', 'fee', 'cost', 'शुल्क', 'चार्ज', 'अतिरिक्त'],
        answer: "I couldn't find that information in this document.",
      },
      {
        question: 'What happens if I terminate early?',
        keywords: ['terminate', 'delete', 'retention', 'history', 'समाप्त', 'हटा'],
        answer:
          'Sample Reference (Page 3): When you close your account, active communications stop, but past identity and transaction ledgers remain stored for 7 years under financial regulations.',
      },
      {
        question: 'Does this document mention sharing my personal data?',
        keywords: ['privacy', 'personal', 'information', 'share', 'ads', 'partners', 'data', 'निजी', 'जानकारी', 'डेटा', 'साझा', 'कंपनी'],
        answer:
          'Sample Reference (Page 2): Yes. Purchase category insights and hashed contact identifiers may be shared with affiliate and advertising partners unless you manually opt out via Privacy Preferences.',
      },
    ],
  },
];

interface HindiSampleOverlay {
  shortDescription: string;
  documentType: string;
  summary: string;
  findings: Record<string, { title: string; explanation: string }>;
  questionsToConsider: string[];
  sampleQA: SampleQAEntry[];
}

const HINDI_SAMPLE_OVERLAYS: Record<string, HindiSampleOverlay> = {
  'sample-rental-agreement': {
    shortDescription:
      '12 महीने का अपार्टमेंट किराया समझौता जिसमें ऑटो-रिन्यूअल सूचना, सबलेटिंग पाबंदी और मूव-आउट कटौतियाँ शामिल हैं।',
    documentType: 'आवासीय किराया समझौता',
    summary:
      'यह 12 महीने का आवासीय किराया समझौता $2,150/माह किराया, $2,150 की वापसी योग्य सुरक्षा जमा राशि, और सख्त रखरखाव व सूचना नियम तय करता है। मुख्य बिंदुओं में 60-दिन की नॉन-रिन्यूअल समय-सीमा, अनिवार्य सफाई कटौती और दो महीने का समय-पूर्व रद्दीकरण शुल्क शामिल हैं।',
    findings: {
      'rent-imp-1': {
        title: 'सह-किरायेदारों के लिए संयुक्त और व्यक्तिगत दायित्व',
        explanation:
          'यदि आप यह अपार्टमेंट रूममेट्स के साथ साझा करते हैं और कोई एक रूममेट अपना हिस्सा देना बंद कर दे, तो मकान मालिक आपसे पूरे मासिक किराए और नुकसान की 100% भरपाई मांग सकता है।',
      },
      'rent-imp-2': {
        title: 'मकान मालिक के प्रवेश की पूर्व सूचना आवश्यकता',
        explanation:
          'नियमित निरीक्षण या मरम्मत के लिए अपार्टमेंट में प्रवेश करने से पहले मकान मालिक को आपको कम से कम 24 घंटे पहले सूचना देनी होगी।',
      },
      'rent-fee-1': {
        title: 'अनिवार्य पेशेवर सफाई और कालीन शुल्क कटौती',
        explanation:
          'भले ही आप अपार्टमेंट को पूरी तरह साफ़ छोड़ें, घर खाली करते समय आपकी सुरक्षा जमा राशि से $425 ($275 सफाई + $150 कालीन सैनिटाइज़ेशन) स्वतः काट लिए जाएंगे।',
      },
      'rent-fee-2': {
        title: 'देर से किराया भुगतान की छूट अवधि और दैनिक शुल्क',
        explanation:
          'आपको हर महीने 3 दिन की छूट अवधि मिलती है। चौथे दिन से तुरंत $75 लेट फीस और बकाया रहने तक हर अतिरिक्त दिन के लिए $15 शुल्क लगेगा।',
      },
      'rent-cancel-1': {
        title: 'समय से पहले लीज़ तोड़ने का शुल्क (दो महीने का किराया)',
        explanation:
          '12 महीने की अवधि पूरी होने से पहले लीज़ समाप्त करने के लिए 45 दिन पहले लिखित सूचना देनी होगी और दो महीने के किराए ($4,300) के बराबर शुल्क चुकाना होगा।',
      },
      'rent-renew-1': {
        title: '60-दिन की नॉन-रिन्यूअल सूचना समय-सीमा',
        explanation:
          'यदि आप लीज़ समाप्त होने से कम से कम 60 दिन पहले लिखित सूचना नहीं देते हैं, तो लीज़ अपने आप मौजूदा किराए के 115% ($2,472.50/माह) पर मासिक किरायेदारी में बदल जाएगी।',
      },
      'rent-priv-1': {
        title: 'क्रेडिट ब्यूरो और रेज़िडेंट पोर्टल डेटा साझाकरण',
        explanation:
          'आपके किराया भुगतान का इतिहास कंज्यूमर क्रेडिट ब्यूरो को रिपोर्ट किया जा सकता है, और ऑनलाइन भुगतान थर्ड-पार्टी रेज़िडेंट पोर्टल प्रदाता के माध्यम से संसाधित होते हैं।',
      },
      'rent-risk-1': {
        title: '15 दिन की सूचना पर एकतरफ़ा नियम परिवर्तन',
        explanation:
          'प्रॉपर्टी प्रबंधन 15 दिन की नोटिस के साथ पार्किंग, मेहमानों और सुविधाओं के समय से जुड़े बिल्डिंग नियमों में बदलाव कर सकता है, और वे बदलाव बाध्यकारी होंगे।',
      },
      'rent-obl-1': {
        title: 'समय पर मासिक किराया और खाली करने से पहले लिखित सूचना',
        explanation:
          'आपको हर महीने की 3 तारीख तक $2,150 का भुगतान करना होगा और लीज़ समाप्ति तिथि से कम से कम 60 दिन पहले लिखित सूचना देनी होगी।',
      },
    },
    questionsToConsider: [
      'क्या $425 की अनिवार्य मूव-आउट सफाई कटौती को हटाया जा सकता है या केवल वास्तविक नुकसान से जोड़ा जा सकता है?',
      'क्या आपने 15% स्वतः किराया वृद्धि से बचने के लिए लीज़ समाप्ति तिथि से कम से कम 65 दिन पहले का रिमाइंडर लगाया है?',
      'यदि आप रूममेट्स के साथ रह रहे हैं, तो किसी के बीच में चले जाने पर किराए का भुगतान कैसे संभालेंगे?',
    ],
    sampleQA: [
      {
        question: 'मैं यह एग्रीमेंट कब रद्द कर सकता हूँ?',
        keywords: ['cancel', 'terminate', 'break', 'leave', 'exit', 'रद्द', 'समाप्त', 'तोड़'],
        answer:
          'नमूना संदर्भ (पृष्ठ 7): आप 45 दिन पहले लिखित सूचना देकर और दो महीने के किराए ($4,300) के बराबर समय-पूर्व समाप्ति शुल्क चुकाकर लीज़ को जल्दी समाप्त कर सकते हैं। 12 महीने पूरे होने पर नॉन-रिन्यूअल के लिए कम से कम 60 कैलेंडर दिन पहले लिखित सूचना देना आवश्यक है।',
      },
      {
        question: 'क्या इस समझौते में कोई अतिरिक्त शुल्क है?',
        keywords: ['charge', 'fee', 'cost', 'extra', 'hidden', 'deposit', 'शुल्क', 'चार्ज', 'अतिरिक्त', 'जुर्माना'],
        answer:
          'नमूना संदर्भ (पृष्ठ 2–3): हाँ। घर खाली करते समय सुरक्षा जमा राशि से $275 टर्नओवर सफाई शुल्क और $150 कालीन सैनिटाइज़ेशन शुल्क (कुल $425) स्वतः काटे जाते हैं। साथ ही, महीने की 3 तारीख के बाद किराया देने पर $75 प्रारंभिक लेट फीस और हर अतिरिक्त दिन $15 लगते हैं।',
      },
      {
        question: 'समय से पहले समाप्त करने पर क्या होता है?',
        keywords: ['early', 'before', 'move out', 'penalty', 'जल्दी', 'पहले', 'समाप्त'],
        answer:
          'नमूना संदर्भ (पृष्ठ 7): 12 महीने की अवधि पूरी होने से पहले समझौता समाप्त करने पर 45 दिन की लिखित सूचना और $4,300 (दो महीने का मूल किराया) का समय-पूर्व समाप्ति शुल्क देना होगा।',
      },
      {
        question: 'क्या मेरी निजी जानकारी किसी दूसरी कंपनी के साथ साझा की जाएगी?',
        keywords: ['privacy', 'information', 'data', 'credit', 'personal', 'share', 'निजी', 'जानकारी', 'डेटा', 'साझा', 'कंपनी'],
        answer:
          'नमूना संदर्भ (पृष्ठ 8): हाँ। प्रबंधन आपके किराया भुगतान इतिहास को क्रेडिट रिपोर्टिंग एजेंसियों के साथ साझा कर सकता है और ऑनलाइन ACH भुगतान के लिए थर्ड-पार्टी रेज़िडेंट पोर्टल प्रोसेसर का उपयोग करता है।',
      },
    ],
  },
  'sample-subscription-agreement': {
    shortDescription:
      'वार्षिक SaaS योजना जिसमें ऑटो-रिन्यूअल, अतिरिक्त सीट बिलिंग और मध्यस्थता (आर्बिट्रेशन) शर्त शामिल है।',
    documentType: 'वार्षिक सॉफ़्टवेयर सब्सक्रिप्शन समझौता',
    summary:
      'यह वार्षिक सॉफ़्टवेयर लाइसेंस ($480/वर्ष अग्रिम) नवीनीकरण से 14 दिन पहले रद्द न करने पर अपने आप नवीनीकृत होता है, 7 दिनों के बाद कोई रिफंड नहीं देता और नए Editor जोड़ने पर तुरंत कार्ड से शुल्क काटता है।',
    findings: {
      'sub-imp-1': {
        title: 'बाध्यकारी मध्यस्थता और क्लास एक्शन छूट',
        explanation:
          'विवादों का निपटारा नियमित अदालत या सामूहिक मुकदमे (क्लास एक्शन) के बजाय केवल निजी व्यक्तिगत मध्यस्थता के ज़रिए ही किया जाएगा।',
      },
      'sub-fee-1': {
        title: 'अतिरिक्त सीट जोड़ने पर स्वतः बिलिंग',
        explanation:
          'Editor अनुमति के साथ किसी टीम सदस्य को आमंत्रित करने पर तुरंत आपके सहेजे गए कार्ड से प्रति अतिरिक्त सीट $24/माह शुल्क लिया जाता है।',
      },
      'sub-cancel-1': {
        title: '7 दिन की अवधि के बाद वर्ष के बीच कोई रिफंड नहीं',
        explanation:
          'खरीद के 7 कैलेंडर दिनों के बाद वार्षिक सब्सक्रिप्शन पर कोई रिफंड नहीं मिलता। रद्द करने से केवल अगले वर्ष का नवीनीकरण रुकता है।',
      },
      'sub-renew-1': {
        title: '14-दिन की समय-सीमा के साथ स्वतः नवीनीकरण',
        explanation:
          'यदि आप नवीनीकरण तिथि से कम से कम 14 दिन पहले Billing Settings से रद्द नहीं करते हैं, तो आपका सब्सक्रिप्शन हर साल मौजूदा सूची मूल्य पर स्वतः नवीनीकृत हो जाएगा।',
      },
      'sub-priv-1': {
        title: 'समग्र टेलीमेट्री और उत्पाद विश्लेषण',
        explanation:
          'प्रदाता उत्पाद प्रदर्शन और विश्वसनीयता सुधारने के लिए अनाम उपयोग टेलीमेट्री एकत्र करता है।',
      },
      'sub-risk-1': {
        title: 'समाप्ति के 30 दिन बाद डेटा विलोपन',
        explanation:
          'सब्सक्रिप्शन समाप्त होने के 30 दिन बाद वर्कस्पेस फ़ाइलें बिना किसी रिकवरी विकल्प के स्थायी रूप से हटाई जा सकती हैं।',
      },
      'sub-obl-1': {
        title: 'रद्द करने से पहले टीम अनुमतियाँ संभालें और डेटा एक्सपोर्ट करें',
        explanation:
          'पेड Editors को आमंत्रित करने के अधिकार नियंत्रित करना और योजना समाप्त होने पर 30 दिनों के भीतर फ़ाइलें एक्सपोर्ट करना आपकी ज़िम्मेदारी है।',
      },
    },
    questionsToConsider: [
      'आपकी टीम में बिना बिलिंग पुष्टि के पेड Editors जोड़ने की अनुमति किसके पास है?',
      'क्या आपने वार्षिक नवीनीकरण तिथि से कम से कम 15 दिन पहले का रिमाइंडर लगाया है?',
    ],
    sampleQA: [
      {
        question: 'मैं यह एग्रीमेंट कब रद्द कर सकता हूँ?',
        keywords: ['cancel', 'refund', 'stop', 'renew', 'रद्द', 'नवीनीकृत', 'रिफंड'],
        answer:
          'नमूना संदर्भ (पृष्ठ 2): आप अपनी नवीनीकरण तिथि से कम से कम 14 दिन पहले Billing Settings में जाकर रद्द कर सकते हैं। रिफंड केवल खरीद के पहले 7 कैलेंडर दिनों के भीतर ही मिलता है।',
      },
      {
        question: 'क्या इस समझौते में कोई अतिरिक्त शुल्क है?',
        keywords: ['charge', 'fee', 'seat', 'extra', 'price', 'शुल्क', 'अतिरिक्त', 'चार्ज'],
        answer:
          'नमूना संदर्भ (पृष्ठ 2): Editor अनुमति वाले किसी भी सहयोगी को आमंत्रित करने पर तुरंत आपके कार्ड से $24/माह प्रति अतिरिक्त सीट का शुल्क कट जाता है।',
      },
      {
        question: 'समय से पहले समाप्त करने पर क्या होता है?',
        keywords: ['early', 'terminate', 'data', 'export', 'समाप्त', 'पहले'],
        answer:
          'नमूना संदर्भ (पृष्ठ 2–3): समय से पहले रद्द करने पर 7 दिन के बाद बचे महीनों का रिफंड नहीं मिलता और केवल अगला नवीनीकरण रुकता है। समाप्ति के 30 दिन बाद वर्कस्पेस फ़ाइलें स्थायी रूप से हटाई जा सकती हैं।',
      },
      {
        question: 'क्या मेरी निजी जानकारी किसी दूसरी कंपनी के साथ साझा की जाएगी?',
        keywords: ['privacy', 'information', 'data', 'telemetry', 'share', 'निजी', 'जानकारी', 'डेटा', 'साझा', 'कंपनी'],
        answer:
          'नमूना संदर्भ (पृष्ठ 3): प्रदाता सेवा की गुणवत्ता सुधारने के लिए अनाम (anonymized) उपयोग टेलीमेट्री और इंटरैक्शन आंकड़े एकत्र करता है।',
      },
    ],
  },
  'sample-privacy-policy': {
    shortDescription:
      'उपभोक्ता फ़िनटेक गोपनीयता नीति जिसमें थर्ड-पार्टी साझेदार, विज्ञापन लक्ष्यीकरण और डेटा हटाने के अधिकार शामिल हैं।',
    documentType: 'उपभोक्ता वित्तीय गोपनीयता नीति',
    summary:
      'यह गोपनीयता सूचना बताती है कि साइन-इन के दौरान डिवाइस, लोकेशन और बैंक टोकन एकत्र किए जाते हैं, खाता बंद करने के बाद भी लेनदेन लॉग 7 वर्षों तक रखे जाते हैं, और ऑप्ट-आउट न करने पर खरीद श्रेणियाँ विज्ञापन साझेदारों के साथ साझा होती हैं।',
    findings: {
      'priv-imp-1': {
        title: 'खाता और डिवाइस टेलीमेट्री संग्रह',
        explanation:
          'साइन-इन के दौरान सेवा पहचान सत्यापन विवरण, लिंक किए गए बैंक टोकन, IP पता, डिवाइस ID और अनुमानित लोकेशन एकत्र करती है।',
      },
      'priv-cancel-1': {
        title: 'खाता बंद करना बनाम अनिवार्य 7-वर्षीय डेटा संरक्षण',
        explanation:
          'खाता बंद करने से मार्केटिंग संदेश रुक जाते हैं, लेकिन एंटी-मनी-लॉन्ड्रिंग कानूनों के तहत पहचान और लेनदेन रिकॉर्ड 7 वर्षों तक सुरक्षित रखे जाते हैं।',
      },
      'priv-renew-1': {
        title: 'डेटा अनुरोधों के लिए 45-दिन की प्रतिक्रिया अवधि',
        explanation:
          'सत्यापित डेटा एक्सेस या डिलीशन अनुरोध 45 दिनों में पूरे किए जाते हैं (जटिल मामलों में 45 अतिरिक्त दिन लग सकते हैं)।',
      },
      'priv-share-1': {
        title: 'साझेदार मार्केटिंग डेटा साझाकरण से ऑप्ट-आउट आवश्यक',
        explanation:
          'यदि आप Privacy Preferences में जाकर विकल्प बंद नहीं करते हैं, तो आपकी खरीद श्रेणी की जानकारी और हैश्ड संपर्क पहचानकर्ता सहयोगी व विज्ञापन कंपनियों के साथ साझा किए जा सकते हैं।',
      },
      'priv-risk-1': {
        title: 'नई सहमति के बिना व्यवसाय हस्तांतरण',
        explanation:
          'यदि कंपनी का विलय या अधिग्रहण होता है, तो आपका व्यक्तिगत डेटा नए मालिक को स्वतः स्थानांतरित हो सकता है।',
      },
      'priv-obl-1': {
        title: 'Privacy Preferences में स्वयं ऑप्ट-आउट करें',
        explanation:
          'यदि आप विज्ञापन साझेदारों के साथ डेटा साझा नहीं करना चाहते हैं, तो आपको खाता सेटिंग्स में जाकर स्वयं ऑप्ट-आउट चुनना होगा।',
      },
    },
    questionsToConsider: [
      'क्या आप खाता बनाने के तुरंत बाद Privacy Preferences में विज्ञापन साझेदार साझाकरण बंद करना चाहते हैं?',
      'क्या आप खाता बंद करने के बाद भी 7 वर्षों तक भुगतान रिकॉर्ड रखे जाने से सहज हैं?',
    ],
    sampleQA: [
      {
        question: 'मैं यह एग्रीमेंट कब रद्द कर सकता हूँ?',
        keywords: ['cancel', 'close', 'delete', 'opt out', 'रद्द', 'खाता', 'बंद'],
        answer:
          'नमूना संदर्भ (पृष्ठ 3): आप सक्रिय मार्केटिंग रोकने के लिए कभी भी अपना खाता बंद कर सकते हैं, हालांकि नियामक नियमों के तहत वित्तीय लेनदेन रिकॉर्ड 7 वर्षों तक रखे जाते हैं।',
      },
      {
        question: 'क्या इस समझौते में कोई अतिरिक्त शुल्क है?',
        keywords: ['charge', 'fee', 'cost', 'शुल्क', 'चार्ज', 'अतिरिक्त'],
        answer: 'मुझे इस दस्तावेज़ में यह जानकारी नहीं मिली।',
      },
      {
        question: 'समय से पहले समाप्त करने पर क्या होता है?',
        keywords: ['terminate', 'delete', 'retention', 'history', 'समाप्त', 'हटा'],
        answer:
          'नमूना संदर्भ (पृष्ठ 3): खाता बंद करने पर सक्रिय संचार रुक जाता है, लेकिन वित्तीय कानूनों के कारण पुराने पहचान और लेनदेन रिकॉर्ड 7 वर्षों तक संग्रहीत रहते हैं।',
      },
      {
        question: 'क्या मेरी निजी जानकारी किसी दूसरी कंपनी के साथ साझा की जाएगी?',
        keywords: ['privacy', 'personal', 'information', 'share', 'ads', 'partners', 'data', 'निजी', 'जानकारी', 'डेटा', 'साझा', 'कंपनी'],
        answer:
          'नमूना संदर्भ (पृष्ठ 2): हाँ। यदि आप Privacy Preferences में जाकर ऑप्ट-आउट नहीं करते हैं, तो खरीद श्रेणी की जानकारी और हैश्ड संपर्क विवरण सहयोगी एवं विज्ञापन साझेदार कंपनियों के साथ साझा किए जा सकते हैं।',
      },
    ],
  },
};

function localizeFindings(
  findings: ClauseFinding[],
  overlay?: HindiSampleOverlay
): ClauseFinding[] {
  return findings.map((item) => {
    const localized = overlay?.findings[item.id];
    const originalTitle = item.originalTitle || item.title;
    const originalExcerpt = item.originalExcerpt || item.excerpt;
    const translatedTitle = localized?.title || item.title;
    const translatedExplanation = localized?.explanation || item.explanation;

    return {
      ...item,
      title: translatedTitle,
      originalTitle,
      translatedTitle,
      explanation: translatedExplanation,
      translatedExplanation,
      // Keep original English excerpt verbatim per document accuracy rules
      excerpt: originalExcerpt,
      originalExcerpt,
    };
  });
}

function localizeSampleAnalysis(
  analysis: DocumentAnalysis,
  sampleId: string,
  language: AppLanguage
): DocumentAnalysis {
  if (language !== 'hi') {
    return {
      ...analysis,
      importantClauses: localizeFindings(analysis.importantClauses),
      fees: localizeFindings(analysis.fees),
      cancellation: localizeFindings(analysis.cancellation),
      renewals: localizeFindings(analysis.renewals),
      privacy: localizeFindings(analysis.privacy),
      risks: localizeFindings(analysis.risks),
      obligations: localizeFindings(analysis.obligations),
    };
  }
  const overlay = HINDI_SAMPLE_OVERLAYS[sampleId];
  if (!overlay) return analysis;

  return {
    documentType: overlay.documentType,
    summary: overlay.summary,
    importantClauses: localizeFindings(analysis.importantClauses, overlay),
    fees: localizeFindings(analysis.fees, overlay),
    cancellation: localizeFindings(analysis.cancellation, overlay),
    renewals: localizeFindings(analysis.renewals, overlay),
    privacy: localizeFindings(analysis.privacy, overlay),
    risks: localizeFindings(analysis.risks, overlay),
    obligations: localizeFindings(analysis.obligations, overlay),
    questionsToConsider: overlay.questionsToConsider,
  };
}

export function getLocalizedSampleTemplate(
  template: SampleDocumentTemplate,
  language: AppLanguage
): SampleDocumentTemplate {
  if (language !== 'hi') {
    return {
      ...template,
      analysis: localizeSampleAnalysis(template.analysis, template.id, language),
    };
  }
  const overlay = HINDI_SAMPLE_OVERLAYS[template.id];
  if (!overlay) return template;

  return {
    ...template,
    shortDescription: overlay.shortDescription,
    analysis: localizeSampleAnalysis(template.analysis, template.id, language),
    sampleQA: overlay.sampleQA,
  };
}

export function localizeSampleRecord(
  record: DocumentRecord,
  language: AppLanguage
): DocumentRecord {
  if (!record.isSample) return record;
  const template = SAMPLE_DOCUMENTS.find((t) => record.id.startsWith(`sample-${t.id}`));
  if (!template) return record;

  const localizedTemplate = getLocalizedSampleTemplate(template, language);
  return {
    ...record,
    detectedDocumentType: localizedTemplate.analysis.documentType,
    analysis: localizedTemplate.analysis,
    sampleQA: localizedTemplate.sampleQA,
  };
}

export function createSampleDocumentRecord(
  template: SampleDocumentTemplate,
  language: AppLanguage = 'en'
): DocumentRecord {
  const localized = getLocalizedSampleTemplate(template, language);
  const now = new Date().toISOString();
  return {
    id: `sample-${template.id}-${Date.now()}`,
    name: localized.name,
    category: localized.category,
    detectedDocumentType: localized.analysis.documentType,
    analysisLanguage: language,
    fileType: localized.name.endsWith('.pdf') ? 'PDF' : 'TXT',
    fileSizeBytes: localized.fileSizeBytes,
    pageCount: localized.pageCount,
    uploadedAt: now,
    analyzedAt: now,
    status: AnalysisStatus.SamplePreview,
    isSample: true,
    reviewed: true,
    analysis: localized.analysis,
    sampleQA: localized.sampleQA,
    chatMessages: [],
  };
}
