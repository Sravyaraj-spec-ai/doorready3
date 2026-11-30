import type { Language, PartialParse, PaymentType, Parcel, ParcelStatus } from './types';

interface Strings {
  tagline: string;
  guard: string;
  resident: string;
  micHint: string;
  micHintListening: string;
  micDenied: string;
  micUnsupported: string;
  unclear: string;
  welcome: string;
  confirmPrompt: (p: PartialParse) => string;
  askFlat: string;
  askPayment: string;
  askAmount: string;
  yesConfirm: string;
  noRetry: string;
  prepaidAuthorised: string;
  codApprovalNeeded: string;
  waitingResident: string;
  residentApproved: string;
  residentRejected: string;
  guardConfirmPrompt: string;
  parcelSaved: (id: string) => string;
  approvalButtons: string;
  historyTitle: string;
  pendingApproval: string;
  approved: string;
  received: string;
  collected: string;
  rejected: string;
  notRequired: string;
  COD: string;
  PREPAID: string;
  askParcelHint: string;
  recentTitle: string;
  noParcels: string;
  notFound: (flat: string) => string;
  found: (p: Parcel) => string;
  yes: string;
  no: string;
  retry: string;
  flat: string;
  courier: string;
  payment: string;
  amount: string;
  arrived: string;
  notArrived: string;
  demoInput: string;
  send: string;
  headerStatus: string;
  approve: string;
  reject: string;
  confirmReceipt: string;
  confirmReceiptBtn: string;
  notifTitle: string;
  currentStep: string;
  stepRegister: string;
  stepCheck: string;
  stepApprove: string;
  stepHandover: string;
  stepDone: string;
  reset: string;
  logTitle: string;
  approvalLog: string;
  codShort: string;
  prepaidShort: string;
}

const en: Strings = {
  tagline: 'Every delivery. Accounted for.',
  guard: 'Security Guard',
  resident: 'Resident',
  micHint: 'Tap the mic and speak',
  micHintListening: 'Listening…',
  micDenied: 'Microphone access was denied. Please allow microphone permission in your browser and try again.',
  micUnsupported:
    'Voice input is not supported in this browser. Use the demo input box below the microphone, or try Chrome.',
  unclear: "Sorry, I couldn't hear that clearly. Please try again.",
  welcome:
    'Welcome to DoorReady. Tell me the flat number, courier name and whether the parcel is prepaid or COD.',
  confirmPrompt: (p) => {
    const parts = [`Flat ${p.flat}`];
    if (p.courier) parts.push(p.courier);
    parts.push(p.paymentType === 'cod' ? `COD ₹${p.amount}` : 'Prepaid');
    return `I heard ${parts.join(', ')}. Is that correct?`;
  },
  askFlat: 'Got it. What is the flat number?',
  askPayment: 'Got it. Is the parcel prepaid or COD?',
  askAmount: 'Got it. What is the COD amount in rupees?',
  yesConfirm: 'Yes, that is correct',
  noRetry: 'No, try again',
  prepaidAuthorised: 'This is a prepaid parcel. Security is authorised to receive it. No resident approval needed.',
  codApprovalNeeded: 'Resident approval required before accepting this parcel.',
  waitingResident: 'Waiting for resident approval.',
  residentApproved: 'Resident approved the parcel.',
  residentRejected: 'Resident rejected the parcel.',
  guardConfirmPrompt: 'Resident approved. Please confirm when you have physically received the parcel from the courier.',
  parcelSaved: (id) => `Parcel saved. Tracking ID ${id}. Please keep it at reception.`,
  approvalButtons: 'Resident decision',
  historyTitle: 'Parcel history',
  pendingApproval: 'Pending approval',
  approved: 'Approved',
  received: 'Received',
  collected: 'Collected',
  rejected: 'Rejected',
  notRequired: 'Prepaid — no approval needed',
  COD: 'COD',
  PREPAID: 'Prepaid',
  askParcelHint: 'Try asking: "Has my parcel arrived?"',
  recentTitle: 'Recent parcel activity',
  noParcels: 'No parcels yet.',
  notFound: (flat) => `No parcel found for flat ${flat}.`,
  found: (p) => {
    const when = new Date(p.arrivalTime).toLocaleString();
    const pay = p.paymentType === 'cod' ? `COD ₹${p.amount}` : 'Prepaid';
    switch (p.status) {
      case 'pending_approval':
        return `Yes. Your ${p.courier} ${pay} parcel arrived at ${when} and is waiting for your approval.`;
      case 'approved':
        return `Yes. Your ${p.courier} ${pay} parcel arrived at ${when}. You approved it and security is confirming handover.`;
      case 'received':
        return `Yes. Your ${p.courier} ${pay} parcel was received at reception at ${when}. You can collect it with your pickup code.`;
      case 'collected':
        return `Yes. Your ${p.courier} ${pay} parcel arrived at ${when} and you already collected it.`;
      case 'rejected':
        return `Your ${p.courier} ${pay} parcel arrived at ${when}, but it was rejected, so it was not accepted.`;
    }
  },
  yes: 'Yes',
  no: 'No',
  retry: 'Try again',
  flat: 'Flat',
  courier: 'Courier',
  payment: 'Payment',
  amount: 'Amount',
  arrived: 'Arrived',
  notArrived: 'Not arrived',
  demoInput: '…or type here for the demo',
  send: 'Send',
  headerStatus: 'Live',
  approve: 'Approve',
  reject: 'Reject',
  confirmReceipt: 'Confirm handover',
  confirmReceiptBtn: 'I have received the parcel',
  notifTitle: 'Resident approval needed',
  currentStep: 'Workflow',
  stepRegister: 'Register',
  stepCheck: 'Check',
  stepApprove: 'Approve',
  stepHandover: 'Handover',
  stepDone: 'Saved',
  reset: 'Reset demo',
  logTitle: 'Recent parcel activity',
  approvalLog: 'Approval log',
  codShort: 'COD',
  prepaidShort: 'Prepaid',
};

const hi: Strings = {
  tagline: 'हर डिलीवरी। हिसाब में।',
  guard: 'सिक्योरिटी गार्ड',
  resident: 'रेसिडेंट',
  micHint: 'माइक दबाएँ और बोलें',
  micHintListening: 'सुन रहे हैं…',
  micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र में माइक की अनुमति दें और फिर कोशिश करें।',
  micUnsupported: 'इस ब्राउज़र में आवाज़ से इनपुट उपलब्ध नहीं है। कृपया माइक के नीचे दिए डेमो इनपुट बॉक्स का उपयोग करें, या Chrome आज़माएँ।',
  unclear: 'क्षमा करें, मैं ठीक से नहीं सुन पाया। कृपया दोबारा बोलें।',
  welcome: 'DoorReady में आपका स्वागत है। मुझे फ्लैट नंबर, कूरियर का नाम और पार्सल प्रीपेड है या COD बताइए।',
  confirmPrompt: (p) => {
    const parts = [`फ्लैट ${p.flat}`];
    if (p.courier) parts.push(p.courier);
    parts.push(p.paymentType === 'cod' ? `COD ₹${p.amount}` : 'प्रीपेड');
    return `मैंने ${parts.join(', ')} सुना। क्या यह सही है?`;
  },
  askFlat: 'ठीक है। फ्लैट नंबर क्या है?',
  askPayment: 'ठीक है। पार्सल प्रीपेड है या COD?',
  askAmount: 'ठीक है। COD राशि कितनी है (रुपयों में)?',
  yesConfirm: 'हाँ, यह सही है',
  noRetry: 'नहीं, दोबारा बोलें',
  prepaidAuthorised: 'यह प्रीपेड पार्सल है। सिक्योरिटी इसे लेने के लिए अधिकृत है। रेसिडेंट की मंज़ूरी ज़रूरी नहीं।',
  codApprovalNeeded: 'यह पार्सल लेने से पहले रेसिडेंट की मंज़ूरी ज़रूरी है।',
  waitingResident: 'रेसिडेंट की मंज़ूरी का इंतज़ार।',
  residentApproved: 'रेसिडेंट ने पार्सल मंज़ूर कर दिया।',
  residentRejected: 'रेसिडेंट ने पार्सल अस्वीकार कर दिया।',
  guardConfirmPrompt: 'रेसिडेंट ने मंज़ूरी दे दी। कृपया पुष्टि करें कि आपने कूरियर से पार्सल ले लिया है।',
  parcelSaved: (id) => `पार्सल सेव हो गया। ट्रैकिंग आईडी ${id}। कृपया इसे रिसेप्शन पर रखें।`,
  approvalButtons: 'रेसिडेंट का निर्णय',
  historyTitle: 'पार्सल इतिहास',
  pendingApproval: 'मंज़ूरी लंबित',
  approved: 'मंज़ूर',
  received: 'प्राप्त',
  collected: 'ले लिया',
  rejected: 'अस्वीकृत',
  notRequired: 'प्रीपेड — मंज़ूरी ज़रूरी नहीं',
  COD: 'COD',
  PREPAID: 'प्रीपेड',
  askParcelHint: 'पूछें: "मेरा पार्सल आया है?"',
  recentTitle: 'हाल की पार्सल गतिविधि',
  noParcels: 'अभी कोई पार्सल नहीं है।',
  notFound: (flat) => `फ्लैट ${flat} के लिए कोई पार्सल नहीं मिला।`,
  found: (p) => {
    const when = new Date(p.arrivalTime).toLocaleString('hi-IN');
    const pay = p.paymentType === 'cod' ? `COD ₹${p.amount}` : 'प्रीपेड';
    switch (p.status) {
      case 'pending_approval':
        return `हाँ। आपका ${p.courier} ${pay} पार्सल ${when} पर आया और आपकी मंज़ूरी का इंतज़ार है।`;
      case 'approved':
        return `हाँ। आपका ${p.courier} ${pay} पार्सल ${when} पर आया। आपने मंज़ूरी दे दी है और सिक्योरिटी हैंडओवर की पुष्टि कर रहा है।`;
      case 'received':
        return `हाँ। आपका ${p.courier} ${pay} पार्सल ${when} पर रिसेप्शन में आ गया है। आप पिकअप कोड से ले सकते हैं।`;
      case 'collected':
        return `हाँ। आपका ${p.courier} ${pay} पार्सल ${when} पर आया था और आप इसे ले चुके हैं।`;
      case 'rejected':
        return `आपका ${p.courier} ${pay} पार्सल ${when} पर आया था, लेकिन वह अस्वीकार कर दिया गया था।`;
    }
  },
  yes: 'हाँ',
  no: 'नहीं',
  retry: 'दोबारा',
  flat: 'फ्लैट',
  courier: 'कूरियर',
  payment: 'भुगतान',
  amount: 'राशि',
  arrived: 'आ गया',
  notArrived: 'नहीं आया',
  demoInput: '…या डेमो के लिए यहाँ टाइप करें',
  send: 'भेजें',
  headerStatus: 'लाइव',
  approve: 'मंज़ूर',
  reject: 'अस्वीकार',
  confirmReceipt: 'हैंडओवर की पुष्टि',
  confirmReceiptBtn: 'मैंने पार्सल ले लिया है',
  notifTitle: 'रेसिडेंट की मंज़ूरी ज़रूरी',
  currentStep: 'प्रक्रिया',
  stepRegister: 'रजिस्टर',
  stepCheck: 'जाँच',
  stepApprove: 'मंज़ूरी',
  stepHandover: 'हैंडओवर',
  stepDone: 'सेव',
  reset: 'डेमो रीसेट',
  logTitle: 'हाल की पार्सल गतिविधि',
  approvalLog: 'मंज़ूरी लॉग',
  codShort: 'COD',
  prepaidShort: 'प्रीपेड',
};

const te: Strings = {
  tagline: 'ప్రతి డెలివరీ. లెక్కలో ఉంది.',
  guard: 'సెక్యూరిటీ గార్డ్',
  resident: 'రెసిడెంట్',
  micHint: 'మైక్ నొక్కి మాట్లాడండి',
  micHintListening: 'వింటున్నాను…',
  micDenied: 'మైక్రోఫోన్ అనుమతి లభించలేదు. దయచేసి బ్రౌజర్‌లో మైక్ అనుమతి ఇచ్చి మళ్లీ ప్రయత్నించండి.',
  micUnsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ అందుబాటులో లేదు. దయచేసి మైక్ కింద ఉన్న డెమో ఇన్‌పుట్ బాక్స్ ఉపయోగించండి లేదా Chrome ప్రయత్నించండి.',
  unclear: 'క్షమించండి, నాకు సరిగా వినబడలేదు. దయచేసి మళ్లీ చెప్పండి.',
  welcome: 'DoorReady కి స్వాగతం. ఫ్లాట్ నంబర్, కొరియర్ పేరు మరియు పార్సిల్ ప్రీపేయిడా లేదా COD చెప్పండి.',
  confirmPrompt: (p) => {
    const parts = [`ఫ్లాట్ ${p.flat}`];
    if (p.courier) parts.push(p.courier);
    parts.push(p.paymentType === 'cod' ? `COD ₹${p.amount}` : 'ప్రీపేయిడ్');
    return `${parts.join(', ')} అని విన్నాను. అది సరైనదేనా?`;
  },
  askFlat: 'సరే. ఫ్లాట్ నంబర్ ఏమిటి?',
  askPayment: 'సరే. పార్సిల్ ప్రీపేయిడా లేదా COD?',
  askAmount: 'సరే. COD మొత్తం ఎంత (రూపాయల్లో)?',
  yesConfirm: 'అవును, సరైనదే',
  noRetry: 'కాదు, మళ్లీ చెప్పండి',
  prepaidAuthorised: 'ఇది ప్రీపేయిడ్ పార్సిల్. సెక్యూరిటీ దీన్ని స్వీకరించడానికి అనుమతి ఉంది. రెసిడెంట్ ఆమోదం అవసరం లేదు.',
  codApprovalNeeded: 'ఈ పార్సిల్‌ను అంగీకరించే ముందు రెసిడెంట్ ఆమోదం అవసరం.',
  waitingResident: 'రెసిడెంట్ ఆమోదం కోసం వేచి ఉన్నాం.',
  residentApproved: 'రెసిడెంట్ పార్సిల్‌ను ఆమోదించారు.',
  residentRejected: 'రెసిడెంట్ పార్సిల్‌ను తిరస్కరించారు.',
  guardConfirmPrompt: 'రెసిడెంట్ ఆమోదించారు. కొరియర్ నుండి పార్సిల్ అందుకున్నట్టు దయచేసి నిర్ధారించండి.',
  parcelSaved: (id) => `పార్సిల్ సేవ్ అయ్యింది. ట్రాకింగ్ ID ${id}. దయచేసి రిసెప్షన్‌లో ఉంచండి.`,
  approvalButtons: 'రెసిడెంట్ నిర్ణయం',
  historyTitle: 'పార్సిల్ చరిత్ర',
  pendingApproval: 'ఆమోదం పెండింగ్',
  approved: 'ఆమోదించబడింది',
  received: 'స్వీకరించారు',
  collected: 'తీసుకున్నారు',
  rejected: 'తిరస్కరించారు',
  notRequired: 'ప్రీపేయిడ్ — ఆమోదం అవసరం లేదు',
  COD: 'COD',
  PREPAID: 'ప్రీపేయిడ్',
  askParcelHint: 'అడగండి: "నా పార్సిల్ వచ్చిందా?"',
  recentTitle: 'ఇటీవలి పార్సిల్ కార్యాచరణ',
  noParcels: 'ఇంకా పార్సిల్స్ లేవు.',
  notFound: (flat) => `ఫ్లాట్ ${flat} కు పార్సిల్ కనబడలేదు.`,
  found: (p) => {
    const when = new Date(p.arrivalTime).toLocaleString('te-IN');
    const pay = p.paymentType === 'cod' ? `COD ₹${p.amount}` : 'ప్రీపేయిడ్';
    switch (p.status) {
      case 'pending_approval':
        return `అవును. మీ ${p.courier} ${pay} పార్సిల్ ${when} కి వచ్చింది, మీ ఆమోదం కోసం ఉంది.`;
      case 'approved':
        return `అవును. మీ ${p.courier} ${pay} పార్సిల్ ${when} కి వచ్చింది. మీరు ఆమోదించారు, సెక్యూరిటీ హ్యాండోవర్ నిర్ధారిస్తోంది.`;
      case 'received':
        return `అవును. మీ ${p.courier} ${pay} పార్సిల్ ${when} కి రిసెప్షన్‌లో అందుకున్నారు. పికప్ కోడ్‌తో తీసుకోవచ్చు.`;
      case 'collected':
        return `అవును. మీ ${p.courier} ${pay} పార్సిల్ ${when} కి వచ్చింది, మీరు ఇప్పటికే తీసుకున్నారు.`;
      case 'rejected':
        return `మీ ${p.courier} ${pay} పార్సిల్ ${when} కి వచ్చింది, కానీ అది తిరస్కరించబడింది.`;
    }
  },
  yes: 'అవును',
  no: 'కాదు',
  retry: 'మళ్లీ',
  flat: 'ఫ్లాట్',
  courier: 'కొరియర్',
  payment: 'చెల్లింపు',
  amount: 'మొత్తం',
  arrived: 'వచ్చింది',
  notArrived: 'రాలేదు',
  demoInput: '…లేదా డెమో కోసం ఇక్కడ టైప్ చేయండి',
  send: 'పంపు',
  headerStatus: 'లైవ్',
  approve: 'ఆమోదించు',
  reject: 'తిరస్కరించు',
  confirmReceipt: 'హ్యాండోవర్ నిర్ధారణ',
  confirmReceiptBtn: 'పార్సిల్ అందుకున్నాను',
  notifTitle: 'రెసిడెంట్ ఆమోదం అవసరం',
  currentStep: 'ప్రక్రియ',
  stepRegister: 'నమోదు',
  stepCheck: 'తనిఖీ',
  stepApprove: 'ఆమోదం',
  stepHandover: 'హ్యాండోవర్',
  stepDone: 'సేవ్',
  reset: 'డెమో రీసెట్',
  logTitle: 'ఇటీవలి పార్సిల్ కార్యాచరణ',
  approvalLog: 'ఆమోద లాగ్',
  codShort: 'COD',
  prepaidShort: 'ప్రీపేయిడ్',
};

const all: Record<Language, Strings> = { en, hi, te };

export function t(lang: Language): Strings {
  return all[lang];
}

export const LANG_LABELS: Record<Language, string> = {
  en: 'English',
  hi: 'हिन्दी',
  te: 'తెలుగు',
};

export const SPEECH_LOCALES: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

export function statusLabel(s: ParcelStatus, lang: Language): string {
  const S = t(lang);
  switch (s) {
    case 'pending_approval':
      return S.pendingApproval;
    case 'approved':
      return S.approved;
    case 'received':
      return S.received;
    case 'collected':
      return S.collected;
    case 'rejected':
      return S.rejected;
  }
}
