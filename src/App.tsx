import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import MicButton from './components/MicButton';
import Conversation from './components/Conversation';
import ApprovalCard from './components/ApprovalCard';
import ParcelList from './components/ParcelList';
import StepIndicator from './components/StepIndicator';
import { useSpeech, speak } from './hooks/useSpeech';
import { t } from './lib/i18n';
import {
  extractFlat,
  isApprove,
  isNo,
  isReject,
  isStatusQuery,
  isYes,
  mergePartial,
  missingFields,
  parseParcelIntent,
} from './lib/parser';
import { loadParcels, makeId, resetParcels, saveParcels } from './lib/storage';
import type { ChatMessage, Language, PartialParse, Parcel, Role, WorkflowState } from './lib/types';

const STEP_LABELS = (S: ReturnType<typeof t>) => [
  S.stepRegister,
  S.stepCheck,
  S.stepApprove,
  S.stepHandover,
  S.stepDone,
];

function msg(role: ChatMessage['role'], text: string): ChatMessage {
  return { id: makeId(), role, text, time: new Date().toISOString() };
}

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [role, setRole] = useState<Role>('guard');
  const [parcels, setParcels] = useState<Parcel[]>(() => loadParcels());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [workflow, setWorkflow] = useState<WorkflowState>({
    step: 'idle',
    parsed: null,
    pendingParcelId: null,
  });
  const voiceRef = useRef(true);
  const endRef = useRef<HTMLDivElement>(null);

  const S = t(language);

  const pushMessages = useCallback((items: ChatMessage[]) => {
    setMessages((prev) => [...prev, ...items]);
  }, []);

  const assistantSay = useCallback(
    (text: string, extra?: ChatMessage[]) => {
      pushMessages([msg('assistant', text), ...(extra ?? [])]);
      speak(text, language, voiceRef.current);
    },
    [language, pushMessages],
  );

  // Persist parcels and bootstrap conversation on first load.
  useEffect(() => {
    saveParcels(parcels);
  }, [parcels]);

  useEffect(() => {
    voiceRef.current = true;
    setMessages([msg('assistant', t('en').welcome)]);
  }, []);

  // speak the welcome message once
  const welcomeSpoken = useRef(false);
  useEffect(() => {
    if (welcomeSpoken.current) return;
    welcomeSpoken.current = true;
    speak(S.welcome, 'en', voiceRef.current);
  }, [S.welcome]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const {
    supported,
    listening,
    transcript,
    error: speechError,
    start,
    stop,
  } = useSpeech({
    language,
    onFinalTranscript: (transcriptText) => {
      console.debug('[DoorReady] speech transcript:', transcriptText);
      processInput(transcriptText);
    },
  });

  // Refs so the speech callback always sees latest state.
  const stateRef = useRef(workflow);
  stateRef.current = workflow;
  const parcelsRef = useRef(parcels);
  parcelsRef.current = parcels;
  const langRef = useRef(language);
  langRef.current = language;
  const roleRef = useRef(role);
  roleRef.current = role;

  function resetWorkflow() {
    setWorkflow({ step: 'idle', parsed: null, pendingParcelId: null });
  }

  function handleStatusQuery(text: string) {
    const flat = extractFlat(text) ?? 'B-1204';
    const lang = langRef.current;
    const S = t(lang);
    const found = parcelsRef.current
      .filter((p) => p.flat === flat)
      .sort((a, b) => +new Date(b.arrivalTime) - +new Date(a.arrivalTime))[0];
    assistantSay(found ? S.found(found) : S.notFound(flat));
  }

  function startConfirmation(parsed: PartialParse) {
    const lang = langRef.current;
    const S = t(lang);
    setWorkflow({ step: 'confirming', parsed, pendingParcelId: null });
    assistantSay(S.confirmPrompt(parsed), [
      msg(
        'system',
        `${S.flat} ${parsed.flat}${parsed.courier ? ` · ${parsed.courier}` : ''} · ${
          parsed.paymentType === 'cod' ? `${S.COD} ₹${parsed.amount}` : S.PREPAID
        }`,
      ),
    ]);
  }

  function handleRegistration(text: string) {
    const lang = langRef.current;
    const S = t(lang);
    const next = parseParcelIntent(text);
    const collected = mergePartial(stateRef.current.step === 'collecting' ? stateRef.current.parsed : null, next);

    try {
      const missing = missingFields(collected);
      if (missing.length === 0) {
        startConfirmation(collected);
        return;
      }
      setWorkflow({ step: 'collecting', parsed: collected, pendingParcelId: null });
      const prompts: Record<string, string> = {
        flat: S.askFlat,
        payment: S.askPayment,
        amount: S.askAmount,
      };
      assistantSay(prompts[missing[0]]);
    } catch (err) {
      console.error('[DoorReady] registration handling failed:', err, text);
      assistantSay(S.unclear);
    }
  }

  function confirmParsed(yes: boolean) {
    const lang = langRef.current;
    const S = t(lang);
    const { parsed } = stateRef.current;
    if (!parsed) return;
    if (!yes) {
      resetWorkflow();
      assistantSay(S.unclear);
      return;
    }

    if (parsed.paymentType === 'prepaid') {
      // Prepaid: security authorised, guard confirms handover directly.
      assistantSay(S.prepaidAuthorised, [msg('system', S.guardConfirmPrompt)]);
      setWorkflow({ step: 'awaiting_guard', parsed, pendingParcelId: null });
      return;
    }

    // COD: resident approval required — never auto-approve.
    assistantSay(S.codApprovalNeeded, [msg('system', S.waitingResident)]);
    setWorkflow({ step: 'awaiting_resident', parsed, pendingParcelId: null });
  }

  function residentDecision(approved: boolean, viaVoice: boolean) {
    const lang = langRef.current;
    const S = t(lang);
    const { parsed } = stateRef.current;
    if (!parsed) return;
    pushMessages([
      msg(viaVoice ? 'user' : 'system', approved ? S.residentApproved : S.residentRejected),
    ]);
    if (!approved) {
      resetWorkflow();
      assistantSay(S.residentRejected);
      return;
    }
    assistantSay(S.residentApproved, [msg('system', S.guardConfirmPrompt)]);
    setWorkflow({ step: 'awaiting_guard', parsed, pendingParcelId: null });
  }

  function guardConfirm() {
    const lang = langRef.current;
    const S = t(lang);
    const { parsed } = stateRef.current;
    // Confirmation is only reached once flat + payment type (+ COD amount) are filled.
    if (!parsed || !parsed.flat || !parsed.paymentType) return;
    const id = makeId();
    const now = new Date().toISOString();
    const approvalStatus =
      parsed.paymentType === 'prepaid'
        ? 'not_required'
        : 'approved';
    const parcel: Parcel = {
      id,
      flat: parsed.flat,
      courier: parsed.courier ?? 'Unknown',
      paymentType: parsed.paymentType,
      amount: parsed.amount,
      approvalStatus,
      status: 'received',
      arrivalTime: now,
      receivedTime: now,
      collectedTime: null,
      pickupCode: String(Math.floor(1000 + Math.random() * 9000)),
    };
    setParcels((prev) => [parcel, ...prev]);
    resetWorkflow();
    assistantSay(S.parcelSaved(id), [msg('system', `${S.flat} ${parsed.flat} · ${parsed.courier ?? ''} · ${id}`)]);
  }

  /**
   * Single entry point for ALL input. Both the typed demo box and the
   * speech recognition transcript funnel into here.
   */
  function processInput(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    try {
      const lang = langRef.current;
      const S = t(lang);
      const wf = stateRef.current;

      pushMessages([msg('user', trimmed)]);

      // Status query works in any step.
      if (isStatusQuery(trimmed)) {
        handleStatusQuery(trimmed);
        return;
      }

      switch (wf.step) {
        case 'idle':
        case 'collecting':
          handleRegistration(trimmed);
          break;
        case 'confirming':
          if (isYes(trimmed)) confirmParsed(true);
          else if (isNo(trimmed)) confirmParsed(false);
          else assistantSay(S.unclear);
          break;
        case 'awaiting_resident':
          if (isApprove(trimmed)) residentDecision(true, true);
          else if (isReject(trimmed)) residentDecision(false, true);
          else assistantSay(S.unclear);
          break;
        case 'awaiting_guard':
          if (isApprove(trimmed) || isYes(trimmed)) guardConfirm();
          else assistantSay(S.unclear);
          break;
      }
    } catch (err) {
      console.error('[DoorReady] input processing failed:', err, text);
      assistantSay(t(langRef.current).unclear);
    }
  }

  function handleRoleChange(r: Role) {
    setRole(r);
  }

  function handleReset() {
    const fresh = resetParcels();
    setParcels(fresh);
    resetWorkflow();
    setMessages([msg('assistant', S.welcome)]);
    speak(S.welcome, language, voiceRef.current);
  }

  const stepIndex = (() => {
    switch (workflow.step) {
      case 'idle':
        return 0;
      case 'collecting':
        return 1;
      case 'confirming':
        return 1;
      case 'awaiting_resident':
        return 2;
      case 'awaiting_guard':
        return 3;
    }
  })();

  const speechErrorText =
    speechError === 'denied'
      ? S.micDenied
      : speechError === 'unclear'
        ? S.unclear
        : null;

  return (
    <div className="min-h-screen bg-navy-50/50 pb-10">
      <Header
        language={language}
        role={role}
        onLanguageChange={setLanguage}
        onRoleChange={handleRoleChange}
        onReset={handleReset}
      />

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-4">
        <section className="rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
          <StepIndicator labels={STEP_LABELS(S)} current={stepIndex} />
        </section>

        <section className="rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
          <MicButton
            listening={listening}
            supported={supported}
            hint={S.micHint}
            listeningHint={S.micHintListening}
            demoPlaceholder={S.demoInput}
            sendLabel={S.send}
            error={speechErrorText ?? (supported ? null : S.micUnsupported)}
            onStart={start}
            onStop={stop}
            onDemoSubmit={processInput}
          />
        </section>

        {workflow.step === 'awaiting_resident' && workflow.parsed && (
          <ApprovalCard
            parsed={workflow.parsed}
            title={S.notifTitle}
            codWarning={S.codApprovalNeeded}
            prepaidNote={S.prepaidAuthorised}
            approvalLabel={S.approvalButtons}
            approved={null}
            onApprove={() => residentDecision(true, false)}
            onReject={() => residentDecision(false, false)}
          />
        )}

        {workflow.step === 'awaiting_guard' && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center shadow-sm">
            <p className="text-sm font-semibold text-emerald-900">{S.guardConfirmPrompt}</p>
            <button
              onClick={guardConfirm}
              className="mt-3 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-95"
            >
              {S.confirmReceiptBtn}
            </button>
          </div>
        )}

        <section className="rounded-2xl border border-navy-100 bg-white p-4 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-900">
            {role === 'guard' ? S.guard : S.resident}
            <span className="rounded-full bg-navy-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy-500">
              {role === 'guard' ? S.stepHandover : S.askParcelHint}
            </span>
          </h2>
          <Conversation
            messages={messages}
            liveTranscript={transcript}
            listening={listening}
            confirmYesLabel={S.yesConfirm}
            confirmNoLabel={S.noRetry}
            showConfirmButtons={workflow.step === 'confirming'}
            onConfirm={confirmParsed}
            strings={{ guard: S.guard, resident: S.resident }}
          />
          <div ref={endRef} />
        </section>

        <ParcelList parcels={parcels} language={language} />
      </main>
    </div>
  );
}
