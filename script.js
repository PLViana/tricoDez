// ==========================================================================
// TricoDez — Interatividade Mobile-First (Filtros, Pedido Direct & Cartela)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  const INSTAGRAM_URL = 'https://instagram.com/tricodez';

  // --- Toast de feedback ---
  const toastEl = document.getElementById('toastNotification');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  // --- Compartilhar página (Web Share API + fallback copiar link) ---
  const shareBtn = document.getElementById('sharePageBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: 'TricoDez | Tricô, Crochê & Amigurumi',
        text: 'Conheça os acessórios artesanais em tricô, crochê e amigurumi da TricoDez (@tricodez)!',
        url: window.location.href,
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Link da página copiado!');
      } catch {
        showToast('Compartilhe @tricodez no Instagram!');
      }
    });
  }

  // --- Filtro da Vitrine (Todos / Crochê / Tricô / Amigurumi) ---
  const filterTabs = document.querySelectorAll('.filter-tab');
  const productCards = document.querySelectorAll('.product-card');

  function applyCategoryFilter(category) {
    filterTabs.forEach((tab) => {
      const active = tab.dataset.filter === category;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    productCards.forEach((card) => {
      const matches = category === 'todos' || card.dataset.category === category;
      card.hidden = !matches;
    });
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      applyCategoryFilter(tab.dataset.filter);
    });
  });

  // Atalhos das bolhas superiores estilo Instagram Stories
  document.querySelectorAll('[data-filter-jump]').forEach((jumpLink) => {
    jumpLink.addEventListener('click', () => {
      const targetFilter = jumpLink.getAttribute('data-filter-jump');
      if (targetFilter) {
        applyCategoryFilter(targetFilter);
      }
    });
  });

  // --- Carrossel de Depoimentos ---
  const testimonials = [
    {
      quote:
        '“A caixa chegou perfumada, com bilhetinho à mão e o ursinho mais delicado que já vi. Cada pontinho transmite carinho!”',
      author: 'Marina C. • comprou pelo @tricodez',
    },
    {
      quote:
        '“Minha bolsa de crochê areia combina com tudo! O acabamento interno em linho e a firmeza da trama são impecáveis.”',
      author: 'Fernanda L. • São Paulo, SP',
    },
    {
      quote:
        '“Encomendei o kit de touca e gola em tricô para viagem e não tiro mais. Fio super macio, não pinica nada!”',
      author: 'Beatriz R. • Curitiba, PR',
    },
  ];

  const quoteEl = document.getElementById('testimonialQuote');
  const authorEl = document.getElementById('testimonialAuthor');
  const dotBtns = document.querySelectorAll('.dot-btn');
  let activeSlide = 0;

  function setTestimonial(index) {
    activeSlide = index;
    const item = testimonials[index];
    if (quoteEl && authorEl && item) {
      quoteEl.textContent = item.quote;
      authorEl.textContent = item.author;
    }
    dotBtns.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === index);
    });
  }

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.slide || 0);
      setTestimonial(idx);
    });
  });

  setInterval(() => {
    setTestimonial((activeSlide + 1) % testimonials.length);
  }, 6000);

  // --- Modal / Bottom Sheet: Montar Pedido para o Direct ---
  const orderSheet = document.getElementById('orderSheet');
  const paletteSheet = document.getElementById('paletteSheet');
  const pieceInput = document.getElementById('orderPieceInput');
  const noteInput = document.getElementById('orderNoteInput');
  const previewText = document.getElementById('dmMessagePreview');
  const swatchChips = document.querySelectorAll('.swatch-chip');
  const orderForm = document.getElementById('instagramOrderForm');
  const copyOnlyBtn = document.getElementById('copyOnlyBtn');

  let selectedColor = 'Cru & Aveia Natural';

  function buildDirectMessage() {
    const piece = (pieceInput?.value || 'Peça artesanal TricoDez').trim();
    const note = (noteInput?.value || '').trim();
    let msg = `Olá, TricoDez! Vim pelo link da bio e gostaria de encomendar: ${piece}, no tom ${selectedColor}.`;
    if (note) {
      msg += ` Observação: ${note}`;
    }
    return msg;
  }

  function updateMessagePreview() {
    if (previewText) {
      previewText.textContent = buildDirectMessage();
    }
  }

  function openSheet(sheetEl) {
    if (!sheetEl) return;
    sheetEl.hidden = false;
    sheetEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeSheet(sheetEl) {
    if (!sheetEl) return;
    sheetEl.hidden = true;
    sheetEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-order]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const pieceName = trigger.getAttribute('data-open-order');
      if (pieceInput && pieceName) {
        pieceInput.value = pieceName;
      }
      updateMessagePreview();
      openSheet(orderSheet);
    });
  });

  document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => closeSheet(orderSheet));
  });

  swatchChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      swatchChips.forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      selectedColor = chip.getAttribute('data-color') || 'Cru Natural';
      updateMessagePreview();
    });
  });

  pieceInput?.addEventListener('input', updateMessagePreview);
  noteInput?.addEventListener('input', updateMessagePreview);
  updateMessagePreview();

  async function copyMessageToClipboard() {
    const text = buildDirectMessage();
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }

  copyOnlyBtn?.addEventListener('click', async () => {
    const copied = await copyMessageToClipboard();
    showToast(
      copied
        ? 'Mensagem copiada! Cole no Direct @tricodez'
        : 'Copie a mensagem acima e envie para @tricodez'
    );
  });

  orderForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    await copyMessageToClipboard();
    showToast('Mensagem copiada! Abrindo Instagram @tricodez...');
    closeSheet(orderSheet);
    setTimeout(() => {
      window.open(INSTAGRAM_URL, '_blank', 'noopener,noreferrer');
    }, 450);
  });

  // --- Modal Cartela de Cores & Fios ---
  const openPaletteBtn = document.getElementById('openPaletteBtn');
  const openPaletteCardBtn = document.getElementById('openPaletteCardBtn');
  const orderFromPaletteBtn = document.getElementById('orderFromPaletteBtn');

  openPaletteBtn?.addEventListener('click', () => openSheet(paletteSheet));
  openPaletteCardBtn?.addEventListener('click', () => openSheet(paletteSheet));

  document.querySelectorAll('[data-close-palette]').forEach((btn) => {
    btn.addEventListener('click', () => closeSheet(paletteSheet));
  });

  orderFromPaletteBtn?.addEventListener('click', () => {
    closeSheet(paletteSheet);
    if (pieceInput) {
      pieceInput.value = 'Peça sob medida na cartela natural';
    }
    updateMessagePreview();
    openSheet(orderSheet);
  });

  // Fechar modais ao tocar no fundo escuro ou pressionar ESC
  [orderSheet, paletteSheet].forEach((sheet) => {
    sheet?.addEventListener('click', (event) => {
      if (event.target === sheet) {
        closeSheet(sheet);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (orderSheet && !orderSheet.hidden) closeSheet(orderSheet);
      if (paletteSheet && !paletteSheet.hidden) closeSheet(paletteSheet);
    }
  });
});
