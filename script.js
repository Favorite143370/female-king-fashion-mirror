/* WEBSITE SETTINGS: update the values in this section before publishing. */
const BUSINESS = {
  whatsapp: "2349018160955", // international format, digits only
  address: "100 Owerri Road, Okigwe 470103, Imo, Nigeria",
  facebook: "https://web.facebook.com/phinamiracle.chinma",
  tiktok: "https://www.tiktok.com/@phinamiraclechinma39",
  instagram: "https://www.instagram.com/miraclechinma"
};

const categories = [
  { title: "Women's Wear", slug: "womens", description: "Styles for everyday confidence and special occasions." },
  { title: "Children's Wear", slug: "children", description: "Lovely looks for little personalities and big moments." },
  { title: "Hoodies & Joggers", slug: "streetwear", description: "Comfortable casual wear and relaxed essentials." },
  { title: "Fabrics & Materials", slug: "fabrics", description: "Fabric choices for your next outfit or creative project." },
  { title: "Wedding Gowns", slug: "wedding", description: "Special occasion gowns and rental enquiries." }
];

// Add real customer reviews here. Keep the sample entries clearly marked until replaced.
const reviews = [
  { name: "Customer review", detail: "", text: "You ate and left absolutely no crumbs. You really did an amazing job with this outfit. I'm so impressed with how it came out. Thank you so much, you're honestly too good at what you do. She was very happy and satisfied ... except us more often. Some people thought it was her traditional marriage.", image: "assets/reviews/review-1.jpg" },
  { name: "Customer review", detail: "", text: "Absolutely exceptional! The outfit was nothing short of perfection. Every single detail was beautifully executed. The neatness, craftsmanship, beadwork and attention to detail were simply top-notch. Not a single amendment was needed because everything came out perfectly as envisioned. You didn't just make an outfit; you delivered excellence! Beautifully crafted, flawlessly finished and worth every bit of appreciation. I'm super impressed. Thank you for such an amazing job!", image: "assets/reviews/review-2.jpg" },
  { name: "Customer review", detail: "", text: "Omo I love your sister hand work. If you see how happy I was yesterday, Omo, it gave me joy. At a time I was saying, how I wish I met her long ago.", image: "assets/reviews/review-3.jpg" }
];

const wa = (message) => `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
document.querySelectorAll('.whatsapp-link').forEach(link => {
  link.href = wa('Hello Female King Fashion Mirror, I would like to make an enquiry.');
  link.target = '_blank'; link.rel = 'noopener';
});

const appointmentForm = document.querySelector('.appointment-form');
if (appointmentForm) {
  const redirectField = appointmentForm.querySelector('input[name="_next"]');
  if (redirectField) redirectField.value = new URL('thank-you.html', window.location.href).href;

  const appointmentSubmitButton = appointmentForm.querySelector('button[type="submit"]');
  if (appointmentSubmitButton) {
    const originalButtonText = appointmentSubmitButton.textContent;
    let restoreButtonTimer;

    const restoreSubmitButton = () => {
      window.clearTimeout(restoreButtonTimer);
      appointmentSubmitButton.disabled = false;
      appointmentSubmitButton.textContent = originalButtonText;
    };

    appointmentForm.addEventListener('submit', event => {
      if (!appointmentForm.checkValidity()) return;

      const turnstileResponse = appointmentForm.querySelector('[name="cf-turnstile-response"]');
      if (!turnstileResponse || !turnstileResponse.value.trim()) return;

      appointmentSubmitButton.disabled = true;
      appointmentSubmitButton.textContent = 'Submitting request...';
      restoreButtonTimer = window.setTimeout(restoreSubmitButton, 30000);

      window.setTimeout(() => {
        if (event.defaultPrevented) restoreSubmitButton();
      }, 0);
    });

    window.addEventListener('pageshow', restoreSubmitButton);
  }
}

// Build five image slots per collection. Add the named files in assets/collections/<category>/.
const groups = document.getElementById('collection-groups');
categories.forEach(category => {
  const group = document.createElement('section'); group.className = 'collection-group';
  const heading = document.createElement('h3'); heading.textContent = category.title; group.appendChild(heading);
  const desc = document.createElement('p'); desc.className = 'tiny-note'; desc.textContent = category.description; group.appendChild(desc);
  const grid = document.createElement('div'); grid.className = 'photo-grid';
  for (let i = 1; i <= 5; i++) {
    const figure = document.createElement('figure'); figure.className = 'photo-card';
    const img = document.createElement('img'); img.alt = `${category.title} design ${i}`; img.loading = 'lazy';
    const fallback = document.createElement('div'); fallback.className = 'photo-fallback'; fallback.textContent = '';

    const candidates = category.slug === 'streetwear'
      ? [
          ['assets/collections/streetwear/jogger.jpg'],
          ['assets/collections/streetwear/jogger-1.png'],
          ['assets/collections/streetwear/jogger-2.png'],
          ['assets/collections/streetwear/jogger-3.jpg'],
          ['assets/collections/streetwear/jogger-4.jpg']
        ][i - 1]
      : category.slug === 'children'
        ? [`assets/collections/children/children-${i}.jpeg`, `assets/collections/children/children-${i}.jpg`, `assets/collections/children/children_${i}.jpeg`, `assets/collections/children/children_${i}.jpg`]
        : [
            `assets/collections/${category.slug}/${category.slug}-${i}.jpg`,
            `assets/collections/${category.slug}/${category.slug}-${i}.jpeg`,
            `assets/collections/${category.slug}/${category.slug}_${i}.jpg`,
            `assets/collections/${category.slug}/${category.slug}_${i}.jpeg`
          ];

    let candidateIndex = 0;
    const tryNextImage = () => {
      if (candidateIndex < candidates.length) {
        img.src = candidates[candidateIndex++];
      } else {
        img.style.display = 'none';
        figure.style.cursor = 'default';
      }
    };

    img.addEventListener('error', tryNextImage);
    img.addEventListener('load', () => {
      fallback.style.display = 'none';
      figure.style.cursor = 'pointer';
    });
    tryNextImage();

    figure.append(img, fallback);
    figure.addEventListener('click', () => {
      if (img.style.display === 'none') return;
      const viewer = document.getElementById('image-viewer');
      document.getElementById('viewer-image').src = img.currentSrc || img.src;
      document.getElementById('viewer-image').alt = `${category.title} design ${i}`;
      viewer.showModal();
    });
    grid.appendChild(figure);
  }
  group.appendChild(grid); groups.appendChild(group);
});

const reviewGrid = document.getElementById('review-grid');
reviews.forEach(review => {
  const card = document.createElement('article'); card.className = 'review-card';
  const head = document.createElement('div'); head.className = 'review-head';
  const img = document.createElement('img'); img.className = 'review-avatar'; img.src = review.image; img.alt = `${review.name} photo`; img.onerror = () => { img.style.display = 'none'; };
  const who = document.createElement('div'); const name = document.createElement('h3'); name.textContent = review.name; const detail = document.createElement('div'); detail.className = 'role'; detail.textContent = review.detail; who.append(name, detail); head.append(img, who);
  const stars = document.createElement('div'); stars.className = 'stars'; stars.textContent = '★★★★★';
  const quote = document.createElement('blockquote'); quote.textContent = `“${review.text}”`;
  card.append(head, stars, quote); reviewGrid.appendChild(card);
});

// Social links appear only when a real profile URL is supplied above.
const social = document.getElementById('social-links');
const socials = [ ['Facebook', BUSINESS.facebook], ['TikTok', BUSINESS.tiktok], ['Instagram', BUSINESS.instagram] ];
socials.forEach(([label, url]) => { if (url.trim()) { const a = document.createElement('a'); a.href = url; a.textContent = label; a.target = '_blank'; a.rel = 'noopener'; social.appendChild(a); } });
const whatsapp = document.createElement('a'); whatsapp.href = wa('Hello Female King Fashion Mirror!'); whatsapp.textContent = 'WhatsApp'; whatsapp.target = '_blank'; whatsapp.rel = 'noopener'; social.appendChild(whatsapp);

// Google Maps: only activate once the exact public business address is confirmed.
if (BUSINESS.address.trim()) {
  document.getElementById('address-display').textContent = BUSINESS.address;
  const encoded = encodeURIComponent(BUSINESS.address);
  const frame = document.getElementById('map-frame'); frame.src = `https://www.google.com/maps?q=${encoded}&output=embed`;
  document.getElementById('map-placeholder').style.display = 'none';
  const directions = document.getElementById('directions-link'); directions.href = `https://www.google.com/maps/search/?api=1&query=${encoded}`;
} else {
  document.getElementById('directions-link').addEventListener('click', e => { e.preventDefault(); alert('Please add the confirmed public business address in the BUSINESS settings at the top of script.js.'); });
}

const imageViewer = document.getElementById('image-viewer');
document.getElementById('viewer-close').addEventListener('click', () => imageViewer.close());
imageViewer.addEventListener('click', event => {
  if (event.target === imageViewer) imageViewer.close();
});

document.getElementById('year').textContent = new Date().getFullYear();
const appointmentDate = document.getElementById('appointment-date');
if (appointmentDate) {
  const dateParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const dateValues = {};
  dateParts.forEach(part => { dateValues[part.type] = part.value; });
  appointmentDate.min = `${dateValues.year}-${dateValues.month}-${dateValues.day}`;
}

const measurementGarment = document.getElementById('measurement-garment');
if (measurementGarment) {
  const measurementGroups = document.querySelectorAll('.measurement-group');
  const measurementStatus = document.getElementById('measurement-selection-status');

  const updateMeasurementGroup = () => {
    const selectedOption = measurementGarment.options[measurementGarment.selectedIndex];
    measurementGroups.forEach(group => {
      const active = group.dataset.garment === measurementGarment.value;
      group.hidden = !active;
      group.disabled = !active;
    });
    measurementStatus.textContent = measurementGarment.value
      ? `${selectedOption.text} measurements are shown below.`
      : 'Choose a garment to see its measurement fields.';
  };

  measurementGarment.addEventListener('change', updateMeasurementGroup);
  updateMeasurementGroup();
}

const toggle = document.querySelector('.menu-toggle'); const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  toggle.textContent = open ? '×' : '☰';
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open menu');
  toggle.textContent = '☰';
}));
