/* お問い合わせ：確認→送信。配送サービスの受付と、実際の受信は区別します。 */
(() => {
  const form = document.querySelector('#contact-form');
  if (!form) return;
  const status = document.querySelector('#form-status');
  const fallback = document.querySelector('#contact-fallback');
  const emailLink = document.querySelector('#email-fallback');
  const action = document.querySelector('#notice-action');
  const modal = document.querySelector('#notice');
  const submit = form.querySelector('[type="submit"]');
  const settings = window.SITE_CONFIG || {};
  let preview = null;
  let sending = false;
  // 確認を取り消した入力が、別の案内ボタンで送信されないように解除。
  modal.addEventListener('close', () => { preview = null; });

  function readValues() {
    const data = new FormData(form);
    return {
      name: String(data.get('name') || '').trim(),
      company: String(data.get('company') || '').trim(),
      email: String(data.get('email') || '').trim(),
      message: String(data.get('message') || '').trim(),
      _honey: String(data.get('_honey') || ''),
    };
  }
  function messageText(data) {
    return `お名前：${data.name}\n会社名・屋号：${data.company || '未入力'}\nメール：${data.email}\n\n${data.message}`;
  }
  function prepareFallback(data) {
    emailLink.href = `mailto:${settings.contactEmail}?subject=${encodeURIComponent('【ウシオ企画】お問い合わせ')}&body=${encodeURIComponent(messageText(data))}`;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    const values = readValues();
    if (!values.name || !values.message || values._honey) {
      status.textContent = 'お名前とご相談内容を確認してください。';
      return;
    }
    preview = values;
    prepareFallback(values);
    showNotice('ご相談内容の確認', messageText(values), '#contact', 'この内容で送信する');
  });

  action.addEventListener('click', async event => {
    if (!preview || sending) return;
    event.preventDefault();
    const data = preview;
    preview = null;
    sending = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    fallback.hidden = true;
    status.textContent = '送信しています。画面を閉じずにお待ちください…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(settings.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          ...data,
          _subject: '【ウシオ企画】Webサイトからのお問い合わせ',
          _template: 'table',
        }),
      });
      const result = await response.json();
      const detail = String(result.message || '');
      // 確認メールの送付も200を返す場合があるため、HTTP成功だけでは完了にしません。
      if (/activat|confirm|verification/i.test(detail)) {
        status.textContent = '送信先の有効化がまだ完了していません。お手数ですが、下のメールまたはLINEからご連絡ください。入力内容は保持しています。';
        fallback.hidden = false;
        return;
      }
      if (!response.ok || ![true, 'true'].includes(result.success)) throw new Error('service');
      status.textContent = 'お問い合わせの送信を受け付けました。ご連絡をお待ちください。返信が届かない場合は迷惑メールフォルダもご確認いただき、LINEからお問い合わせください。';
      form.reset();
    } catch (error) {
      status.textContent = error.name === 'AbortError'
        ? '送信の受付結果を確認できませんでした。入力内容は保持しています。重複送信を避けるため、メールまたはLINEからお問い合わせください。'
        : '送信できませんでした。入力内容は保持しています。下のメールまたはLINEからご連絡いただけます。';
      prepareFallback(data);
      fallback.hidden = false;
    } finally {
      clearTimeout(timeout);
      sending = false;
      submit.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
  modal.addEventListener('close', () => { preview = null; });
  document.querySelector('#copy-message').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(messageText(readValues()));
      status.textContent = '入力内容をコピーしました。メールやLINEに貼り付けてご連絡ください。';
    } catch {
      status.textContent = 'コピーできませんでした。入力欄から内容を選択してコピーしてください。';
    }
  });
})();
