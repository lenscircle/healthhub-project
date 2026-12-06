(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const nav = $('#siteNav');
  const menuToggle = $('#menuToggle');
  menuToggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menuToggle.textContent = open ? '×' : '☰';
  });
  $$('.nav a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    if (menuToggle) { menuToggle.textContent = '☰'; menuToggle.setAttribute('aria-label', 'Open navigation'); }
  }));

  $('#year').textContent = new Date().getFullYear();

  const cards = $$('.provider-card');
  const searchInput = $('#doctorSearch');
  const specialtySelect = $('#specialtyFilter');
  const resultCount = $('#resultsCount');
  const emptyState = $('#emptyState');

  function filterProviders() {
    const query = (searchInput.value || '').trim().toLowerCase();
    const specialty = specialtySelect.value;
    let visible = 0;
    cards.forEach(card => {
      const matchesText = (card.dataset.search || '').includes(query);
      const matchesSpecialty = specialty === 'all' || card.dataset.specialty === specialty;
      const show = matchesText && matchesSpecialty;
      card.hidden = !show;
      if (show) visible += 1;
    });
    resultCount.textContent = `${visible} sample profile${visible === 1 ? '' : 's'} found`;
    emptyState.hidden = visible > 0;
  }
  $('#searchButton').addEventListener('click', filterProviders);
  searchInput.addEventListener('input', filterProviders);
  specialtySelect.addEventListener('change', filterProviders);
  $$('.specialty-list button').forEach(button => button.addEventListener('click', () => {
    specialtySelect.value = button.dataset.specialtyShortcut;
    searchInput.value = '';
    filterProviders();
    $('#care').scrollIntoView({ behavior: 'smooth' });
  }));

  const bookingModal = $('#bookingModal');
  const bookingForm = $('#bookingForm');
  const successState = $('#successState');
  const modalSpecialty = $('#modalSpecialty');
  const dateInput = $('#preferredDate');
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = localToday;

  function openBooking(specialty = '') {
    bookingModal.hidden = false;
    document.body.style.overflow = 'hidden';
    bookingForm.hidden = false;
    successState.hidden = true;
    bookingForm.reset();
    if (specialty) modalSpecialty.value = specialty;
    dateInput.min = localToday;
    $('#closeModal').focus();
  }
  function closeBooking() {
    bookingModal.hidden = true;
    document.body.style.overflow = '';
  }
  $$('[data-open-booking]').forEach(button => button.addEventListener('click', () => openBooking()));
  $$('[data-doctor]').forEach(button => button.addEventListener('click', () => {
    const card = button.closest('.provider-card');
    openBooking(card?.dataset.specialty || '');
  }));
  $('#closeModal').addEventListener('click', closeBooking);
  $('#doneButton').addEventListener('click', closeBooking);
  bookingModal.addEventListener('click', event => { if (event.target === bookingModal) closeBooking(); });

  bookingForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    const formData = new FormData(bookingForm);
    // Demo-only storage: no network request is made and no medical details should be entered.
    const record = {
      name: String(formData.get('name') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      specialty: String(formData.get('specialty') || ''),
      date: String(formData.get('date') || ''),
      note: String(formData.get('note') || '').trim(),
      savedAt: new Date().toISOString()
    };
    try {
      const key = 'healthhub_demo_requests_v1';
      const previous = JSON.parse(localStorage.getItem(key) || '[]');
      previous.push(record);
      localStorage.setItem(key, JSON.stringify(previous));
      bookingForm.hidden = true;
      successState.hidden = false;
    } catch (error) {
      alert('This browser could not save the demo request. Check your browser storage settings and try again.');
    }
  });

  const articleContent = {
    preventive: {
      title: 'Building a habit of preventive healthcare',
      html: `<p>Preventive healthcare focuses on staying informed about your health and discussing appropriate screening or preventive steps with a qualified healthcare professional.</p><h3>Useful habits to consider</h3><ul><li>Keep a simple record of your medical history, allergies, and current medicines.</li><li>Ask a clinician which routine check-ups or screenings are appropriate for your age and circumstances.</li><li>Discuss vaccinations and other preventive measures with a qualified professional.</li><li>Seek reliable health information and be cautious with unverified online claims.</li></ul><h3>Prepare your questions</h3><p>Write down what you want to ask before a consultation. A short, organised list can help you make better use of your appointment.</p>`
    },
    sleep: {
      title: 'Understanding sleep and daily routines',
      html: `<p>Sleep is an important part of everyday wellbeing. Routines differ from person to person, and sleep needs can vary with age, health, and life circumstances.</p><h3>General routine ideas</h3><ul><li>Try to keep a consistent sleep and wake schedule.</li><li>Create a comfortable, quiet environment for rest.</li><li>Notice how late-day caffeine, screen habits, or irregular schedules affect your rest.</li><li>Talk with a healthcare professional if sleep difficulties persist or affect daily life.</li></ul><p>These are general wellness ideas, not a treatment plan for sleep disorders.</p>`
    },
    visit: {
      title: 'How to prepare for a doctor’s visit',
      html: `<p>A little preparation can help make a healthcare appointment more focused. You do not need to know medical terminology to explain what you want help with.</p><h3>Before the appointment</h3><ul><li>Write down the main questions you want to ask.</li><li>Bring relevant previous reports or records, if available.</li><li>Keep an up-to-date list of medicines and known allergies.</li><li>Note when a concern began and any changes you have noticed, using your own words.</li></ul><h3>During the appointment</h3><p>Ask for clarification whenever something is unclear. Confirm the next steps and whom to contact if you have follow-up questions.</p>`
    }
  };
  const articleModal = $('#articleModal');
  $$('.article-link').forEach(button => button.addEventListener('click', () => {
    const article = articleContent[button.dataset.article];
    if (!article) return;
    $('#articleModalTitle').textContent = article.title;
    $('#articleBody').innerHTML = article.html;
    articleModal.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#closeArticle').focus();
  }));
  function closeArticle() { articleModal.hidden = true; document.body.style.overflow = ''; }
  $('#closeArticle').addEventListener('click', closeArticle);
  articleModal.addEventListener('click', event => { if (event.target === articleModal) closeArticle(); });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (!bookingModal.hidden) closeBooking();
      if (!articleModal.hidden) closeArticle();
    }
  });
})();
