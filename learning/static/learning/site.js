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
})();
