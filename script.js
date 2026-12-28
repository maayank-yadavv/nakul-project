/**
 * Shri Shanti Event Organizer — Interactive Website Behaviour
 */

(function () {
  'use strict';

  var CATEGORY_LABELS = {
    birthday: 'Birthday',
    anniversary: 'Anniversary',
    restaurant: 'Restaurant',
    lighting: 'Lighting',
    'home-decor': 'Home Decor'
  };

  var config = window.SITE_CONFIG || {};
  var sitePhotos = window.SITE_PHOTOS || {};
  var galleryItems = Array.isArray(window.GALLERY_ITEMS) ? window.GALLERY_ITEMS : [];

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function extractDigits(value) {
    return String(value || '').replace(/\D/g, '');
  }

  function isConfiguredValue(value) {
    var str = String(value || '').trim();
    if (!str) return false;
    if (/x{3,}/i.test(str)) return false;
    if (/your\s+(studio|office|instagram|handle)/i.test(str)) return false;
    return true;
  }

  function getWhatsAppInfo() {
    var raw = String(config.WHATSAPP || '').trim();
    var digits = extractDigits(raw);
    var isValid = isConfiguredValue(raw) && digits.length >= 8;
    // If user entered a 10-digit Indian mobile number without country code, prepend 91
    if (isValid && digits.length === 10) {
      digits = '91' + digits;
    }
    return { isValid: isValid, digits: digits, raw: raw };
  }

  function buildWhatsAppUrl(message) {
    var wa = getWhatsAppInfo();
    var encoded = encodeURIComponent(message || 'Hello Shri Shanti Event Organizer, I would like to enquire about an event.');
    if (wa.isValid) {
      return 'https://wa.me/' + wa.digits + '?text=' + encoded;
    }
    return 'https://api.whatsapp.com/send?text=' + encoded;
  }

  var toastTimer = null;
  function showToast(text) {
    var toastEl = document.getElementById('site-toast');
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 3800);
  }

  function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = String(text || '');
    return div.innerHTML;
  }

  /* ------------------------------------------------------------------------
     Sticky Header & Mobile Navigation
     ------------------------------------------------------------------------ */
  function initNavigation() {
    var header = document.getElementById('site-header');
    var toggle = document.getElementById('menu-toggle');
    var mobileMenu = document.getElementById('mobile-menu');
    var navLinks = document.querySelectorAll('.nav-link');

    function updateScrollState() {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    function closeMobileMenu() {
      if (!toggle || !mobileMenu) return;
      mobileMenu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
    }

    function openMobileMenu() {
      if (!toggle || !mobileMenu) return;
      mobileMenu.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation menu');
    }

    if (toggle && mobileMenu) {
      toggle.addEventListener('click', function () {
        var expanded = toggle.getAttribute('aria-expanded') === 'true';
        if (expanded) {
          closeMobileMenu();
        } else {
          openMobileMenu();
        }
      });

      mobileMenu.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
          closeMobileMenu();
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !mobileMenu.hidden) {
          closeMobileMenu();
          toggle.focus();
        }
      });

      window.addEventListener('resize', function () {
        if (window.innerWidth >= 960 && !mobileMenu.hidden) {
          closeMobileMenu();
        }
      });
    }

    // Active section highlight in desktop nav
    if ('IntersectionObserver' in window && navLinks.length) {
      var sectionMap = {};
      navLinks.forEach(function (link) {
        var hash = link.getAttribute('href');
        if (hash && hash.charAt(0) === '#') {
          var target = document.getElementById(hash.slice(1));
          if (target) {
            sectionMap[target.id] = link;
          }
        }
      });

      var navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && sectionMap[entry.target.id]) {
              navLinks.forEach(function (l) {
                l.classList.remove('is-active');
              });
              sectionMap[entry.target.id].classList.add('is-active');
            }
          });
        },
        { rootMargin: '-35% 0px -55% 0px' }
      );

      Object.keys(sectionMap).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) navObserver.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Contact Config & Google Map Setup
     ------------------------------------------------------------------------ */
  function initConfig() {
    var yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    // Phone
    var phoneEl = document.getElementById('contact-phone');
    if (phoneEl && config.PHONE) {
      phoneEl.textContent = config.PHONE;
      var phoneDigits = extractDigits(config.PHONE);
      if (isConfiguredValue(config.PHONE) && phoneDigits.length >= 7) {
        var cleanTel = config.PHONE.trim().startsWith('+') ? '+' + phoneDigits : phoneDigits;
        phoneEl.setAttribute('href', 'tel:' + cleanTel);
      } else {
        phoneEl.setAttribute('href', '#booking');
        phoneEl.removeAttribute('target');
        phoneEl.addEventListener('click', function (e) {
          e.preventDefault();
          showToast('Add your phone number in config.js — or send an enquiry below.');
          var booking = document.getElementById('booking');
          if (booking) booking.scrollIntoView({ behavior: 'smooth' });
        });
      }
    }

    // WhatsApp (Footer + Floating Button)
    var waInfo = getWhatsAppInfo();
    var defaultGreeting = 'Hello Shri Shanti Event Organizer, I would like to enquire about an upcoming celebration.';
    var waUrl = buildWhatsAppUrl(defaultGreeting);

    var contactWaEl = document.getElementById('contact-whatsapp');
    var floatingWaEl = document.getElementById('floating-whatsapp');

    if (contactWaEl) {
      var formattedWa = waInfo.digits;
      if (/^91\d{10}$/.test(waInfo.digits)) {
        formattedWa = '+91 ' + waInfo.digits.slice(2, 7) + ' ' + waInfo.digits.slice(7);
      } else if (waInfo.digits) {
        formattedWa = '+' + waInfo.digits;
      }
      contactWaEl.textContent = waInfo.isValid ? formattedWa : 'Chat on WhatsApp';
      contactWaEl.setAttribute('href', waUrl);
    }
    if (floatingWaEl) {
      floatingWaEl.setAttribute('href', waUrl);
    }

    [contactWaEl, floatingWaEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('click', function (e) {
        if (!waInfo.isValid) {
          e.preventDefault();
          showToast('Set your WHATSAPP number in config.js, or fill the booking form below.');
          var booking = document.getElementById('booking');
          if (booking) booking.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    // Instagram (Footer + Gallery Creator Box)
    var igEl = document.getElementById('contact-instagram');
    var galleryIgHandleEl = document.getElementById('gallery-ig-handle');
    var galleryIgLinkEl = document.getElementById('gallery-ig-link');
    if (config.INSTAGRAM) {
      var rawIg = String(config.INSTAGRAM).trim();
      var igUrl = rawIg;
      var igLabel = rawIg;

      if (/^https?:\/\//i.test(rawIg)) {
        var cleaned = rawIg.split('#')[0].split('?')[0].replace(/\/+$/, '');
        var parts = cleaned.split('/');
        var handle = parts[parts.length - 1] || rawIg;
        igLabel = handle.charAt(0) === '@' ? handle : '@' + handle;
        igUrl = cleaned + '/';
      } else {
        var cleanHandle = rawIg.replace(/^@/, '');
        igLabel = '@' + cleanHandle;
        igUrl = 'https://instagram.com/' + encodeURIComponent(cleanHandle);
      }

      if (igEl) {
        igEl.textContent = igLabel;
        igEl.setAttribute('href', igUrl);
      }
      if (galleryIgHandleEl) {
        galleryIgHandleEl.textContent = igLabel;
      }
      if (galleryIgLinkEl) {
        galleryIgLinkEl.setAttribute('href', igUrl);
      }
    }

    // Hours
    var hoursEl = document.getElementById('contact-hours');
    if (hoursEl && config.HOURS) {
      hoursEl.textContent = config.HOURS;
    }

    // Address & Map
    var addressEl = document.getElementById('contact-address');
    var mapPreviewEl = document.getElementById('map-address-preview');
    if (addressEl && config.ADDRESS) {
      addressEl.textContent = config.ADDRESS;
    }
    if (mapPreviewEl && config.ADDRESS) {
      mapPreviewEl.textContent = config.ADDRESS;
    }

    var mapLinkEl = document.getElementById('contact-map-link');
    var mapCardEl = document.getElementById('map-card');
    if (mapLinkEl && config.MAP_LINK) {
      var mapLink = String(config.MAP_LINK).trim();
      mapLinkEl.setAttribute('href', mapLink);

      function renderMapEmbed(embedSrc) {
        if (!mapCardEl) return;
        mapCardEl.innerHTML =
          '<iframe class="map-embed-frame" src="' +
          escapeHtml(embedSrc) +
          '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Shri Shanti Event Organizer Location Map" allowfullscreen></iframe>' +
          '<div class="map-card-bar">' +
            '<span class="map-coords">Google Maps</span>' +
            '<a href="' + escapeHtml(mapLink) + '" class="btn btn-gold-outline btn-sm" target="_blank" rel="noopener noreferrer">Open in Maps</a>' +
          '</div>';
      }

      if (/\/maps\/embed/i.test(mapLink) || /output=embed/i.test(mapLink)) {
        renderMapEmbed(mapLink);
      } else {
        // Extract search query or Plus Code from standard Google Maps share/search links
        var match = mapLink.match(/[?&](?:query|q)=([^&#]+)/i);
        var queryParam = match ? decodeURIComponent(match[1].replace(/\+/g, ' ')) : '';
        if (queryParam && typeof fetch === 'function') {
          var embedUrl = 'https://maps.google.com/maps?q=' + encodeURIComponent(queryParam) + '&z=16&output=embed';
          fetch('https://maps.google.com/favicon.ico', { mode: 'no-cors', cache: 'no-store' })
            .then(function () {
              renderMapEmbed(embedUrl);
            })
            .catch(function () {
              // Keep offline-safe architectural map card with Open in Google Maps link
            });
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Safe Photo Mounting (Hero & About) — Missing photos keep placeholders
     ------------------------------------------------------------------------ */
  function mountSectionPhoto(slotId, src, altText, isHero) {
    var slot = document.getElementById(slotId);
    if (!slot) return;

    var cleanSrc = String(src || '').trim();
    if (!cleanSrc) return;

    var img = document.createElement('img');
    img.alt = altText || 'Shri Shanti Event Organizer';
    img.decoding = isHero ? 'sync' : 'async';
    if (isHero) {
      img.fetchPriority = 'high';
    }

    var settled = false;
    function markLoaded() {
      if (settled || img.naturalWidth <= 0) return;
      settled = true;
      var finish = function () {
        img.classList.add('is-loaded');
        var placeholder = slot.querySelector('.photo-placeholder');
        if (placeholder) placeholder.hidden = true;
      };
      if (typeof img.decode === 'function') {
        img.decode().then(finish).catch(finish);
      } else {
        finish();
      }
    }

    function markFailed() {
      if (settled) return;
      settled = true;
      if (img.parentNode) img.parentNode.removeChild(img);
      var placeholder = slot.querySelector('.photo-placeholder');
      if (placeholder) placeholder.hidden = false;
    }

    img.addEventListener('load', markLoaded);
    img.addEventListener('error', markFailed);

    // Append to DOM immediately so browser starts loading without lazy-load stalls
    slot.appendChild(img);
    img.src = cleanSrc;

    if (img.complete) {
      if (img.naturalWidth > 0) {
        markLoaded();
      } else {
        markFailed();
      }
    }
  }

  /* ------------------------------------------------------------------------
     Our Work Gallery + Filter Tabs + Lightbox
     ------------------------------------------------------------------------ */
  var activeFilter = 'all';
  var lightboxItems = [];
  var lightboxIndex = 0;
  var lastFocusedEl = null;

  function createPlaceholderMarkup() {
    return (
      '<div class="gallery-placeholder">' +
        '<svg class="gallery-placeholder-icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
          '<path d="M24 8C26.2 15.5 32.5 21.8 40 24C32.5 26.2 26.2 32.5 24 40C21.8 32.5 15.5 26.2 8 24C15.5 21.8 21.8 15.5 24 8Z" stroke="currentColor" stroke-width="1.2" />' +
          '<circle cx="24" cy="24" r="14" stroke="currentColor" stroke-width="0.9" stroke-dasharray="2.5 3.5" />' +
        '</svg>' +
        '<span class="gallery-placeholder-status">Photo coming soon</span>' +
      '</div>'
    );
  }

  function updateLightboxPool() {
    lightboxItems = [];
    var frames = document.querySelectorAll('#gallery-grid .gallery-frame[data-loaded-src]');
    frames.forEach(function (frame) {
      lightboxItems.push({
        src: frame.getAttribute('data-loaded-src'),
        alt: frame.getAttribute('data-loaded-alt') || '',
        title: frame.getAttribute('data-loaded-title') || ''
      });
    });
  }

  function openLightbox(src) {
    updateLightboxPool();
    if (!lightboxItems.length) return;

    var foundIdx = lightboxItems.findIndex(function (item) {
      return item.src === src;
    });
    lightboxIndex = foundIdx >= 0 ? foundIdx : 0;
    lastFocusedEl = document.activeElement;

    renderLightboxSlide();

    var lightbox = document.getElementById('lightbox');
    if (!lightbox) return;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    var closeBtn = document.getElementById('lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    var lightbox = document.getElementById('lightbox');
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function renderLightboxSlide() {
    var item = lightboxItems[lightboxIndex];
    if (!item) return;

    var img = document.getElementById('lightbox-img');
    var caption = document.getElementById('lightbox-caption');
    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');

    if (img) {
      img.src = item.src;
      img.alt = item.alt || item.title;
    }
    if (caption) {
      caption.textContent = item.title;
    }

    var hasMultiple = lightboxItems.length > 1;
    if (prevBtn) prevBtn.hidden = !hasMultiple;
    if (nextBtn) nextBtn.hidden = !hasMultiple;
  }

  function stepLightbox(delta) {
    if (lightboxItems.length < 2) return;
    lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
    renderLightboxSlide();
  }

  function initLightbox() {
    var closeBtn = document.getElementById('lightbox-close');
    var backdrop = document.getElementById('lightbox-backdrop');
    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');
    var lightbox = document.getElementById('lightbox');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', function () { stepLightbox(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepLightbox(1); });

    document.addEventListener('keydown', function (e) {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  function renderGallery(filter) {
    var grid = document.getElementById('gallery-grid');
    if (!grid) return;

    activeFilter = filter || 'all';
    grid.innerHTML = '';

    var itemsToRender = galleryItems.filter(function (item) {
      return activeFilter === 'all' || item.category === activeFilter;
    });

    if (!itemsToRender.length) {
      var emptyCard = document.createElement('div');
      emptyCard.className = 'gallery-card';
      emptyCard.innerHTML =
        '<div class="gallery-frame">' +
          createPlaceholderMarkup() +
        '</div>' +
        '<div class="gallery-meta">' +
          '<h3 class="gallery-title">' + escapeHtml(CATEGORY_LABELS[activeFilter] || 'Gallery') + '</h3>' +
          '<span class="gallery-tag">Upcoming</span>' +
        '</div>';
      grid.appendChild(emptyCard);
      return;
    }

    itemsToRender.forEach(function (item) {
      var card = document.createElement('article');
      card.className = 'gallery-card';

      var frame = document.createElement('div');
      frame.className = 'gallery-frame';
      frame.innerHTML = createPlaceholderMarkup();

      var catLabel = CATEGORY_LABELS[item.category] || item.category || 'Celebration';
      var titleText = item.title || catLabel;

      var meta = document.createElement('div');
      meta.className = 'gallery-meta';
      meta.innerHTML =
        '<h3 class="gallery-title">' + escapeHtml(titleText) + '</h3>' +
        '<span class="gallery-tag">' + escapeHtml(catLabel) + '</span>';

      card.appendChild(frame);
      card.appendChild(meta);
      grid.appendChild(card);
      bindTiltElement(card, 5);

      var cleanSrc = String(item.src || '').trim();
      if (cleanSrc) {
        var img = document.createElement('img');
        img.className = 'gallery-img';
        img.alt = item.alt || titleText;
        img.decoding = 'sync';

        var settled = false;
        function onPhotoReady() {
          if (settled || img.naturalWidth <= 0) return;
          settled = true;

          var revealCard = function () {
            img.classList.add('is-loaded');
            var placeholder = frame.querySelector('.gallery-placeholder');
            if (placeholder) placeholder.hidden = true;
          };
          if (typeof img.decode === 'function') {
            img.decode().then(revealCard).catch(revealCard);
          } else {
            revealCard();
          }

          var badge = document.createElement('span');
          badge.className = 'gallery-expand-badge';
          badge.setAttribute('aria-hidden', 'true');
          badge.style.zIndex = '2';
          badge.innerHTML =
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">' +
              '<path d="M15 3H21V9M9 21H3V15M21 3L14 10M3 21L10 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />' +
            '</svg>';
          frame.appendChild(badge);

          frame.classList.add('is-clickable');
          frame.setAttribute('role', 'button');
          frame.setAttribute('tabindex', '0');
          frame.setAttribute('aria-label', 'View full screen: ' + titleText);
          frame.setAttribute('data-loaded-src', cleanSrc);
          frame.setAttribute('data-loaded-alt', item.alt || titleText);
          frame.setAttribute('data-loaded-title', titleText);

          frame.addEventListener('click', function () {
            openLightbox(cleanSrc);
          });
          frame.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openLightbox(cleanSrc);
            }
          });
        }

        function onPhotoError() {
          if (settled) return;
          settled = true;
          if (img.parentNode) img.parentNode.removeChild(img);
          var placeholder = frame.querySelector('.gallery-placeholder');
          if (placeholder) placeholder.hidden = false;
        }

        img.addEventListener('load', onPhotoReady);
        img.addEventListener('error', onPhotoError);

        // Append immediately inside the frame so loading starts in every viewport
        frame.appendChild(img);
        img.src = cleanSrc;

        if (img.complete) {
          if (img.naturalWidth > 0) {
            onPhotoReady();
          } else {
            onPhotoError();
          }
        }
      }
    });
  }

  function initGallery() {
    var filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterButtons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        renderGallery(btn.getAttribute('data-filter'));
      });
    });

    renderGallery('all');
    initLightbox();
  }

  /* ------------------------------------------------------------------------
     Service Enquire Buttons -> Pre-fill Booking Form
     ------------------------------------------------------------------------ */
  function initServiceEnquiryLinks() {
    var enquireButtons = document.querySelectorAll('.btn-enquire[data-service]');
    var eventTypeSelect = document.getElementById('event-type');
    var bookingSection = document.getElementById('booking');
    var nameInput = document.getElementById('guest-name');

    enquireButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var service = btn.getAttribute('data-service');
        if (eventTypeSelect && service) {
          eventTypeSelect.value = service;
          eventTypeSelect.classList.remove('is-invalid');
          var errEl = document.getElementById('error-eventType');
          if (errEl) errEl.textContent = '';
        }
        if (bookingSection) {
          bookingSection.scrollIntoView({ behavior: 'smooth' });
        }
        if (nameInput) {
          setTimeout(function () {
            nameInput.focus({ preventScroll: true });
          }, 450);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Booking Form Validation & WhatsApp Message Builder
     ------------------------------------------------------------------------ */
  function formatReadableDate(isoDate) {
    if (!isoDate) return '';
    var parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var monthIdx = parseInt(parts[1], 10) - 1;
    if (monthIdx < 0 || monthIdx > 11) return isoDate;
    return parts[2] + ' ' + months[monthIdx] + ' ' + parts[0];
  }

  function initBookingForm() {
    var form = document.getElementById('booking-form');
    if (!form) return;

    var dateInput = document.getElementById('event-date');
    if (dateInput) {
      var now = new Date();
      var yyyy = now.getFullYear();
      var mm = String(now.getMonth() + 1).padStart(2, '0');
      var dd = String(now.getDate()).padStart(2, '0');
      dateInput.setAttribute('min', yyyy + '-' + mm + '-' + dd);
    }

    var requiredFields = [
      { id: 'guest-name', errId: 'error-name', label: 'Please enter your name.' },
      { id: 'guest-phone', errId: 'error-phone', label: 'Please enter a valid phone number.' },
      { id: 'event-type', errId: 'error-eventType', label: 'Please choose an event type.' },
      { id: 'event-date', errId: 'error-date', label: 'Please choose an event date.' },
      { id: 'event-location', errId: 'error-location', label: 'Please share the location or venue.' },
      { id: 'guest-count', errId: 'error-guests', label: 'Please enter an approximate guest count.' }
    ];

    requiredFields.forEach(function (field) {
      var el = document.getElementById(field.id);
      var errEl = document.getElementById(field.errId);
      if (!el) return;
      var evtName = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evtName, function () {
        el.classList.remove('is-invalid');
        if (errEl) errEl.textContent = '';
      });
    });

    var statusBox = document.getElementById('booking-status');
    var statusNote = document.getElementById('booking-status-note');
    var messagePreview = document.getElementById('message-preview');
    var statusWaLink = document.getElementById('status-wa-link');
    var copyBtn = document.getElementById('copy-message-btn');

    if (copyBtn && messagePreview) {
      copyBtn.addEventListener('click', function () {
        var text = messagePreview.textContent || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showToast('Enquiry message copied to clipboard.');
          }).catch(function () {
            showToast('Please select and copy the message above.');
          });
        } else {
          showToast('Please select and copy the message above.');
        }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstInvalid = null;
      requiredFields.forEach(function (field) {
        var el = document.getElementById(field.id);
        var errEl = document.getElementById(field.errId);
        if (!el) return;

        var val = String(el.value || '').trim();
        var valid = val.length > 0;
        if (field.id === 'guest-phone' && valid) {
          valid = extractDigits(val).length >= 7;
        }

        if (!valid) {
          el.classList.add('is-invalid');
          if (errEl) errEl.textContent = field.label;
          if (!firstInvalid) firstInvalid = el;
        } else {
          el.classList.remove('is-invalid');
          if (errEl) errEl.textContent = '';
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var name = document.getElementById('guest-name').value.trim();
      var phone = document.getElementById('guest-phone').value.trim();
      var eventType = document.getElementById('event-type').value.trim();
      var dateRaw = document.getElementById('event-date').value.trim();
      var location = document.getElementById('event-location').value.trim();
      var guests = document.getElementById('guest-count').value.trim();
      var budget = document.getElementById('event-budget').value.trim();
      var message = document.getElementById('event-message').value.trim();

      var lines = [
        'Hello Shri Shanti Event Organizer,',
        'I would like to enquire about booking an event:',
        '',
        'Name: ' + name,
        'Phone: ' + phone,
        'Event Type: ' + eventType,
        'Event Date: ' + formatReadableDate(dateRaw),
        'Location / Venue: ' + location,
        'Guest Count: ' + guests
      ];

      if (budget) {
        lines.push('Estimated Budget: ' + budget);
      }
      if (message) {
        lines.push('Message: ' + message);
      }

      var fullMessage = lines.join('\n');
      var waUrl = buildWhatsAppUrl(fullMessage);
      var waInfo = getWhatsAppInfo();

      if (messagePreview) messagePreview.textContent = fullMessage;
      if (statusWaLink) statusWaLink.setAttribute('href', waUrl);
      if (statusNote) {
        statusNote.textContent = waInfo.isValid
          ? 'Opening WhatsApp with your details filled in. You can also reopen or copy the message below.'
          : 'Your enquiry message is ready below. (Once a WhatsApp business number is saved in config.js, it will route straight to that number.)';
      }
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      if (waInfo.isValid) {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Gentle Scroll Fade-Ins
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) return;

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible-instant');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    revealEls.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.98) {
        el.classList.add('is-visible-instant');
      } else {
        observer.observe(el);
      }
    });
  }

  /* ------------------------------------------------------------------------
     60fps GPU-Accelerated 3D Card Tilt & Specular Light
     ------------------------------------------------------------------------ */
  var tiltEnabled = (function () {
    if (!window.matchMedia) return false;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return finePointer && !reducedMotion;
  })();

  function bindTiltElement(el, maxTilt) {
    if (!tiltEnabled || !el || el.dataset.tiltBound === '1') return;
    el.dataset.tiltBound = '1';

    var limit = typeof maxTilt === 'number' ? maxTilt : parseFloat(el.getAttribute('data-tilt-max')) || 5.5;
    var rect = null;
    var rafId = 0;
    var pendingX = 0;
    var pendingY = 0;

    function applyTilt() {
      rafId = 0;
      if (!rect || !rect.width || !rect.height) return;
      var px = Math.max(0, Math.min(1, (pendingX - rect.left) / rect.width));
      var py = Math.max(0, Math.min(1, (pendingY - rect.top) / rect.height));
      var ry = ((px - 0.5) * 2 * limit).toFixed(2);
      var rx = ((0.5 - py) * 2 * limit).toFixed(2);

      el.style.setProperty('--rx', rx + 'deg');
      el.style.setProperty('--ry', ry + 'deg');
      el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    }

    el.addEventListener('pointerenter', function () {
      rect = el.getBoundingClientRect();
      el.classList.add('is-tilting');
    }, { passive: true });

    el.addEventListener('pointermove', function (e) {
      if (!rect) rect = el.getBoundingClientRect();
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTilt);
      }
    }, { passive: true });

    function resetTilt() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      rect = null;
      el.classList.remove('is-tilting');
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    }

    el.addEventListener('pointerleave', resetTilt, { passive: true });
    el.addEventListener('pointercancel', resetTilt, { passive: true });
  }

  function init3DTilt() {
    if (!tiltEnabled) return;
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      bindTiltElement(el);
    });
    document.querySelectorAll('.service-card').forEach(function (el) {
      bindTiltElement(el, 6);
    });
    document.querySelectorAll('.process-step').forEach(function (el) {
      bindTiltElement(el, 4.5);
    });
    document.querySelectorAll('.instagram-creator-box').forEach(function (el) {
      bindTiltElement(el, 2.5);
    });
  }

  /* ------------------------------------------------------------------------
     Initialise Immediately When DOM Ready
     ------------------------------------------------------------------------ */
  function initApp() {
    initNavigation();
    initConfig();
    mountSectionPhoto('hero-photo-slot', sitePhotos.hero, sitePhotos.heroAlt, true);
    mountSectionPhoto('about-photo-slot', sitePhotos.about, sitePhotos.aboutAlt, false);
    initGallery();
    initServiceEnquiryLinks();
    initBookingForm();
    initScrollReveal();
    init3DTilt();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
