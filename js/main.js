/* =========================================================
   李宇轩 · 游戏制作人作品集
   交互：滚动显现 / 视频播放 / 文档筛选 / PDF 站内阅读
   ========================================================= */
(function () {
  'use strict';

  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  /* ---------- 导航滚动态 ---------- */
  const nav = $('#nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 滚动显现 ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- 视频播放 ---------- */
  const videoShells = $$('.video-shell');
  const allVideos = $$('.video-shell video');

  const setPlaying = (shell, playing) => {
    shell.classList.toggle('is-playing', playing);
    const overlay = $('.play-overlay', shell);
    if (!overlay) return;
    const video = $('video', shell);
    const label = $('.play-text', overlay);
    if (label) label.textContent = video && video.ended ? 'REPLAY' : 'PLAY DEMO';
  };

  videoShells.forEach((shell) => {
    const video = $('video', shell);
    const overlay = $('.play-overlay', shell);
    if (!video || !overlay) return;

    overlay.addEventListener('click', () => {
      allVideos.forEach((other) => {
        if (other !== video) other.pause();
      });
      if (video.ended || video.currentTime > 0) {
        // 已播放过：从当前位置继续；播完后重播
        if (video.ended) video.currentTime = 0;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // 播放被浏览器策略拒绝时，回退到原生控件，由用户再次点击播放
          setPlaying(shell, false);
          video.controls = true;
        });
      }
    });

    video.addEventListener('play', () => {
      allVideos.forEach((other) => {
        if (other !== video) other.pause();
      });
      setPlaying(shell, true);
    });

    video.addEventListener('ended', () => {
      setPlaying(shell, false);
    });
  });

  /* ---------- 文档筛选 ---------- */
  const filters = $$('.filter');
  const docCards = $$('.doc-card');

  filters.forEach((filterBtn) => {
    filterBtn.addEventListener('click', () => {
      const filter = filterBtn.dataset.filter;
      filters.forEach((btn) => btn.classList.toggle('is-active', btn === filterBtn));
      docCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- PDF 站内阅读 ---------- */
  const modal = $('#docModal');
  const frame = $('#docFrame');
  const modalTitle = $('#docModalTitle');
  const openNew = $('#docOpenNew');
  const download = $('#docDownload');
  const closeBtn = $('#docClose');
  let lastFocus = null;

  const buildViewerUrl = (url) => {
    const encoded = encodeURI(url);
    // 中文文件名直接交给浏览器内置 PDF 阅读器，隐藏部分工具栏
    return encoded + '#view=FitH&toolbar=0&navpanes=0&scrollbar=1';
  };

  const openDocument = (pdfUrl, title) => {
    if (!modal || !frame || !pdfUrl) return;
    lastFocus = document.activeElement;
    modalTitle.textContent = title || '文档阅读';
    frame.src = buildViewerUrl(pdfUrl);
    if (openNew) openNew.href = encodeURI(pdfUrl);
    if (download) download.href = encodeURI(pdfUrl);
    modal.hidden = false;
    document.body.classList.add('modal-open');
    if (closeBtn) closeBtn.focus();
  };

  const closeDocument = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (frame) frame.src = 'about:blank';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  };

  // 文档卡片
  docCards.forEach((card) => {
    card.addEventListener('click', () => {
      openDocument(card.dataset.pdf, card.dataset.title);
    });
  });

  // 作品区的“查看策划案”按钮
  $$('.doc-open').forEach((btn) => {
    btn.addEventListener('click', () => {
      openDocument(btn.dataset.docPdf, btn.dataset.docTitle);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeDocument);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDocument();
  });

  window.addEventListener('hashchange', closeDocument);
})();
