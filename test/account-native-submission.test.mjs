import test from 'node:test';
import assert from 'node:assert/strict';
import { bindNativeAccountSubmission } from '../components/account-access-controller.js';

class Control extends EventTarget {
  constructor(fields = {}) { super(); this.attributes = new Map(); Object.assign(this, fields); }
  setAttribute(name, value) { this.attributes.set(name, value); }
  removeAttribute(name) { this.attributes.delete(name); }
}
const dispatch = (target, type, fields) => target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), fields));

test('native account submission admits one action across Enter and click and preserves successful controls', () => {
  const page = new EventTarget();
  const form = new Control({ ownerDocument: { defaultView: page } });
  const primary = new Control({ name: 'decision', value: 'password', textContent: 'Allow and sign in' });
  const implicit = new Control({ name: 'decision', value: 'password', hidden: true });
  const provider = new Control({ name: 'decision', value: 'google' });
  const cancel = new Control({ name: 'decision', value: 'deny' });
  const email = new Control({ name: 'email', value: 'test@example.invalid' });
  const permission = new Control({ name: 'permission', value: 'offline_access' });
  const locked = new Control({ disabled: true });
  const controls = [implicit, primary, provider, cancel, email, permission, locked];
  form.querySelector = () => primary;
  form.querySelectorAll = () => controls;
  const dispose = bindNativeAccountSubmission(null, form);
  for (const submitter of [implicit, primary, provider, cancel, null]) {
    assert.equal(dispatch(form, 'submit', { submitter }), true);
    assert.equal(dispatch(form, 'submit', { submitter: primary }), false);
    const data = new FormData();
    for (const field of [email, permission, submitter].filter(Boolean)) {
      if (!field.disabled) data.append(field.name, field.value);
    }
    dispatch(form, 'formdata', { formData: data });
    assert.deepEqual(data.getAll('decision'), [submitter?.value ?? 'password']);
    assert.equal(data.get('email'), email.value);
    assert.equal(data.get('permission'), permission.value);
    assert.ok(controls.every(control => control.disabled));
    const visible = submitter && !submitter.hidden ? submitter : primary;
    assert.equal(visible.attributes.get('aria-busy'), 'true');
    assert.equal(primary.textContent, 'Allow and sign in');
    assert.equal(dispatch(form, 'submit', { submitter: implicit }), false);
    dispatch(page, 'pageshow', { persisted: true });
    assert.equal(visible.disabled, false);
    assert.equal(locked.disabled, true);
  }
  dispose();
});
