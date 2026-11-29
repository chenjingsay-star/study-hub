(() => {
  const storageKey = 'studyHub.scienceProgress.v1';

  function readProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveProgress(progress) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      // The study page remains usable if browser storage is unavailable.
    }
  }

  const quizCards = [...document.querySelectorAll('[data-quiz-id]')];
  if (quizCards.length) {
    const progress = readProgress();
    quizCards.forEach((card) => {
      const score = card.querySelector('.quiz-score strong');
      if (!score) return;
      const [earned, possible] = score.textContent.split('/').map((value) => Number(value.trim()));
      if (!Number.isFinite(earned) || !Number.isFinite(possible)) return;
      progress[card.dataset.quizId] = { score: earned, total: possible, completedAt: new Date().toISOString() };
    });
    saveProgress(progress);
  }

  document.querySelectorAll('[data-progress-dashboard]').forEach((dashboard) => {
    const progress = readProgress();
    const total = 4;
    const completed = Math.min(total, Object.keys(progress).length);
    const count = dashboard.querySelector('[data-progress-count]');
    const track = dashboard.querySelector('[data-progress-track]');
    const message = dashboard.querySelector('[data-progress-message]');
    if (count) count.textContent = `${completed} of ${total}`;
    if (track) {
      track.setAttribute('aria-valuenow', String(completed));
      const fill = track.querySelector('span');
      if (fill) fill.style.width = `${(completed / total) * 100}%`;
    }
    if (message) {
      const latest = Object.values(progress)
        .filter((item) => item && item.completedAt)
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
      message.textContent = latest
        ? `${completed === total ? 'All four quizzes complete — excellent work!' : `${completed} quiz${completed === 1 ? '' : 'zes'} completed.`} Latest score: ${latest.score}/${latest.total}.`
        : 'Choose a topic and take your first quiz when you’re ready.';
    }
  });

  const search = document.querySelector('[data-science-search]');
  if (search) {
    const cards = [...document.querySelectorAll('[data-search-card]')];
    const status = document.querySelector('[data-search-status]');
    const filter = () => {
      const query = search.value.trim().toLocaleLowerCase();
      let topics = 0;
      let quizzes = 0;
      cards.forEach((card) => {
        const text = `${card.dataset.searchText || ''} ${card.textContent}`.toLocaleLowerCase();
        const visible = !query || text.includes(query);
        card.hidden = !visible;
        if (visible && card.matches('.study-topic-card')) topics += 1;
        if (visible && card.matches('[data-quiz-id]')) quizzes += 1;
      });
      if (status) {
        status.textContent = query
          ? `Found ${topics} ${topics === 1 ? 'study topic' : 'study topics'} and ${quizzes} ${quizzes === 1 ? 'quiz' : 'quizzes'}.`
          : 'Showing all four study topics and quizzes.';
      }
    };
    search.addEventListener('input', filter);
  }

  const aiRoot = document.querySelector('[data-science-ai]');
  const aiForm = aiRoot?.querySelector('[data-ai-form]');
  if (aiForm) {
    const transcript = aiRoot.querySelector('[data-ai-messages]');
    const input = aiRoot.querySelector('[data-ai-input]');
    const fileInput = aiRoot.querySelector('[data-ai-file]');
    const uploadRow = aiRoot.querySelector('[data-ai-upload-row]');
    const countWrap = aiRoot.querySelector('[data-ai-count-wrap]');
    const status = aiRoot.querySelector('[data-ai-status]');
    const submit = aiRoot.querySelector('[data-ai-submit]');
    const submitLabel = aiRoot.querySelector('[data-ai-submit-label]');
    const messageLabel = aiRoot.querySelector('[data-ai-message-label]');
    const fileName = aiRoot.querySelector('[data-ai-file-name]');
    const uploadLabel = aiRoot.querySelector('[data-ai-upload-label]');
    const history = [];
    let mode = 'ask';

    function addTextMessage(role, text) {
      const article = document.createElement('article');
      article.className = `ai-message ${role === 'user' ? 'ai-message-user' : 'ai-message-assistant'}`;
      const label = document.createElement('span');
      label.className = 'ai-message-label';
      label.textContent = role === 'user' ? 'YOU' : 'TUTOR';
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      article.append(label, paragraph);
      transcript.append(article);
      transcript.scrollTop = transcript.scrollHeight;
      return article;
    }

    function renderGeneratedQuiz(host, quiz) {
      if (!quiz || !Array.isArray(quiz.questions) || !quiz.questions.length) {
        host.querySelector('p:last-child')?.insertAdjacentText('beforeend', ' The tutor could not format a quiz; please try again.');
        return;
      }
      const panel = document.createElement('section');
      panel.className = 'ai-generated-quiz';
      const title = document.createElement('h3');
      title.textContent = quiz.title || 'Your practice quiz';
      const focus = document.createElement('p');
      focus.className = 'ai-quiz-focus';
      focus.textContent = quiz.focus || 'Made to practise your topic.';
      const form = document.createElement('form');
      form.className = 'ai-generated-quiz-form';
      const result = document.createElement('p');
      result.className = 'ai-generated-result';
      result.setAttribute('aria-live', 'polite');

      quiz.questions.forEach((question, index) => {
        const fieldset = document.createElement('fieldset');
        fieldset.className = 'ai-generated-question';
        const legend = document.createElement('legend');
        legend.textContent = `${String(index + 1).padStart(2, '0')}  ${question.prompt}`;
        fieldset.append(legend);
        (question.choices || []).forEach((choice, choiceIndex) => {
          const label = document.createElement('label');
          label.className = 'ai-generated-choice';
          const radio = document.createElement('input');
          radio.type = 'radio';
          radio.name = `generated_${index}`;
          radio.value = String(choiceIndex);
          radio.required = true;
          const text = document.createElement('span');
          text.textContent = choice;
          label.append(radio, text);
          fieldset.append(label);
        });
        const explanation = document.createElement('p');
        explanation.className = 'ai-generated-explanation';
        explanation.hidden = true;
        explanation.textContent = `Answer: ${question.choices?.[question.answer] || ''}. ${question.explanation || ''}`;
        fieldset.append(explanation);
        form.append(fieldset);
      });

      const grade = document.createElement('button');
      grade.type = 'submit';
      grade.className = 'ai-send-button ai-grade-button';
      grade.textContent = 'Check my answers';
      form.append(grade, result);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        let score = 0;
        quiz.questions.forEach((question, index) => {
          const chosen = form.querySelector(`input[name="generated_${index}"]:checked`);
          const correct = Number(chosen?.value) === question.answer;
          if (correct) score += 1;
          const fieldset = form.querySelectorAll('.ai-generated-question')[index];
          fieldset.querySelector('.ai-generated-explanation').hidden = false;
          fieldset.classList.toggle('is-correct', correct);
          fieldset.classList.toggle('is-incorrect', !correct);
        });
        result.textContent = `You got ${score} of ${quiz.questions.length}. Read the explanations, then ask your tutor about anything that still feels tricky.`;
        grade.disabled = true;
      });

      panel.append(title, focus, form);
      host.append(panel);
      transcript.scrollTop = transcript.scrollHeight;
    }

    function setMode(nextMode) {
      mode = nextMode;
      aiRoot.querySelectorAll('[data-ai-mode]').forEach((button) => {
        const active = button.dataset.aiMode === mode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      uploadRow.hidden = mode === 'ask';
      countWrap.hidden = mode !== 'quiz';
      if (mode === 'ask' && fileInput.files?.length) {
        fileInput.value = '';
        fileName.textContent = 'No file selected · max 3 MB';
      }
      if (mode === 'feedback') {
        uploadLabel.textContent = '＋ Add a test, paper, or photo';
        messageLabel.textContent = 'What should your tutor focus on? (optional)';
        input.placeholder = 'e.g. Please explain what I misunderstood about question 4…';
        submitLabel.textContent = 'Review my work';
      } else if (mode === 'quiz') {
        uploadLabel.textContent = '＋ Add work to personalize';
        messageLabel.textContent = 'What would you like to practise? (optional)';
        input.placeholder = 'e.g. Make questions about food chains and energy transfer…';
        submitLabel.textContent = 'Build my quiz';
      } else {
        uploadLabel.textContent = '＋ Add a test, paper, or photo';
        messageLabel.textContent = 'Your question';
        input.placeholder = 'Tell your tutor what you’re wondering about…';
        submitLabel.textContent = 'Ask tutor';
      }
    }

    aiRoot.querySelectorAll('[data-ai-mode]').forEach((button) => button.addEventListener('click', () => setMode(button.dataset.aiMode)));
    aiRoot.querySelectorAll('[data-ai-prompt]').forEach((button) => button.addEventListener('click', () => {
      setMode('ask');
      input.value = button.dataset.aiPrompt;
      input.focus();
    }));
    fileInput?.addEventListener('change', () => {
      fileName.textContent = fileInput.files?.[0]?.name || 'No file selected · max 3 MB';
    });

    aiForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = input.value.trim();
      const file = fileInput.files?.[0];
      const topic = aiRoot.querySelector('[data-ai-topic]').value.trim();
      if (mode === 'ask' && !message) {
        status.textContent = 'Add a question first.';
        input.focus();
        return;
      }
      if (mode === 'feedback' && !file) {
        status.textContent = 'Choose the paper or photo you want feedback on.';
        fileInput.focus();
        return;
      }
      if (mode === 'quiz' && !topic && !message && !file) {
        status.textContent = 'Add a topic, describe what to practise, or attach work for a personalized quiz.';
        aiRoot.querySelector('[data-ai-topic]').focus();
        return;
      }

      const userText = [message || (mode === 'feedback' ? 'Please review my work.' : 'Make me a quiz.'), file ? `Attached: ${file.name}` : ''].filter(Boolean).join('\n');
      addTextMessage('user', userText);
      const loading = addTextMessage('assistant', mode === 'feedback' ? 'Reading your work carefully…' : mode === 'quiz' ? 'Building a practice set for you…' : 'Thinking through that with you…');
      const payload = new FormData(aiForm);
      payload.set('action', mode);
      payload.set('message', message);
      payload.set('history', JSON.stringify(history.slice(-8)));
      payload.set('topic', topic || aiRoot.dataset.subject || 'science');
      payload.set('subject', aiRoot.dataset.subject || 'science');
      history.push({ role: 'user', content: userText });
      submit.disabled = true;
      status.textContent = 'Working on it…';
      try {
        const response = await fetch(aiRoot.dataset.endpoint, {
          method: 'POST',
          body: payload,
          credentials: 'same-origin',
          headers: {'X-Requested-With': 'XMLHttpRequest'},
        });
        const result = await response.json();
        loading.remove();
        if (!response.ok) throw new Error(result.error || 'The tutor could not answer. Please try again.');
        if (mode === 'quiz') {
          const summary = `${result.answer.title}: ${result.answer.focus}`;
          history.push({ role: 'assistant', content: summary });
          const responseBubble = addTextMessage('assistant', summary);
          renderGeneratedQuiz(responseBubble, result.answer);
        } else {
          history.push({ role: 'assistant', content: result.answer });
          addTextMessage('assistant', result.answer);
        }
        status.textContent = `${result.remaining} tutor requests left today.`;
        input.value = '';
        if (fileInput) {
          fileInput.value = '';
          fileName.textContent = 'No file selected · max 3 MB';
        }
      } catch (error) {
        loading.remove();
        status.textContent = error.message;
        addTextMessage('assistant', `I couldn’t finish that request. ${error.message}`);
      } finally {
        submit.disabled = false;
        input.focus();
      }
    });
  }
})();

(() => {
  const page = document.documentElement;
  const username = document.body.dataset.username || 'guest';
  const key = `vantroXY.profile.v1.${username}`;
  const dateKey = () => new Date().toLocaleDateString('en-CA');
  const read = () => {
    try { const value = JSON.parse(localStorage.getItem(key) || '{}'); return value && typeof value === 'object' ? value : {}; }
    catch { return {}; }
  };
  let profile = read();
  const save = () => { try { localStorage.setItem(key, JSON.stringify(profile)); } catch {} };
  const owned = new Set(profile.owned || []);
  const quizRuns = new Set(profile.quizRuns || []);

  const yearSelect = document.querySelector('[data-school-year]');
  const yearForm = document.querySelector('[data-school-year-form]');
  if (yearSelect && profile.schoolYear) yearSelect.value = profile.schoolYear;
  const yearLabel = (year) => year === 'K' ? 'Kindergarten' : `Year ${year}`;
  function yearSettings(year) {
    const value = year === 'K' ? 0 : Number(year || 7);
    if (value <= 2) return { band: 'early', notes: value === 0 ? 3 : 4, level: 'foundation', name: 'Early years', copy: 'Start with a few core ideas at a time. Read each note together, talk through a real example, and build confidence before revealing the extra notes.' };
    if (value <= 5) return { band: 'primary', notes: 6, level: 'foundation', name: 'Primary', copy: 'Begin with six key ideas, connect them to examples you know, then reveal the extra notes when you are ready to stretch.' };
    if (value <= 8) return { band: 'middle', notes: 8, level: 'high school', name: 'Middle years', copy: 'Review the main ideas first. Compare the extra notes and look for how concepts connect before tackling the quizzes.' };
    return { band: 'senior', notes: 10, level: 'advanced', name: 'Senior years', copy: 'All notes are shown. Focus on precise vocabulary, relationships between ideas, and evidence for each answer.' };
  }
  function applySchoolYear() {
    const year = profile.schoolYear || '7';
    const settings = yearSettings(year);
    document.body.dataset.schoolYear = year;
    document.querySelectorAll('[data-year-guidance]').forEach((panel) => {
      panel.querySelector('[data-year-label]').textContent = `${yearLabel(year).toUpperCase()} · ${settings.name.toUpperCase()}`;
      panel.querySelector('[data-year-heading]').textContent = `${yearLabel(year)} learning path`;
      panel.querySelector('[data-year-copy]').textContent = profile.schoolYear ? settings.copy : `Choose your year on the homepage. For now, this page is using ${yearLabel(year)} support.`;
    });
    document.querySelectorAll('.study-topic-card').forEach((card) => {
      const notes = [...card.querySelectorAll('.study-sentences li')];
      notes.forEach((note, index) => { note.hidden = index >= settings.notes; });
      let more = card.querySelector('[data-year-more]');
      if (!more) {
        more = document.createElement('button'); more.type = 'button'; more.className = 'year-more-button'; more.dataset.yearMore = 'true';
        card.querySelector('.study-sentences')?.after(more);
      }
      const expandable = notes.length > settings.notes;
      more.hidden = !expandable;
      if (expandable) {
        const expanded = more.getAttribute('aria-expanded') === 'true';
        notes.forEach((note, index) => { note.hidden = !expanded && index >= settings.notes; });
        more.textContent = expanded ? 'Show fewer ideas ↑' : `Show all ${notes.length} ideas ↓`;
        if (!more.dataset.yearBound) {
          more.addEventListener('click', () => { more.setAttribute('aria-expanded', String(more.getAttribute('aria-expanded') !== 'true')); applySchoolYear(); });
          more.dataset.yearBound = 'true';
        }
      }
    });
    document.querySelectorAll('[data-quiz-id]').forEach((card) => {
      let guide = card.querySelector('[data-year-quiz-guide]');
      if (!guide) {
        guide = document.createElement('p'); guide.className = 'year-quiz-guide'; guide.dataset.yearQuizGuide = 'true';
        const form = card.querySelector('form');
        if (form) form.before(guide); else card.append(guide);
      }
      const tips = {
        early: 'Take one question at a time. Use the notes above and ask for help with unfamiliar words.',
        primary: 'Look back at the notes and explain your choice in your own words.',
        middle: 'Compare the choices with the notes and look for the most precise match.',
        senior: 'Evaluate the wording closely and be ready to justify why the other options are weaker.',
      };
      guide.textContent = `${yearLabel(year)} quiz support: ${tips[settings.band]}`;
    });
    document.querySelectorAll('[data-year-question]').forEach((prompt) => {
      const clue = prompt.dataset.questionClue;
      const base = prompt.dataset.basePrompt || prompt.textContent.trim();
      prompt.dataset.basePrompt = base;
      if (clue) {
        const stems = {
          early: `Find the study note that matches this idea: “${clue}”`,
          primary: `Which note best matches this clue: “${clue}”?`,
          middle: `Select the most precise note for: “${clue}”`,
          senior: `Which statement most accurately expresses: “${clue}”`,
        };
        prompt.textContent = stems[settings.band];
      } else {
        const instructions = {
          early: 'Read the question with care, then choose: ',
          primary: 'Use your notes to help answer: ',
          middle: 'Compare the options before answering: ',
          senior: 'Assess each option precisely: ',
        };
        prompt.textContent = `${instructions[settings.band]}${base}`;
      }
    });
    document.querySelectorAll('[data-ai-level]').forEach((select) => { select.value = settings.level; });
  }
  yearForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    profile.schoolYear = yearSelect.value; save(); applySchoolYear();
    const status = yearForm.querySelector('[data-school-year-status]');
    if (status) status.textContent = `${yearLabel(profile.schoolYear)} saved for your subject pages.`;
  });
  applySchoolYear();

  function markStudy() {
    const today = dateKey();
    const studied = new Set(profile.studiedDays || []);
    studied.add(today);
    profile.studiedDays = [...studied].sort().slice(-365);
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = yesterday.toLocaleDateString('en-CA');
    profile.streak = profile.lastStudyDay === yesterdayKey ? (profile.streak || 0) + (profile.lastStudyDay === today ? 0 : 1) : (profile.lastStudyDay === today ? (profile.streak || 1) : 1);
    profile.lastStudyDay = today;
    save(); renderDashboard();
  }
  function renderDashboard() {
    const today = dateKey();
    const studied = profile.studiedDays || [];
    document.querySelectorAll('[data-streak-count]').forEach((el) => el.textContent = `${profile.streak || 0} ${(profile.streak || 0) === 1 ? 'day' : 'days'}`);
    document.querySelectorAll('[data-streak-message]').forEach((el) => el.textContent = profile.lastStudyDay === today ? 'You showed up today. Nice work.' : 'Study today to keep your streak going.');
    document.querySelectorAll('[data-week-count]').forEach((el) => el.textContent = `${studied.filter((day) => day >= new Date(Date.now() - 6 * 86400000).toLocaleDateString('en-CA')).length} study days`);
    document.querySelectorAll('[data-coin-count]').forEach((el) => el.textContent = String(profile.coins || 0));
    document.querySelectorAll('[data-shop-item]').forEach((button) => {
      const item = button.dataset.shopItem;
      const isOwned = owned.has(item);
      button.querySelector('.shop-buy').textContent = isOwned ? (page.dataset.theme === item ? 'Active' : 'Apply') : 'Unlock';
    });
  }
  function rewardQuiz(card) {
    const score = card.querySelector('[data-coin-score]');
    const scoreHeading = card.querySelector('.quiz-score strong');
    if (!score && !scoreHeading) return;
    const id = card.dataset.quizId;
    if (!id || quizRuns.has(id)) return;
    const values = score ? [Number(score.dataset.coinScore), Number(score.dataset.coinTotal)] : (scoreHeading.textContent.match(/(\d+)\s*\/\s*(\d+)/) || []).slice(1).map(Number);
    const [earned, total] = values;
    if (!Number.isFinite(earned) || !Number.isFinite(total) || !total) return;
    const coins = Math.max(1, Math.min(10, Math.ceil(earned / total * 10)));
    quizRuns.add(id);
    profile.quizRuns = [...quizRuns];
    profile.coins = (profile.coins || 0) + coins;
    profile.lastReward = { id, coins, date: new Date().toISOString() };
    save(); markStudy();
    const resultText = score?.parentElement.querySelector('span:not([data-coin-score])') || scoreHeading?.parentElement.querySelector('span');
    if (resultText) resultText.textContent += ` You earned ${coins} coins!`;
  }
  document.querySelectorAll('[data-quiz-id]').forEach(rewardQuiz);
  document.querySelector('[data-study-today]')?.addEventListener('click', markStudy);
  renderDashboard();

  const themes = ['space', 'nebula', 'aurora', 'moonlight'];
  const purchasedTheme = profile.activeTheme;
  page.dataset.theme = purchasedTheme && (purchasedTheme === 'space' || owned.has(purchasedTheme)) ? purchasedTheme : 'space';
  document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
    const availableThemes = themes.filter((theme) => theme === 'space' || owned.has(theme));
    const index = availableThemes.indexOf(page.dataset.theme || 'space');
    page.dataset.theme = availableThemes[(index + 1) % availableThemes.length];
    profile.activeTheme = page.dataset.theme; save(); renderDashboard();
  });
  document.querySelectorAll('[data-shop-item]').forEach((button) => button.addEventListener('click', () => {
    const name = button.dataset.shopItem;
    const status = document.querySelector('[data-shop-status]');
    if (!owned.has(name)) {
      const price = Number(button.dataset.price);
      if ((profile.coins || 0) < price) { status.textContent = `You need ${price} coins to unlock this theme.`; return; }
      profile.coins -= price; owned.add(name); profile.owned = [...owned];
    }
    profile.activeTheme = name; page.dataset.theme = name; save(); renderDashboard();
    if (status) status.textContent = `Theme applied: ${button.querySelector('strong').textContent}.`;
  }));

  const checklistKey = `${key}.tasks`;
  const taskForm = document.querySelector('[data-task-form]');
  const taskList = document.querySelector('[data-task-list]');
  let tasks = [];
  try { tasks = JSON.parse(localStorage.getItem(checklistKey) || '[]'); if (!Array.isArray(tasks)) tasks = []; } catch { tasks = []; }
  const storeTasks = () => { try { localStorage.setItem(checklistKey, JSON.stringify(tasks)); } catch {} };
  function paintTasks() {
    if (!taskList) return;
    taskList.replaceChildren();
    tasks.forEach((task, index) => {
      const li = document.createElement('li');
      const check = document.createElement('input'); check.type = 'checkbox'; check.checked = Boolean(task.done); check.setAttribute('aria-label', `Mark ${task.text} complete`);
      check.addEventListener('change', () => { task.done = check.checked; storeTasks(); paintTasks(); if (check.checked) markStudy(); });
      const text = document.createElement('span'); text.textContent = task.text; if (task.done) text.className = 'task-done';
      const focus = document.createElement('button'); focus.type='button'; focus.textContent=profile.focusTask===task.text?'Focused':'Focus'; focus.setAttribute('aria-label',`Focus on ${task.text}`); focus.addEventListener('click',()=>{profile.focusTask=task.text;save();document.querySelector('[data-focused-task]').textContent=`Now focusing on: ${task.text}`;paintTasks();});
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', `Remove ${task.text}`); remove.addEventListener('click', () => { tasks.splice(index, 1); storeTasks(); paintTasks(); });
      li.append(check, text, focus, remove); taskList.append(li);
    });
  }
  paintTasks();
  taskForm?.addEventListener('submit', (event) => {
    event.preventDefault(); const input = taskForm.querySelector('[data-task-input]'); const value = input.value.trim();
    if (!value) return; tasks.push({ text:value, done:false }); tasks = tasks.slice(-30); storeTasks(); paintTasks(); input.value = ''; document.querySelector('[data-task-status]').textContent = 'Task added to this browser.';
  });
  const pinKey = `${key}.pinned`;
  const pin = document.querySelector('[data-pin-checklist]');
  if (pin) { const pinned=localStorage.getItem(pinKey)==='true'; pin.setAttribute('aria-pressed',String(pinned)); pin.closest('.tool-panel')?.classList.toggle('is-pinned',pinned); pin.addEventListener('click', () => { const value = pin.getAttribute('aria-pressed') !== 'true'; pin.setAttribute('aria-pressed', String(value)); localStorage.setItem(pinKey, String(value)); pin.closest('.tool-panel')?.classList.toggle('is-pinned',value); document.querySelector('[data-task-status]').textContent = value ? 'Checklist pinned for this browser.' : 'Checklist unpinned.'; }); }
  const focusedTask=document.querySelector('[data-focused-task]'); if(focusedTask&&profile.focusTask) focusedTask.textContent=`Now focusing on: ${profile.focusTask}`;

  const timerDisplay = document.querySelector('[data-timer-display]');
  if (timerDisplay) {
    let remaining = 25 * 60; let timerId = null;
    const minutesInput = document.querySelector('[data-timer-minutes]'); const status = document.querySelector('[data-timer-status]');
    const draw = () => { timerDisplay.textContent = `${String(Math.floor(remaining / 60)).padStart(2,'0')}:${String(remaining % 60).padStart(2,'0')}`; };
    document.querySelector('[data-timer-start]')?.addEventListener('click', (event) => {
      if (timerId) { clearInterval(timerId); timerId = null; event.currentTarget.textContent = 'Resume'; status.textContent = 'Paused.'; return; }
      if (remaining <= 0) { remaining = Math.max(1, Number(minutesInput.value) || 25) * 60; }
      event.currentTarget.textContent = 'Pause'; status.textContent = 'Focus time is running.';
      const startButton = event.currentTarget;
      timerId = setInterval(() => { remaining -= 1; draw(); if (remaining <= 0) { clearInterval(timerId); timerId = null; startButton.textContent = 'Start'; status.textContent = 'Session complete. Take a short break.'; markStudy(); } }, 1000);
    });
    document.querySelector('[data-timer-reset]')?.addEventListener('click', () => { clearInterval(timerId); timerId = null; remaining = Math.max(1, Math.min(180, Number(minutesInput.value) || 25)) * 60; draw(); document.querySelector('[data-timer-start]').textContent = 'Start'; status.textContent = 'Timer reset.'; });
    minutesInput?.addEventListener('change', () => { if (!timerId) { remaining = Math.max(1, Math.min(180, Number(minutesInput.value) || 25)) * 60; draw(); } }); draw();
  }

  const importForm = document.querySelector('[data-import-form]');
  importForm?.addEventListener('submit', async (event) => {
    event.preventDefault(); const status = importForm.querySelector('[data-import-status]'); const file = importForm.querySelector('[type=file]').files[0];
    if (!file) return; status.textContent = 'Sending your material to the tutor…';
    const subject = importForm.querySelector('[name=subject]').value; const body = new FormData(importForm); body.set('action','feedback'); body.set('subject',subject); body.set('topic',subject); body.set('message','Explain this material in language I can understand, identify the key ideas, and suggest a short study plan.');
    try {
      const response = await fetch(importForm.dataset.endpoint,{method:'POST',body,credentials:'same-origin'}); const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not review that file.');
      sessionStorage.setItem('vantroXY.importedTutorReply',JSON.stringify({subject,answer:result.answer}));
      markStudy(); window.location.href = `/${subject}/#subject-tutor`;
    } catch (error) { status.textContent = error.message; }
  });

  // A gentle three-voice ambient pad, synthesized locally after the student presses Play.
  const musicButton = document.querySelector('[data-music-toggle]');
  if (musicButton) {
    let audioContext = null; let master = null; let oscillators = []; let lfo = null; let playing = false; let progressionTimer = null; let chordStep = 0;
    const volume = document.querySelector('[data-music-volume]'); const track = document.querySelector('[data-music-track]');
    const chords = {
      orbit:[[130.81,164.81,196,261.63],[110,146.83,174.61,220],[123.47,155.56,185,246.94],[98,130.81,164.81,196]],
      rain:[[110,146.83,174.61,220],[98,130.81,164.81,196],[116.54,146.83,174.61,233.08],[87.31,110,130.81,174.61]],
      dawn:[[146.83,185,220,293.66],[130.81,164.81,196,261.63],[110,146.83,174.61,220],[123.47,155.56,185,246.94]],
    };
    function stopSound() { clearInterval(progressionTimer); progressionTimer=null; oscillators.forEach((osc) => { try { osc.stop(); osc.disconnect(); } catch {} }); oscillators=[]; if (lfo) { try { lfo.stop(); lfo.disconnect(); } catch {} lfo=null; } if(master) { master.disconnect(); master=null; } }
    function startSound() {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)(); audioContext.resume();
      master = audioContext.createGain(); master.gain.value = Number(volume.value)/100 * .22; master.connect(audioContext.destination);
      const progression = chords[track.value] || chords.orbit; chordStep=0;
      progression[0].forEach((frequency,index) => { const osc=audioContext.createOscillator(); const gain=audioContext.createGain(); const filter=audioContext.createBiquadFilter(); osc.type=index===0?'sine':'triangle'; osc.frequency.value=frequency; filter.type='lowpass'; filter.frequency.value=700; gain.gain.value=index===0?.5:.16; osc.connect(filter);filter.connect(gain);gain.connect(master);osc.start();oscillators.push(osc); });
      lfo=audioContext.createOscillator(); const wobble=audioContext.createGain(); lfo.frequency.value=.08;wobble.gain.value=5;lfo.connect(wobble);wobble.connect(oscillators[0].frequency);lfo.start();
      progressionTimer=setInterval(() => { chordStep=(chordStep+1)%progression.length; progression[chordStep].forEach((frequency,index)=>oscillators[index].frequency.setTargetAtTime(frequency,audioContext.currentTime,2.5)); },9000);
    }
    musicButton.addEventListener('click', () => { playing=!playing; if (playing) startSound(); else stopSound(); musicButton.textContent=playing?'Ⅱ Pause':'▶ Play'; musicButton.setAttribute('aria-pressed',String(playing)); });
    volume.addEventListener('input', () => { if(master) master.gain.setTargetAtTime(Number(volume.value)/100*.22,audioContext.currentTime,.08); });
    track.addEventListener('change', () => { if(playing) { stopSound(); startSound(); } });
    window.addEventListener('pagehide', stopSound);
  }

  const pending = sessionStorage.getItem('vantroXY.importedTutorReply');
  const aiRoot = document.querySelector('[data-science-ai]');
  if (pending && aiRoot) {
    try {
      const reply = JSON.parse(pending);
      if (reply.subject === (aiRoot.dataset.subject || 'science')) {
        const transcript = aiRoot.querySelector('[data-ai-messages]'); const bubble = document.createElement('article'); bubble.className='ai-message ai-message-assistant';
        const label=document.createElement('span');label.className='ai-message-label';label.textContent='TUTOR';const p=document.createElement('p');p.textContent=reply.answer;bubble.append(label,p);transcript.append(bubble);transcript.scrollTop=transcript.scrollHeight;
        sessionStorage.removeItem('vantroXY.importedTutorReply');
      }
    } catch { sessionStorage.removeItem('vantroXY.importedTutorReply'); }
  }
})();

(() => {
  const status = document.querySelector('[data-code-copy-status]');
  document.querySelectorAll('[data-copy-code]').forEach((button) => button.addEventListener('click', async () => {
    const code = button.closest('.django-code-label')?.nextElementSibling?.querySelector('code')?.textContent;
    if (!code) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const field = document.createElement('textarea'); field.value = code; field.style.position = 'fixed'; field.style.opacity = '0'; document.body.append(field); field.select();
        const copied = document.execCommand('copy'); field.remove(); if (!copied) throw new Error('Copy not supported');
      }
      button.textContent = 'Copied';
      if (status) status.textContent = 'Code copied. Paste it into the matching file in your project.';
      window.setTimeout(() => { button.textContent = 'Copy'; }, 1500);
    } catch {
      if (status) status.textContent = 'Copy is unavailable here. Select the code block and copy it with your keyboard.';
    }
  }));
})();
