# Project memory

## Product intent & audience

- DoorReady: voice-first AI delivery coordinator for Indian apartment security guards and residents.
- Scalar Hackathon prototype; scope is one complete, working voice-first delivery workflow — not overbuilt.
- Guards register courier deliveries by voice; residents approve COD parcels and check status; guard confirms physical handover before saving.
- Tagline: "Every delivery. Accounted for."

## Brand personality & voice

- Clear, professional, calm, helpful assistant tone.
- Conversational prompts repeated back for confirmation before acting.
- Trust and accountability emphasized: never auto-approve, never mark received without guard confirmation.

## Visual design & UX direction

- Mobile-first, responsive; white background, dark navy text, green success indicators, subtle blue accents.
- Simple cards, clear buttons, readable text; prominent microphone button.
- Conversation UI for AI responses with live transcription.
- Workflow step indicator guiding: register → permission/approval → handover → saved.
- Parcel history list with status badges: Pending approval / Approved / Received / Collected / Rejected.
- Role switcher (Security Guard / Resident) and language selector (English / Hindi / Telugu) prominent on dashboard.
- Demo text input fallback shown when SpeechRecognition unavailable, with clear error messaging on mic denial or unclear speech.
- Built with Vite + React + TypeScript + Tailwind; Lucide React icons; `@/` path alias to `src/`.

## Decisions, constraints & rationale

- localStorage only for persistence; survives refresh; reset restores demo data.
- No paid APIs or secret keys; browser SpeechRecognition (input) + SpeechSynthesis (output) only.
- Parser extracts flat number, courier, prepaid/COD, COD amount; amount extraction deliberately avoids grabbing digits from the flat number (e.g. "B-1204").
- Explicit confirmation required after extraction before proceeding.
- Prepaid parcels skip resident approval (security authorised); COD requires resident approval via buttons or voice.
- On guard handover confirmation, parcel saved with unique tracking ID, pickup code, flat, courier, payment type, amount, approval status, arrival time, delivery status.
- Resident status queries search stored records and respond with actual status via text + speech.
- No automatic language detection; language selected explicitly by user.
- Demo data seeded: apartment "Green Heights", flat "B-1204", resident "Rahul", one prepaid + one COD example parcel.
- Speech recognition works best in Chrome; app surfaces a clear fallback instead of failing silently.

## Open questions & assumptions

- Hindi/Telugu speech recognition accuracy depends on browser/locale support; demo text fallback covers testing.
- Resident identity is modeled minimally (sample resident Rahul); no authentication.
- Voice output assumes SpeechSynthesis voices available for selected languages.
- Tracking ID/pickup code format is prototype-local, not externally shippable.