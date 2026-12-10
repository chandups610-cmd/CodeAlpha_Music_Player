/**
 * ============================================================================
 * AuraWave - Auth View (#login, #signup)
 * Complete implementation with easy login, inline creation panel,
 * demo password reset, provider detection, and security rules.
 * ============================================================================
 */

window.AuraViews = window.AuraViews || {};

const AuthView = {
  title: 'Authentication',

  async render(params = {}) {
    const hash = window.location.hash || '';
    const isSignup = (params.mode === 'signup' || hash.startsWith('#signup'));
    const Auth = window.AuraAuth || window.Auth;

    // Preload Google script if client ID is configured
    if (window.AUTH_CONFIG && window.AUTH_CONFIG.googleClientId && !window.AUTH_CONFIG.googleClientId.startsWith('PASTE_')) {
      if (Auth && typeof Auth.loadGoogleScript === 'function') {
        Auth.loadGoogleScript().catch(() => {});
      }
    }

    // Main page container
    const page = document.createElement('div');
    page.className = 'auth-page';

    // Auth card
    const card = document.createElement('div');
    card.className = 'auth-card';
    page.appendChild(card);

    // 1. Brand Link
    const brand = document.createElement('a');
    brand.className = 'auth-brand';
    brand.href = isSignup ? '#signup' : '#login';
    brand.setAttribute('aria-label', 'AuraWave');
    brand.innerHTML = `
      <svg class="logo-svg" viewBox="0 0 32 32" width="28" height="28" fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="14" stroke="url(#auth-logo-grad)" stroke-width="2.5" />
        <path d="M10 16C10 12.6863 12.6863 10 16 10C19.3137 10 22 12.6863 22 16" stroke="url(#auth-logo-grad)" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M12.5 19C12.5 17.067 14.067 15.5 16 15.5C17.933 15.5 19.5 17.067 19.5 19" stroke="url(#auth-logo-grad)" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="16" cy="21.5" r="1.5" fill="url(#auth-logo-grad)"/>
        <defs>
          <linearGradient id="auth-logo-grad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
            <stop stop-color="#8b5cf6"/>
            <stop offset="0.5" stop-color="#ec4899"/>
            <stop offset="1" stop-color="#06b6d4"/>
          </linearGradient>
        </defs>
      </svg>
    `;
    const brandName = document.createElement('span');
    brandName.textContent = 'AuraWave';
    brand.appendChild(brandName);
    card.appendChild(brand);

    // 2. Heading
    const title = document.createElement('h1');
    title.className = 'auth-title';
    title.textContent = isSignup ? 'Create your account' : 'Welcome back';
    card.appendChild(title);

    // 3. Subtitle
    const sub = document.createElement('p');
    sub.className = 'auth-sub';
    sub.textContent = 'Free demo account. Your data stays in this browser.';
    card.appendChild(sub);

    // 4. Social Demo Buttons
    const social = document.createElement('div');
    social.className = 'auth-social';

    const googleBtn = document.createElement('button');
    googleBtn.type = 'button';
    googleBtn.className = 'btn btn-outline';
    googleBtn.id = 'auth-google-btn';
    googleBtn.setAttribute('data-provider', 'google');
    googleBtn.dataset.provider = 'google';
    googleBtn.innerHTML = `
      <i class="fa-brands fa-google" aria-hidden="true" style="margin-right:6px;"></i>
      <span class="social-text-long">Continue with Google</span>
      <span class="social-text-short">Google</span>
    `;

    const appleBtn = document.createElement('button');
    appleBtn.type = 'button';
    appleBtn.className = 'btn btn-outline';
    appleBtn.id = 'auth-apple-btn';
    appleBtn.setAttribute('data-provider', 'apple');
    appleBtn.dataset.provider = 'apple';
    appleBtn.innerHTML = `
      <i class="fa-brands fa-apple" aria-hidden="true" style="margin-right:6px;font-size:16px;"></i>
      <span class="social-text-long">Continue with Apple</span>
      <span class="social-text-short">Apple</span>
    `;

    social.appendChild(googleBtn);
    social.appendChild(appleBtn);
    card.appendChild(social);

    // Step 6: Localhost demo mode notice under Google button
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const hasGoogleClientId = window.AUTH_CONFIG && window.AUTH_CONFIG.googleClientId && !window.AUTH_CONFIG.googleClientId.startsWith('PASTE_');
    if (!hasGoogleClientId && isLocalhost && !isSignup) {
      const demoNote = document.createElement('p');
      demoNote.className = 'auth-demo-mode-note';
      demoNote.textContent = 'Google sign-in runs in demo mode. Add a Google Client ID in js/auth.js to enable real Gmail sign-in.';
      card.appendChild(demoNote);
    }

    // 5. Divider
    const divider = document.createElement('div');
    divider.className = 'auth-divider';
    const dividerSpan = document.createElement('span');
    dividerSpan.textContent = 'or with email';
    divider.appendChild(dividerSpan);
    card.appendChild(divider);

    // 6. Form
    const form = document.createElement('form');
    form.id = 'auth-form';
    form.noValidate = true;

    // Field: Profile name (signup only)
    if (isSignup) {
      const nameField = document.createElement('div');
      nameField.className = 'field';
      nameField.dataset.field = 'name';

      const nameLabel = document.createElement('label');
      nameLabel.htmlFor = 'auth-name';
      nameLabel.textContent = 'Profile name';

      const nameInput = document.createElement('input');
      nameInput.id = 'auth-name';
      nameInput.name = 'name';
      nameInput.type = 'text';
      nameInput.autocomplete = 'name';
      nameInput.placeholder = 'e.g. Maya Chen';
      nameInput.setAttribute('aria-describedby', 'auth-name-msg');

      const nameMsg = document.createElement('p');
      nameMsg.className = 'field-msg';
      nameMsg.id = 'auth-name-msg';
      nameMsg.hidden = true;

      nameField.appendChild(nameLabel);
      nameField.appendChild(nameInput);
      nameField.appendChild(nameMsg);
      form.appendChild(nameField);
    }

    // Field: Email address (both)
    const emailField = document.createElement('div');
    emailField.className = 'field';
    emailField.dataset.field = 'email';

    const emailLabel = document.createElement('label');
    emailLabel.htmlFor = 'auth-email';
    emailLabel.textContent = 'Email address';

    // Step 7: Prefill remembered last email on login
    const rememberedEmail = (!isSignup && localStorage.getItem('aw_last_email')) || params.email || '';

    const emailInput = document.createElement('input');
    emailInput.id = 'auth-email';
    emailInput.name = 'email';
    emailInput.type = 'email';
    emailInput.autocomplete = 'username';
    emailInput.placeholder = 'name@domain.com';
    emailInput.value = rememberedEmail;
    emailInput.setAttribute('aria-describedby', 'auth-email-msg');

    const emailMsg = document.createElement('p');
    emailMsg.className = 'field-msg';
    emailMsg.id = 'auth-email-msg';
    emailMsg.hidden = true;

    // Step 4: Tip under email field on signup
    const emailTipMsg = document.createElement('p');
    emailTipMsg.className = 'auth-tip-msg';
    emailTipMsg.id = 'auth-email-tip';
    emailTipMsg.textContent = "Tip: choose a password just for AuraWave. Don't reuse your Gmail password.";
    emailTipMsg.hidden = !isSignup;

    emailField.appendChild(emailLabel);
    emailField.appendChild(emailInput);
    emailField.appendChild(emailMsg);
    if (isSignup) emailField.appendChild(emailTipMsg);
    form.appendChild(emailField);

    // Field: Password (both)
    const passField = document.createElement('div');
    passField.className = 'field';
    passField.dataset.field = 'password';

    const passHeader = document.createElement('div');
    passHeader.style.display = 'flex';
    passHeader.style.justifyContent = 'space-between';
    passHeader.style.alignItems = 'center';

    const passLabel = document.createElement('label');
    passLabel.htmlFor = 'auth-password';
    passLabel.textContent = 'Password';
    passHeader.appendChild(passLabel);

    // Step 5 & 7: Forgot password link on login
    let forgotLink = null;
    if (!isSignup) {
      forgotLink = document.createElement('button');
      forgotLink.type = 'button';
      forgotLink.className = 'btn-link forgot-pass-btn';
      forgotLink.textContent = 'Forgot password?';
      forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        openForgotPasswordModal(emailInput.value.trim());
      });
      passHeader.appendChild(forgotLink);
    }
    passField.appendChild(passHeader);

    const inputWrap = document.createElement('div');
    inputWrap.className = 'input-wrap';

    const passInput = document.createElement('input');
    passInput.id = 'auth-password';
    passInput.name = 'password';
    passInput.type = 'password';
    passInput.autocomplete = isSignup ? 'new-password' : 'current-password';
    passInput.placeholder = isSignup ? 'At least 8 characters' : 'Enter your password';
    passInput.setAttribute('aria-describedby', 'auth-password-msg');

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'input-toggle';
    toggleBtn.setAttribute('aria-label', 'Show password');
    toggleBtn.setAttribute('aria-pressed', 'false');
    toggleBtn.textContent = 'Show';

    inputWrap.appendChild(passInput);
    inputWrap.appendChild(toggleBtn);
    passField.appendChild(inputWrap);

    // Password strength bar (signup only)
    if (isSignup) {
      const strength = document.createElement('div');
      strength.className = 'strength';
      strength.id = 'auth-strength';
      strength.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 4; i++) {
        strength.appendChild(document.createElement('span'));
      }
      passField.appendChild(strength);
    }

    const passMsg = document.createElement('p');
    passMsg.className = 'field-msg';
    passMsg.id = 'auth-password-msg';
    passMsg.hidden = true;
    passField.appendChild(passMsg);

    form.appendChild(passField);

    // Fieldset: Plans (signup only)
    if (isSignup) {
      const plansFieldset = document.createElement('fieldset');
      plansFieldset.className = 'plans';

      const legend = document.createElement('legend');
      legend.textContent = 'Choose your demo plan';
      plansFieldset.appendChild(legend);

      // Free Plan Card
      const freeCard = document.createElement('label');
      freeCard.className = 'plan-card';

      const freeRadio = document.createElement('input');
      freeRadio.type = 'radio';
      freeRadio.name = 'plan';
      freeRadio.value = 'free';
      freeRadio.checked = true;

      const freeBody = document.createElement('span');
      freeBody.className = 'plan-body';
      const freeStrong = document.createElement('strong');
      freeStrong.textContent = 'Free';
      const freeSmall = document.createElement('small');
      freeSmall.textContent = 'Standard audio with all playlist features';
      freeBody.appendChild(freeStrong);
      freeBody.appendChild(freeSmall);

      freeCard.appendChild(freeRadio);
      freeCard.appendChild(freeBody);
      plansFieldset.appendChild(freeCard);

      // Premium Plan Card
      const premCard = document.createElement('label');
      premCard.className = 'plan-card';

      const premRadio = document.createElement('input');
      premRadio.type = 'radio';
      premRadio.name = 'plan';
      premRadio.value = 'premium';

      const premBody = document.createElement('span');
      premBody.className = 'plan-body';
      const premStrong = document.createElement('strong');
      premStrong.textContent = 'Premium ';
      const premTag = document.createElement('em');
      premTag.className = 'tag';
      premTag.textContent = 'Demo';
      premStrong.appendChild(premTag);

      const premSmall = document.createElement('small');
      premSmall.textContent = 'Hi-Fi audio, offline demo and Connect-lite';
      premBody.appendChild(premStrong);
      premBody.appendChild(premSmall);

      premCard.appendChild(premRadio);
      premCard.appendChild(premBody);
      plansFieldset.appendChild(premCard);

      form.appendChild(plansFieldset);
    }

    // Checkbox: Terms (signup only)
    if (isSignup) {
      const termsLabel = document.createElement('label');
      termsLabel.className = 'check';
      termsLabel.dataset.field = 'terms';

      const termsInput = document.createElement('input');
      termsInput.type = 'checkbox';
      termsInput.name = 'terms';
      termsInput.setAttribute('aria-describedby', 'auth-terms-msg');

      const termsSpan = document.createElement('span');
      termsSpan.textContent = 'I accept the demo terms of service and privacy disclaimer.';

      termsLabel.appendChild(termsInput);
      termsLabel.appendChild(termsSpan);
      form.appendChild(termsLabel);

      const termsMsg = document.createElement('p');
      termsMsg.className = 'field-msg';
      termsMsg.id = 'auth-terms-msg';
      termsMsg.hidden = true;
      form.appendChild(termsMsg);
    }

    // Checkbox: Remember me (login only)
    if (!isSignup) {
      const remLabel = document.createElement('label');
      remLabel.className = 'check';
      remLabel.dataset.field = 'remember';

      const remInput = document.createElement('input');
      remInput.type = 'checkbox';
      remInput.name = 'remember';
      remInput.checked = true;

      const remSpan = document.createElement('span');
      remSpan.textContent = 'Remember me';

      remLabel.appendChild(remInput);
      remLabel.appendChild(remSpan);
      form.appendChild(remLabel);
    }

    // Form general error message
    const formError = document.createElement('p');
    formError.className = 'form-error';
    formError.id = 'auth-form-error';
    formError.setAttribute('role', 'alert');
    formError.hidden = true;
    form.appendChild(formError);

    // Callout panel container for NO_ACCOUNT
    const calloutPanel = document.createElement('div');
    calloutPanel.className = 'auth-callout-panel';
    calloutPanel.id = 'auth-no-account-panel';
    calloutPanel.hidden = true;
    form.appendChild(calloutPanel);

    // Submit button
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = 'btn btn-primary btn-block';
    submitBtn.id = 'auth-submit';
    submitBtn.textContent = isSignup ? 'Create account' : 'Log in';
    form.appendChild(submitBtn);

    // Step 7: One muted line under the form
    const mutedHint = document.createElement('p');
    mutedHint.className = 'auth-muted-hint';
    mutedHint.textContent = 'Use the email and password you created on AuraWave, or choose Continue with Google. Accounts are stored in this browser only.';
    form.appendChild(mutedHint);

    card.appendChild(form);

    // 7. Guest Button
    const guestBtn = document.createElement('button');
    guestBtn.type = 'button';
    guestBtn.className = 'btn btn-ghost btn-block';
    guestBtn.id = 'auth-guest';
    guestBtn.textContent = 'Continue as guest';
    card.appendChild(guestBtn);

    // 8. Mode Switch Line
    const switchP = document.createElement('p');
    switchP.className = 'auth-switch';
    if (isSignup) {
      switchP.textContent = 'Already have an account? ';
      const link = document.createElement('a');
      link.href = '#login';
      link.textContent = 'Log in';
      switchP.appendChild(link);
    } else {
      switchP.textContent = 'New to AuraWave? ';
      const link = document.createElement('a');
      link.href = '#signup';
      link.textContent = 'Create an account';
      switchP.appendChild(link);
    }
    card.appendChild(switchP);

    // Step 7: Reset demo data button
    const resetWrap = document.createElement('p');
    resetWrap.className = 'auth-reset-wrap';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn-link auth-reset-btn';
    resetBtn.textContent = 'Reset demo data';
    resetBtn.addEventListener('click', () => {
      const modalApi = window.Modal || window.AuraModal;
      if (!modalApi) return;
      modalApi.confirm({
        title: 'Reset Demo Data?',
        message: 'This will clear all demo users and sessions from this browser. Local accounts will be removed.',
        confirmText: 'Reset data',
        cancelText: 'Cancel',
        danger: true,
        onConfirm: () => {
          if (Auth) Auth.resetDemoData();
          emailInput.value = '';
          passInput.value = '';
          clearErrors();
          if (window.showToast) window.showToast('Demo data reset');
        }
      });
    });
    resetWrap.appendChild(resetBtn);
    card.appendChild(resetWrap);

    // 9. Disclaimer Note
    const note = document.createElement('p');
    note.className = 'auth-note';
    note.textContent = 'Demo authentication for a portfolio project. Do not use a real password.';
    card.appendChild(note);

    // ========================================================================
    // Validation & Interactivity
    // ========================================================================

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const validators = {
      name:     (v) => (v.trim().length >= 2 ? '' : 'Enter your profile name (at least 2 characters).'),
      email:    (v) => (EMAIL_RE.test(v.trim().toLowerCase()) ? '' : 'Enter a valid email address.'),
      password: (v) => isSignup
        ? (v.length >= 8 ? '' : 'Password must be at least 8 characters.')
        : (v.length > 0 ? '' : 'Please enter your password.'),
      terms:    (checked) => (checked ? '' : 'Please accept the demo terms to continue.'),
    };
    const touched = new Set();

    function setFieldError(name, message, isHtmlNode = false) {
      const input = form.elements[name];
      const msg = card.querySelector(`#auth-${name}-msg`);
      if (!msg) return;
      msg.textContent = '';
      if (typeof message === 'string') {
        msg.textContent = message;
      } else if (message instanceof Node) {
        msg.appendChild(message);
      }
      msg.hidden = !message;
      if (input) {
        (input.length && input.type !== 'radio' ? [...input] : [input]).forEach((el) => {
          if (el.setAttribute) el.setAttribute('aria-invalid', message ? 'true' : 'false');
        });
      }
    }

    function clearErrors() {
      setFieldError('name', '');
      setFieldError('email', '');
      setFieldError('password', '');
      setFieldError('terms', '');
      formError.hidden = true;
      formError.textContent = '';
      calloutPanel.hidden = true;
      calloutPanel.textContent = '';
    }

    function validateField(name) {
      const input = form.elements[name];
      if (!input) return true;
      const value = name === 'terms' ? input.checked : (input.value || '');
      const message = validators[name] ? validators[name](value) : '';
      setFieldError(name, touched.has(name) ? message : '');
      return !message;
    }

    function passwordScore(p) {
      let s = 0;
      if (p.length >= 8) s++;
      if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
      if (/\d/.test(p)) s++;
      if (/[^A-Za-z0-9]/.test(p) || p.length >= 12) s++;
      return s;
    }

    const activeFields = isSignup ? ['name', 'email', 'password', 'terms'] : ['email', 'password'];

    // Wire validation events
    activeFields.forEach(name => {
      const input = form.elements[name];
      if (!input) return;

      input.addEventListener('blur', () => {
        touched.add(name);
        validateField(name);
      });

      input.addEventListener('input', () => {
        if (touched.has(name)) {
          validateField(name);
        }
        if (name === 'password' && isSignup) {
          const strengthEl = card.querySelector('#auth-strength');
          if (strengthEl) {
            strengthEl.dataset.score = String(passwordScore(input.value));
          }
        }
      });

      if (name === 'terms') {
        input.addEventListener('change', () => {
          if (touched.has(name)) {
            validateField(name);
          }
        });
      }
    });

    // Step 7: Password Show/Hide toggle keeps focus
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const isPw = passInput.type === 'password';
      passInput.type = isPw ? 'text' : 'password';
      toggleBtn.textContent = isPw ? 'Hide' : 'Show';
      toggleBtn.setAttribute('aria-label', isPw ? 'Hide password' : 'Show password');
      toggleBtn.setAttribute('aria-pressed', isPw ? 'true' : 'false');
      passInput.focus();
    });

    // Step 5: Forgot Password Modal Function
    function openForgotPasswordModal(prefilledEmail = '') {
      const modalApi = window.Modal || window.AuraModal;
      if (!modalApi) return;

      const modalBody = document.createElement('div');
      modalBody.className = 'forgot-modal-body';

      const step1 = document.createElement('div');
      step1.className = 'forgot-step-1';

      const desc = document.createElement('p');
      desc.className = 'auth-sub';
      desc.textContent = 'Enter your email address to reset your demo account password.';
      step1.appendChild(desc);

      const field = document.createElement('div');
      field.className = 'field';
      field.style.marginTop = '14px';

      const label = document.createElement('label');
      label.htmlFor = 'forgot-email-input';
      label.textContent = 'Email address';

      const input = document.createElement('input');
      input.id = 'forgot-email-input';
      input.type = 'email';
      input.className = 'form-input';
      input.value = prefilledEmail;
      input.placeholder = 'name@domain.com';

      const errEl = document.createElement('p');
      errEl.className = 'field-msg text-danger';
      errEl.id = 'forgot-email-err';
      errEl.hidden = true;

      field.appendChild(label);
      field.appendChild(input);
      field.appendChild(errEl);
      step1.appendChild(field);
      modalBody.appendChild(step1);

      const step2 = document.createElement('div');
      step2.className = 'forgot-step-2';
      step2.hidden = true;
      modalBody.appendChild(step2);

      let currentTargetEmail = '';

      const handleStep1Submit = () => {
        errEl.hidden = true;
        errEl.textContent = '';
        const clean = Auth ? Auth.normalizeEmail(input.value) : input.value.trim().toLowerCase();
        if (!clean || !EMAIL_RE.test(clean)) {
          errEl.textContent = 'Enter a valid email address.';
          errEl.hidden = false;
          input.focus();
          return false;
        }

        const users = Auth ? Auth.loadUsers() : [];
        const matches = users.filter(u => (Auth ? Auth.normalizeEmail(u.email) : u.email.trim().toLowerCase()) === clean);
        const userWithPw = matches.find(u => u.hash);

        if (!userWithPw) {
          errEl.textContent = 'No account found for this email.';
          errEl.hidden = false;
          input.focus();
          return false;
        }

        // Transition to step 2
        currentTargetEmail = clean;
        step1.hidden = true;
        renderStep2(step2, currentTargetEmail);
        return false;
      };

      function renderStep2(container, email) {
        container.textContent = '';
        container.hidden = false;

        const note = document.createElement('p');
        note.className = 'auth-sub';
        note.style.marginBottom = '14px';
        note.textContent = 'Demo reset: AuraWave has no email server, so you can set a new password directly in this browser.';

        const newPassField = document.createElement('div');
        newPassField.className = 'field';
        const newPassLabel = document.createElement('label');
        newPassLabel.htmlFor = 'forgot-new-pass';
        newPassLabel.textContent = 'New password';
        const newPassInput = document.createElement('input');
        newPassInput.id = 'forgot-new-pass';
        newPassInput.type = 'password';
        newPassInput.placeholder = 'At least 8 characters';
        newPassField.appendChild(newPassLabel);
        newPassField.appendChild(newPassInput);

        const confPassField = document.createElement('div');
        confPassField.className = 'field';
        confPassField.style.marginTop = '12px';
        const confPassLabel = document.createElement('label');
        confPassLabel.htmlFor = 'forgot-conf-pass';
        confPassLabel.textContent = 'Confirm new password';
        const confPassInput = document.createElement('input');
        confPassInput.id = 'forgot-conf-pass';
        confPassInput.type = 'password';
        confPassInput.placeholder = 'At least 8 characters';
        confPassField.appendChild(confPassLabel);
        confPassField.appendChild(confPassInput);

        const step2Err = document.createElement('p');
        step2Err.className = 'field-msg text-danger';
        step2Err.style.marginTop = '10px';
        step2Err.hidden = true;

        container.appendChild(note);
        container.appendChild(newPassField);
        container.appendChild(confPassField);
        container.appendChild(step2Err);

        const footer = document.getElementById('modal-footer') || document.querySelector('.modal-actions');
        if (footer) {
          const primaryBtn = footer.querySelector('.btn-modal.primary, .btn-primary');
          if (primaryBtn) {
            primaryBtn.textContent = 'Set new password';
            primaryBtn.onclick = async () => {
              step2Err.hidden = true;
              step2Err.textContent = '';
              const p1 = newPassInput.value;
              const p2 = confPassInput.value;
              if (p1.length < 8) {
                step2Err.textContent = 'Password must be at least 8 characters long.';
                step2Err.hidden = false;
                newPassInput.focus();
                return;
              }
              if (p1 !== p2) {
                step2Err.textContent = 'Passwords do not match.';
                step2Err.hidden = false;
                confPassInput.focus();
                return;
              }
              try {
                if (Auth) {
                  await Auth.resetPassword({ email: currentTargetEmail, newPassword: p1 });
                }
                modalApi.close();
                if (window.showToast) window.showToast('Password updated. Please log in with your new password.');
                emailInput.value = currentTargetEmail;
                passInput.value = '';
                passInput.focus();
              } catch (err) {
                step2Err.textContent = err.message || 'Failed to update password.';
                step2Err.hidden = false;
              }
            };
          }
        }

        setTimeout(() => newPassInput.focus(), 50);
      }

      modalApi.show({
        title: 'Reset Password',
        content: modalBody,
        buttons: [
          { text: 'Cancel', primary: false, onClick: () => modalApi.close() },
          { text: 'Continue', primary: true, onClick: handleStep1Submit }
        ]
      });

      setTimeout(() => input.focus(), 60);
    }

    // ========================================================================
    // Form Submit Handler
    // ========================================================================
    let isSubmitting = false;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      clearErrors();

      // Mark active fields touched
      activeFields.forEach(f => touched.add(f));

      let isValid = true;
      let firstInvalid = null;

      activeFields.forEach(f => {
        const valid = validateField(f);
        if (!valid) {
          isValid = false;
          if (!firstInvalid) firstInvalid = form.elements[f];
        }
      });

      if (!isValid) {
        if (firstInvalid && typeof firstInvalid.focus === 'function') {
          firstInvalid.focus();
        }
        return;
      }

      isSubmitting = true;
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.disabled = true;
      submitBtn.textContent = isSignup ? 'Creating account...' : 'Logging in...';

      try {
        const emailVal = form.elements['email'].value;
        const passVal = form.elements['password'].value;
        const cleanEmail = Auth ? Auth.normalizeEmail(emailVal) : emailVal.trim().toLowerCase();

        if (isSignup) {
          const nameVal = form.elements['name'].value.trim();
          const planVal = form.elements['plan'] ? form.elements['plan'].value : 'free';

          await Auth.signUpWithEmail({
            name: nameVal,
            email: cleanEmail,
            password: passVal,
            plan: planVal
          });

          if (window.showToast) window.showToast(`Account created. Welcome, ${nameVal}`);
          const dest = (Auth && Auth.consumeReturnTarget()) || '#home';
          window.location.replace(dest);
        } else {
          // Login flow
          const rememberVal = form.elements['remember'] ? form.elements['remember'].checked : true;
          const result = await Auth.loginWithEmail({
            email: cleanEmail,
            password: passVal,
            remember: rememberVal
          });

          if (result.ok) {
            if (window.showToast) window.showToast(`Welcome back, ${result.user.name}`);
            const dest = (Auth && Auth.consumeReturnTarget()) || '#home';
            window.location.replace(dest);
            return;
          }

          // Handle failure codes
          if (result.code === 'NO_ACCOUNT') {
            calloutPanel.textContent = '';
            calloutPanel.hidden = false;

            const msg = document.createElement('p');
            msg.className = 'auth-callout-text';
            msg.textContent = `No AuraWave account found for ${cleanEmail} in this browser.`;
            calloutPanel.appendChild(msg);

            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'auth-callout-actions';

            // Button 1: Create account with these details
            const createBtn = document.createElement('button');
            createBtn.type = 'button';
            createBtn.className = 'btn btn-primary btn-sm';
            createBtn.textContent = 'Create account with these details';
            createBtn.addEventListener('click', async () => {
              if (passVal.length >= 8) {
                try {
                  createBtn.disabled = true;
                  createBtn.textContent = 'Creating account...';
                  const namePart = cleanEmail.split('@')[0];
                  const autoName = namePart ? namePart.charAt(0).toUpperCase() + namePart.slice(1) : 'Listener';
                  const salt = Auth.randomSalt();
                  const hash = await Auth.hashPassword(passVal, salt);

                  const newUser = {
                    id: 'usr_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
                    name: autoName,
                    email: cleanEmail,
                    avatar: Auth.DEFAULT_AVATARS[0],
                    plan: 'free',
                    salt,
                    hash,
                    createdAt: Date.now()
                  };

                  const users = Auth.loadUsers();
                  users.push(newUser);
                  Auth.saveUsers(users);
                  Auth.startSession(newUser, { remember: rememberVal });
                  Auth.migrateLegacyKeysIfFirstUser(newUser);
                  try { localStorage.setItem('aw_last_email', cleanEmail); } catch (_) {}

                  if (window.showToast) window.showToast(`Account created. Welcome, ${autoName}`);
                  const dest = Auth.consumeReturnTarget() || '#home';
                  window.location.replace(dest);
                } catch (err) {
                  createBtn.disabled = false;
                  createBtn.textContent = 'Create account with these details';
                  formError.textContent = err.message || 'Failed to create account.';
                  formError.hidden = false;
                }
              } else {
                // Password too short: redirect to signup with email prefilled
                window.location.hash = `#signup`;
                setTimeout(() => {
                  const sEmail = document.getElementById('auth-email');
                  const sPassMsg = document.getElementById('auth-password-msg');
                  if (sEmail) sEmail.value = cleanEmail;
                  if (sPassMsg) {
                    sPassMsg.textContent = 'Choose a password with at least 8 characters.';
                    sPassMsg.hidden = false;
                  }
                  const sPass = document.getElementById('auth-password');
                  if (sPass) sPass.focus();
                }, 100);
              }
            });
            actionsDiv.appendChild(createBtn);

            // Button 2 (if Gmail): Continue with Google
            const isGmail = cleanEmail.endsWith('@gmail.com') || cleanEmail.endsWith('@googlemail.com');
            if (isGmail) {
              const googleWrap = document.createElement('div');
              googleWrap.className = 'auth-google-quick-wrap';

              const googleHint = document.createElement('p');
              googleHint.className = 'auth-google-quick-hint';
              googleHint.textContent = 'Use your Google account instead. AuraWave never sees your Google password.';
              googleWrap.appendChild(googleHint);

              const quickGoogleBtn = document.createElement('button');
              quickGoogleBtn.type = 'button';
              quickGoogleBtn.className = 'btn btn-outline btn-sm auth-google-quick-btn';
              quickGoogleBtn.innerHTML = '<i class="fa-brands fa-google" aria-hidden="true" style="margin-right:6px;"></i> Continue with Google';
              quickGoogleBtn.addEventListener('click', () => {
                if (Auth && typeof Auth.onGoogleClick === 'function') {
                  Auth.onGoogleClick(quickGoogleBtn);
                }
              });
              googleWrap.appendChild(quickGoogleBtn);
              actionsDiv.appendChild(googleWrap);
            }

            calloutPanel.appendChild(actionsDiv);
          } else if (result.code === 'BAD_PASSWORD') {
            setFieldError('password', 'Incorrect password. Try again.');
            passInput.value = '';
            passInput.focus();
          } else if (result.code === 'PROVIDER_ONLY') {
            const provName = result.provider === 'google' ? 'Google' : result.provider === 'apple' ? 'Apple' : (result.provider || 'social');
            setFieldError('email', `This email was used with ${provName} sign-in. Use the ${provName} button above.`);
            const sBtn = card.querySelector(`[data-provider="${result.provider}"]`) || emailInput;
            if (sBtn) sBtn.focus();
          } else if (result.code === 'NO_CRYPTO') {
            formError.textContent = 'Secure login needs https or localhost. Open the site at http://localhost:8080.';
            formError.hidden = false;
          } else {
            formError.textContent = 'Something went wrong. Please try again.';
            formError.hidden = false;
            console.error('Login error:', result.error || result);
          }
        }
      } catch (err) {
        if (isSignup) {
          if (err.code === 'EMAIL_EXISTS' || (err.message && err.message.includes('already exists'))) {
            const span = document.createElement('span');
            span.textContent = 'An account with this email already exists. ';
            const loginLink = document.createElement('a');
            loginLink.href = '#login';
            loginLink.textContent = 'Log in instead.';
            loginLink.style.textDecoration = 'underline';
            loginLink.style.fontWeight = '700';
            span.appendChild(loginLink);
            setFieldError('email', span);
            emailInput.focus();
          } else if (err.message && err.message.includes('storage is enabled')) {
            formError.textContent = 'Could not save your account. Check that browser storage is enabled.';
            formError.hidden = false;
          } else {
            formError.textContent = err.message || 'Something went wrong. Please try again.';
            formError.hidden = false;
          }
        } else {
          formError.textContent = err.message || 'Something went wrong. Please try again.';
          formError.hidden = false;
          console.error('Auth error:', err);
        }
      } finally {
        isSubmitting = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.disabled = false;
        submitBtn.textContent = isSignup ? 'Create account' : 'Log in';
      }
    });

    // Guest button (one-click with loading state)
    guestBtn.addEventListener('click', () => {
      guestBtn.disabled = true;
      guestBtn.setAttribute('aria-busy', 'true');
      guestBtn.textContent = 'Entering as guest...';
      if (Auth) {
        Auth.continueAsGuest();
        if (window.showToast) window.showToast('Continuing as guest');
        const dest = Auth.consumeReturnTarget() || '#home';
        window.location.replace(dest);
      }
    });

    // Step 7: Auto-focus password if email is prefilled, otherwise focus email
    setTimeout(() => {
      if (!isSignup && emailInput.value.trim()) {
        passInput.focus();
      } else {
        const firstEmpty = activeFields
          .map(f => form.elements[f])
          .find(el => el && el.type !== 'checkbox' && el.type !== 'radio' && !el.value.trim());
        if (firstEmpty && typeof firstEmpty.focus === 'function') {
          firstEmpty.focus();
        }
      }
    }, 60);

    return page;
  }
};

// Global Exports
if (typeof window !== 'undefined') {
  window.AuthView = AuthView;
  window.AuraViews = window.AuraViews || {};
  window.AuraViews.auth = AuthView;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AuthView };
}
