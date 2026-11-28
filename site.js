(() => {
  const STORAGE_KEY = 'rootercomp_lang';

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'tr' || saved === 'en') return saved;
    } catch (_) {}
    const nav = (navigator.language || '').toLowerCase();
    return nav.startsWith('tr') ? 'tr' : 'en';
  }

  function applyLang(lang) {
    document.documentElement.setAttribute('data-lang', lang);
    document.querySelectorAll('[data-en][data-tr]').forEach((el) => {
      const val = el.getAttribute(lang === 'tr' ? 'data-tr' : 'data-en');
      if (val !== null) {
        if (el.hasAttribute('data-html')) {
          el.innerHTML = val;
        } else {
          el.textContent = val;
        }
      }
    });
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.setLang === lang);
      btn.setAttribute('aria-pressed', btn.dataset.setLang === lang ? 'true' : 'false');
    });
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
    if (window.__xerwordRefreshWidget) {
      window.__xerwordRefreshWidget(lang);
    }
  }

  function initLangSwitch() {
    const buttons = document.querySelectorAll('.lang-btn');
    if (!buttons.length) return;
    const initial = detectInitialLang();
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => applyLang(btn.dataset.setLang || 'en'));
    });
    applyLang(initial);
  }

  function initXerwordWidget() {
    const widget = document.querySelector('[data-xer-widget]');
    if (!widget) return;

    const words = [
      {
        lang: 'EN · B2',
        word: 'serene',
        ipa: '/səˈriːn/',
        tr: 'sakin, huzurlu',
        en: 'calm, peaceful',
        ex: 'The lake remained serene at dawn.',
        exTr: 'Göl şafak vakti sakinliğini korudu.',
      },
      {
        lang: 'DE · B1',
        word: 'erfahren',
        ipa: '/ɛɐ̯ˈfaːʁən/',
        tr: 'öğrenmek, deneyimli',
        en: 'to learn, experienced',
        ex: 'Wir haben gestern die Wahrheit erfahren.',
        exTr: 'Dün gerçeği öğrendik.',
      },
      {
        lang: 'ES · A2',
        word: 'cotidiano',
        ipa: '/kotiˈðjano/',
        tr: 'günlük, sıradan',
        en: 'daily, everyday',
        ex: 'Un pequeño hábito cambia tu ritmo cotidiano.',
        exTr: 'Küçük bir alışkanlık günlük ritmini değiştirir.',
      },
      {
        lang: 'EN · C1',
        word: 'resilient',
        ipa: '/rɪˈzɪliənt/',
        tr: 'dayanıklı, esnek',
        en: 'able to recover quickly',
        ex: 'Short daily recall builds resilient memory.',
        exTr: 'Günlük kısa tekrar dayanıklı bir hafıza kurar.',
      },
    ];

    let index = 0;
    let streak = 12;
    let doneToday = 8;
    let hideMode = false;
    let revealed = true;

    const elLevel = widget.querySelector('[data-xw-level]');
    const elStreak = widget.querySelector('[data-xw-streak]');
    const elWord = widget.querySelector('[data-xw-word]');
    const elIpa = widget.querySelector('[data-xw-ipa]');
    const elMeaning = widget.querySelector('[data-xw-meaning]');
    const elEx = widget.querySelector('[data-xw-ex]');
    const elExTr = widget.querySelector('[data-xw-extr]');
    const btnKnow = widget.querySelector('[data-xw-know]');
    const btnNext = widget.querySelector('[data-xw-next]');
    const btnHideToggle = document.querySelector('[data-xw-toggle-hide]');

    function currentLang() {
      return document.documentElement.getAttribute('data-lang') || 'en';
    }

    function render() {
      const item = words[index];
      const isTr = currentLang() === 'tr';
      if (elLevel) elLevel.textContent = item.lang;
      if (elStreak) {
        elStreak.textContent = isTr
          ? `🔥 ${streak} gün · ${doneToday}/15`
          : `🔥 ${streak}d · ${doneToday}/15`;
      }
      if (elWord) elWord.textContent = item.word;
      if (elIpa) elIpa.textContent = item.ipa;
      if (elMeaning) {
        if (hideMode && !revealed) {
          elMeaning.textContent = isTr ? 'Anlamı göster 👁' : 'Show meaning 👁';
          elMeaning.classList.add('is-hidden');
        } else {
          elMeaning.textContent = isTr ? item.tr : `${item.tr} (${item.en})`;
          elMeaning.classList.remove('is-hidden');
        }
      }
      if (elEx) elEx.textContent = `"${item.ex}"`;
      if (elExTr) elExTr.textContent = item.exTr;
      if (btnKnow) btnKnow.textContent = isTr ? 'Biliyorum ✓' : 'Know ✓';
      if (btnNext) btnNext.textContent = isTr ? 'Sıradaki →' : 'Next →';
      if (btnHideToggle) {
        btnHideToggle.textContent = hideMode
          ? (isTr ? 'Anlam gizleme: Açık' : 'Hide meaning: On')
          : (isTr ? 'Anlamı gizlemeyi dene' : 'Try hide-meaning mode');
      }
    }

    if (elMeaning) {
      elMeaning.addEventListener('click', () => {
        if (hideMode && !revealed) {
          revealed = true;
          render();
        }
      });
    }

    if (btnKnow) {
      btnKnow.addEventListener('click', () => {
        doneToday = doneToday < 15 ? doneToday + 1 : 1;
        if (doneToday === 15) streak += 1;
        index = (index + 1) % words.length;
        revealed = !hideMode;
        render();
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => {
        index = (index + 1) % words.length;
        revealed = !hideMode;
        render();
      });
    }

    if (btnHideToggle) {
      btnHideToggle.addEventListener('click', () => {
        hideMode = !hideMode;
        revealed = !hideMode;
        render();
      });
    }

    document.querySelectorAll('.theme-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        const theme = dot.dataset.wtheme || 'navy';
        widget.setAttribute('data-wtheme', theme);
        document.querySelectorAll('.theme-dot').forEach((d) => {
          d.classList.toggle('is-active', d === dot);
        });
      });
    });

    window.__xerwordRefreshWidget = render;
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initXerwordWidget();
    initLangSwitch();
  });
})();
