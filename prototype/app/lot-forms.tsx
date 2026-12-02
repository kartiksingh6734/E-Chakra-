'use client';

import { cloneElement, useId, useState, type FormEvent, type ReactElement } from 'react';
import { NativeSelect } from '@/components/ui/native-select';
import { BUYERS, categoryOf, offerTotal, selectedOffer, unrecordedBalance, validBuyer, type Lot } from '@/lib/domain';
import type { Key } from '@/lib/i18n';

export function Field({ label, children, hint }: {
  label: string; children: ReactElement<{ id?: string; 'aria-describedby'?: string }>; hint?: string;
}) {
  const generatedId = useId();
  const id = children.props.id ?? generatedId;
  const hintId = hint ? id + '-hint' : undefined;
  return <div className="field"><label htmlFor={id}>{label}</label>
    {cloneElement(children, { id, 'aria-describedby': children.props['aria-describedby'] ?? hintId })}
    {hint && <small id={hintId}>{hint}</small>}
  </div>;
}

type FormProps = {
  lot: Lot;
  ledger?: boolean;
  disabled: boolean;
  t: (key: Key) => string;
  perform: (action: string, fields: Record<string, unknown>) => Promise<void>;
};

function defaultExpiry() {
  const date = new Date(Date.now() + 3 * 86400000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export function OfferForm({ lot, ledger, disabled, t, perform }: FormProps) {
  const category = categoryOf(lot.category);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const expiry = new Date(String(data.get('expires')));
    const buyer = ledger
      ? { buyerName: data.get('buyer'), expiresAt: Number.isFinite(expiry.getTime()) ? expiry.toISOString() : '' }
      : { buyerId: data.get('buyer') };
    void perform(ledger ? 'record_quote' : 'create_offer', {
      ...buyer, rate: Number(data.get('rate')),
      charge: Number(data.get('charge')), pickup: data.get('transport') === 'pickup',
    });
  }
  return <form className="card stack" onSubmit={submit}>
    <h2>{t(ledger ? 'recordQuote' : 'submitOffer')}</h2>
    {ledger ? <Field label={t('buyerName')}><input name="buyer" required minLength={2} maxLength={80}/></Field> :
    <Field label={t('buyer')}><NativeSelect name="buyer">
      {BUYERS.filter(buyer => validBuyer(lot, buyer.id)).map(buyer => <option key={buyer.id} value={buyer.id}>{buyer.name}</option>)}
    </NativeSelect></Field>}
    <div className="grid-2">
      <Field label={t('rate')+' / '+t(category.unit)}><input name="rate" required type="number" min=".01" max="1000000" step=".01" defaultValue={ledger ? undefined : category.rate}/></Field>
      <Field label={t('transport')}><input name="charge" required type="number" min="0" step=".01" defaultValue="0"/></Field>
    </div>
    <Field label={t('pickup')}><NativeSelect name="transport">
      <option value="pickup">{t('pickup')}</option><option value="dropoff">{t('dropoff')}</option>
    </NativeSelect></Field>
    {ledger && <Field label={t('validUntil')}><input name="expires" required type="datetime-local" defaultValue={defaultExpiry()}/></Field>}
    <button className="btn primary" disabled={disabled}>{t(ledger ? 'saveQuote' : 'submitOffer')}</button>
  </form>;
}

export function HandoverForm({ lot, ledger, disabled, t, perform }: FormProps) {
  const unit = categoryOf(lot.category).unit;
  const increment = unit === 'piece' ? 1 : 0.01;
  const offer = selectedOffer(lot);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void perform(ledger ? 'enter_handover' : 'propose_handover', {
      quantity: Number(data.get('quantity')), amount: Number(data.get('amount')), location: data.get('location'),
    });
  }
  return <form className="card stack" onSubmit={submit}>
    <h2>{t(ledger ? 'enterHandover' : 'propose')}</h2>
    <div className="grid-2">
      <Field label={t('actualQty')+' ('+t(unit)+')'}><input name="quantity" required type="number" min={increment} step={increment} max="100000" defaultValue={lot.quantity}/></Field>
      <Field label={t('finalAmount')}><input name="amount" required type="number" min=".01" step=".01" max="100000000" defaultValue={offer ? offerTotal(lot, offer) : ''}/></Field>
    </div>
    <Field label={t('handoverLocation')}><input name="location" required minLength={2} maxLength={150} defaultValue={lot.location}/></Field>
    <button className="btn primary" disabled={disabled}>{t(ledger ? 'enterHandover' : 'propose')}</button>
  </form>;
}

export function PaymentForm({ lot, ledger, disabled, t, perform }: FormProps) {
  const balance = unrecordedBalance(lot);
  const [method, setMethod] = useState('cash');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void perform(ledger ? 'log_payment' : 'record_payment', {
      amount: Number(data.get('amount')), method, reference: data.get('reference') ?? '',
    });
  }
  return <form className="stack" onSubmit={submit}>
    <h3>{t('recordPayment')}</h3>
    <div className="grid-2">
      <Field label={t('amount')}><input name="amount" required type="number" min=".01" step=".01" max={balance} defaultValue={balance}/></Field>
      <Field label={t('method')}><NativeSelect value={method} onChange={event => setMethod(event.target.value)}>
        <option value="cash">{t('cash')}</option><option value="upi">{t('upi')}</option>
      </NativeSelect></Field>
    </div>
    {method === 'upi' && <Field label={t('paymentRef')}><input name="reference" required minLength={4} maxLength={100}/></Field>}
    <p className="caption">{t('paymentHint')}</p>
    <button className="btn primary" disabled={disabled}>{t('recordPayment')}</button>
  </form>;
}
