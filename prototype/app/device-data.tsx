'use client';

import { useState, useSyncExternalStore, type ReactNode } from 'react';
import type { Lang } from '@/lib/domain';
import { clearDeviceData, deviceIsActive, deviceMarker, isPagesApp, isPractice, languageKey, reopenDevice, watchDevice } from '@/lib/device-storage';

const copy = {
  en: {
    clear: 'Clear offline data on this device',
    confirm: 'Permanently delete offline data for every E-CHAKRA account on this device? Unsynced drafts, photos and recordings will be lost. Records already uploaded will stay in your account.',
    paused: 'Offline data cleared',
    clearing: 'Clearing offline data',
    wait: 'If clearing takes a while, close other E-CHAKRA tabs and try again.',
    retry: 'Retry clearing',
    reopen: 'Reopen online',
    resume: 'Connect and reopen E-CHAKRA to load your records.',
    error: 'Could not complete this action. Check your connection and browser storage, then try again.',
  },
  hi: {
    clear: 'इस डिवाइस से ऑफलाइन डेटा हटाएं',
    confirm: 'इस डिवाइस के सभी E-CHAKRA खातों का ऑफलाइन डेटा हमेशा के लिए हटाएं? बिना सिंक की गई खेप, फोटो और रिकॉर्डिंग खो जाएंगी। पहले से अपलोड किए गए रिकॉर्ड आपके खाते में रहेंगे।',
    paused: 'ऑफलाइन डेटा हटा दिया गया',
    clearing: 'ऑफलाइन डेटा हटाया जा रहा है',
    wait: 'अगर समय लग रहा है, तो दूसरे E-CHAKRA टैब बंद करके फिर कोशिश करें।',
    retry: 'फिर से हटाने की कोशिश करें',
    reopen: 'ऑनलाइन दोबारा खोलें',
    resume: 'अपने रिकॉर्ड देखने के लिए इंटरनेट से जुड़ें और E-CHAKRA दोबारा खोलें।',
    error: 'काम पूरा नहीं हुआ। इंटरनेट और ब्राउज़र स्टोरेज जांचकर फिर कोशिश करें।',
  },
  mr: {
    clear: 'या डिव्हाइसवरील ऑफलाइन डेटा हटवा',
    confirm: 'या डिव्हाइसवरील सर्व E-CHAKRA खात्यांचा ऑफलाइन डेटा कायमचा हटवायचा? सिंक न झालेल्या खेपा, फोटो व रेकॉर्डिंग गमावले जातील. आधी अपलोड केलेल्या नोंदी तुमच्या खात्यात राहतील.',
    paused: 'ऑफलाइन डेटा हटवला',
    clearing: 'ऑफलाइन डेटा हटवत आहे',
    wait: 'वेळ लागत असल्यास इतर E-CHAKRA टॅब बंद करा आणि पुन्हा प्रयत्न करा.',
    retry: 'हटवण्यासाठी पुन्हा प्रयत्न करा',
    reopen: 'ऑनलाइन पुन्हा उघडा',
    resume: 'तुमच्या नोंदी पाहण्यासाठी इंटरनेट जोडा आणि E-CHAKRA पुन्हा उघडा.',
    error: 'कृती पूर्ण झाली नाही. इंटरनेट आणि ब्राउझर स्टोरेज तपासून पुन्हा प्रयत्न करा.',
  },
};

const localCopy = {
  en: {
    clear: 'Delete local account data on this device',
    confirm: 'Permanently delete the records, drafts, photos and recordings for every E-CHAKRA account in this browser? These records cannot be restored.',
    reopen: 'Open an empty workspace',
    resume: 'Your local records on this device have been deleted. You can start a new workspace.',
  },
  hi: {
    clear: 'इस डिवाइस से खातों का डेटा हटाएं',
    confirm: 'इस ब्राउज़र के सभी E-CHAKRA खातों के रिकॉर्ड, ड्राफ़्ट, फोटो और रिकॉर्डिंग हमेशा के लिए हटाएं? इन्हें वापस नहीं लाया जा सकता।',
    reopen: 'खाली वर्कस्पेस खोलें',
    resume: 'इस डिवाइस के रिकॉर्ड हटा दिए गए हैं। आप नया वर्कस्पेस शुरू कर सकते हैं।',
  },
  mr: {
    clear: 'या डिव्हाइसवरील खात्यांचा डेटा हटवा',
    confirm: 'या ब्राउझरमधील सर्व E-CHAKRA खात्यांच्या नोंदी, मसुदे, फोटो व रेकॉर्डिंग कायमचे हटवायचे? या नोंदी परत मिळवता येणार नाहीत.',
    reopen: 'रिकामी कार्यजागा उघडा',
    resume: 'या डिव्हाइसवरील नोंदी हटवल्या आहेत. तुम्ही नवी कार्यजागा सुरू करू शकता.',
  },
};
function deviceCopy(lang: Lang) {
  if (!isPagesApp) return copy[lang];
  const labels = { ...copy[lang], ...localCopy[lang] };
  if (!isPractice) return labels;
  const practice = {
    en: ['Clear practice data', 'Delete the practice records, photos and drafts in this browser?', 'Restart practice', 'Practice data has been cleared. Restart with a sample lot.'],
    hi: ['अभ्यास डेटा हटाएं', 'इस ब्राउज़र के अभ्यास रिकॉर्ड, फोटो और ड्राफ़्ट हटाएं?', 'अभ्यास फिर शुरू करें', 'अभ्यास डेटा हटा दिया गया है। नमूना खेप से फिर शुरू करें।'],
    mr: ['सरावाचा डेटा हटवा', 'या ब्राउझरमधील सरावाच्या नोंदी, फोटो आणि मसुदे हटवायचे?', 'सराव पुन्हा सुरू करा', 'सरावाचा डेटा हटवला आहे. नमुना खेपेसह पुन्हा सुरू करा.'],
  }[lang];
  return { ...labels, clear: practice[0], confirm: practice[1], reopen: practice[2], resume: practice[3] };
}

export function ClearDeviceButton({ lang }: { lang: Lang }) {
  const [failed, setFailed] = useState(false);
  const t = deviceCopy(lang);
  return <>
    <button className="btn danger" type="button" onClick={() => {
      if (window.confirm(t.confirm)) void clearDeviceData().catch(() => setFailed(true));
    }}>{t.clear}</button>
    {failed && <p role="alert">{t.error}</p>}
  </>;
}

function view() {
  if (deviceIsActive()) return 'active';
  return deviceMarker().startsWith('clearing:') ? 'clearing' : 'paused';
}
const serverView = () => 'loading';
export function DeviceGate({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(watchDevice, view, serverView);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (state === 'loading') return <main className="card" aria-busy="true">E-CHAKRA</main>;
  if (state === 'active') return children;
  let lang: Lang = 'hi';
  try {
    const stored = localStorage.getItem(languageKey);
    if (stored === 'mr' || stored === 'en') lang = stored;
  } catch {}
  const t = deviceCopy(lang);
  const clearing = state === 'clearing';
  async function proceed() {
    setBusy(true);
    setFailed(false);
    try { await (clearing ? clearDeviceData() : reopenDevice()); }
    catch { setFailed(true); }
    finally { setBusy(false); }
  }
  return <main className="app-layout" lang={lang}>
    <section className="card stack" style={{gridColumn: '1 / -1'}}>
      <strong>E-CHAKRA</strong>
      <h1>{clearing ? t.clearing : t.paused}</h1>
      <p>{clearing ? t.wait : t.resume}</p>
      {failed && <p role="alert">{t.error}</p>}
      <button className="btn secondary" disabled={busy} onClick={() => void proceed()}>{clearing ? t.retry : t.reopen}</button>
    </section>
  </main>;
}
