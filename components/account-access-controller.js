import { createComponentEvents } from './component-events.js';
export function bindAccountPasswordVisibility(bindEvent, form) {
  const router = createComponentEvents(bindEvent);
  form.querySelectorAll?.('[data-account-funnel-password-toggle]').forEach((button) => {
    router.bind(button, 'click', (event) => {
      event.preventDefault?.();
      const input = button.closest?.('.bb-field__input-wrap')?.querySelector?.('input');
      if (!input) return;
      const nextVisible = input.type !== 'text';
      input.type = nextVisible ? 'text' : 'password';
      button.querySelector?.('[data-account-funnel-password-icon="show"]')?.toggleAttribute?.('hidden', nextVisible);
      button.querySelector?.('[data-account-funnel-password-icon="hide"]')?.toggleAttribute?.('hidden', !nextVisible);
      button.setAttribute?.('aria-pressed', String(nextVisible));
      const label = `${nextVisible ? 'Hide' : 'Show'} ${input.closest?.('.bb-field')?.querySelector?.('.bb-field__label')?.textContent || 'password'}`;
      button.setAttribute?.('aria-label', label);
      button.setAttribute?.('title', label);
    });
  });
  return () => router.destroy();
}

export function showError(form, message = '') {
  const error = form?.querySelector?.('[data-account-funnel-error]');
  if (!error) return;
  error.textContent = String(message || '');
  error.hidden = !message;
}
export function clearFieldError(input) {
  const field = input?.closest?.('[data-account-funnel-field]');
  const error = field?.querySelector?.('[data-account-funnel-field-error]');
  field?.classList?.remove?.('bb-field--error');
  input?.removeAttribute?.('aria-invalid');
  if (error) { error.textContent = ''; error.hidden = true; }
}
export function showFieldError(form, name, message) {
  const input = form?.querySelector?.(`[name="${name}"]`);
  const field = input?.closest?.('[data-account-funnel-field]');
  const error = field?.querySelector?.('[data-account-funnel-field-error]');
  if (!input || !field || !error) return false;
  field.classList?.add?.('bb-field--error');
  input.setAttribute?.('aria-invalid', 'true');
  error.textContent = String(message || ''); error.hidden = false;
  input.focus?.(); return true;
}
export function clearConsentError(form) {
  const field = form?.querySelector?.('[data-account-funnel-consent-field]');
  const input = field?.querySelector?.('[data-account-funnel-consent]');
  const error = field?.querySelector?.('[data-account-funnel-consent-error]');
  field?.classList?.remove?.('bb-checkbox-field--error');
  input?.removeAttribute?.('aria-invalid');
  if (error) { error.textContent = ''; error.hidden = true; }
}
export function showConsentError(form, message) {
  const field = form?.querySelector?.('[data-account-funnel-consent-field]');
  const input = field?.querySelector?.('[data-account-funnel-consent]');
  const error = field?.querySelector?.('[data-account-funnel-consent-error]');
  if (!field || !input || !error) return false;
  field.classList?.add?.('bb-checkbox-field--error');
  input.setAttribute?.('aria-invalid', 'true');
  error.textContent = String(message || ''); error.hidden = false;
  input.focus?.(); return true;
}
export function clearValidationErrors(form) {
  form?.querySelectorAll?.('[data-account-funnel-field] input').forEach(clearFieldError);
  clearConsentError(form); showError(form);
}
const pendingForms = new WeakMap();

export function setPending(form, pending, pendingLabel = 'Continuing', action = form?.querySelector?.('[data-account-funnel-submit]')) {
  if (!form) return;
  const previous = pendingForms.get(form);
  if (pending && !previous) {
    const controls = [...form.querySelectorAll('button, input')].filter(control => !control.disabled);
    const label = action?.querySelector?.('.bb-workspace-control-label') ?? action;
    pendingForms.set(form, { controls, action, label, text: pendingLabel ? label?.textContent : null });
    form.setAttribute('aria-busy', 'true');
    action?.setAttribute('aria-busy', 'true');
    controls.forEach(control => { control.disabled = true; });
    if (pendingLabel && label) label.textContent = pendingLabel;
  } else if (!pending && previous) {
    form.setAttribute('aria-busy', 'false');
    previous.action?.removeAttribute('aria-busy');
    previous.controls.forEach(control => { control.disabled = false; });
    if (previous.text != null && previous.label) previous.label.textContent = previous.text;
    pendingForms.delete(form);
  }
}

export function bindNativeAccountSubmission(bindEvent, form) {
  const events = createComponentEvents(bindEvent);
  let submission;
  events.bind(form, 'submit', event => {
    if (submission) { event.preventDefault(); return; }
    if (event.defaultPrevented) return;
    const primary = form.querySelector('[data-account-funnel-submit]');
    const submitter = event.submitter ?? primary;
    submission = { submitter, action: submitter.hidden ? primary : submitter };
    // A later listener can cancel the native navigation before formdata.
    queueMicrotask(() => { if (event.defaultPrevented) submission = undefined; });
  });
  events.bind(form, 'formdata', event => {
    if (!submission || pendingForms.has(form)) return;
    const { submitter, action } = submission;
    if (submitter.name && !event.formData.has(submitter.name)) event.formData.append(submitter.name, submitter.value);
    // Successful controls are now serialized. Disabling them earlier loses the
    // credentials, permissions and submitter in a native form POST.
    setPending(form, true, null, action);
  });
  events.bind(form.ownerDocument.defaultView, 'pageshow', event => {
    if (!event.persisted) return;
    submission = undefined;
    setPending(form, false);
  });
  return () => { events.destroy(); setPending(form, false); };
}
export function bindAccountFieldErrors(bindEvent, form) {
  const events = createComponentEvents(bindEvent);
  form.querySelectorAll?.('[data-account-funnel-field] input').forEach(input => {
    events.bind(input, 'input', () => { clearFieldError(input); showError(form); });
  });
  return () => events.destroy();
}
