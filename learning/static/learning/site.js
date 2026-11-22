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
      payload.set('topic', topic || 'science');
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
