// Lifebuoy ABA LLC — site interactions (zero dependencies).
// Handles bilingual mobile navigation, ?service= prefill, and real form submission to contact.php.
(function () {
  'use strict';

  var isAr = document.documentElement.lang === 'ar';

  // ---- Bilingual mobile navigation ----
  var header = document.querySelector('header');
  var toggle = header && header.querySelector('button.md\\:hidden');
  if (toggle && header) {
    var menu = document.createElement('nav');
    menu.id = 'mobile-nav';
    menu.setAttribute('aria-label', isAr ? 'قائمة الجوال' : 'Mobile');
    menu.className = 'md:hidden bg-white border-t border-gray-100 px-4 py-4 flex flex-col gap-2';
    menu.style.display = 'none';

    var links = isAr
      ? [
          ['index.html', 'الرئيسية'],
          ['qba-courses.html', 'دورات QABA'],
          ['../services.html', 'الخدمات (EN)'],
          ['../about.html', 'عن المؤسسة (EN)'],
          ['../contact.html', 'تواصل معنا'],
          ['https://learn.lifebuoyaba.com/?lang=ar', 'المنصة التعليمية', true],
          ['../index.html', 'English Version']
        ]
      : [
          ['index.html', 'Home'],
          ['services.html', 'Services'],
          ['qba-courses.html', 'QBA Courses'],
          ['about.html', 'About'],
          ['contact.html', 'Contact'],
          ['https://learn.lifebuoyaba.com', 'Platform', true],
          ['ar/index.html', 'العربية']
        ];

    menu.innerHTML = links
      .map(function (l) {
        var extra = l[2] ? ' target="_blank" rel="noopener noreferrer"' : '';
        return (
          '<a href="' + l[0] + '"' + extra +
          ' class="py-2 px-3 rounded-lg text-[#1E3A5F] font-medium hover:bg-gray-100">' +
          l[1] + '</a>'
        );
      })
      .join('');

    header.appendChild(menu);

    toggle.addEventListener('click', function () {
      var isOpen = menu.style.display !== 'none';
      menu.style.display = isOpen ? 'none' : 'flex';
      toggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    });
  }

  // ---- Prefill contact service select from query string (?service=qaba-abat) ----
  var serviceSelect = document.getElementById('service');
  if (serviceSelect && window.location.search) {
    try {
      var params = new URLSearchParams(window.location.search);
      var preselect = params.get('service');
      if (preselect) {
        for (var i = 0; i < serviceSelect.options.length; i++) {
          if (serviceSelect.options[i].value === preselect) {
            serviceSelect.value = preselect;
            break;
          }
        }
      }
    } catch (_) {
      // Ignore malformed query string
    }
  }

  // ---- Real contact form submission via contact.php ----
  var form = document.getElementById('contact-form');
  if (form) {
    var statusBox = document.getElementById('form-status');
    var submitBtn = form.querySelector('button[type="submit"]');

    function showError(msg) {
      if (!statusBox) return;
      statusBox.className = 'lb-alert lb-alert--error';
      statusBox.setAttribute('role', 'alert');
      statusBox.innerHTML =
        '<strong>Could not send message:</strong> ' + msg +
        ' <br>Direct contact: <a href="mailto:info@lifebuoyaba.com">info@lifebuoyaba.com</a> or <a href="tel:+17034991179">(703) 499-1179</a>.';
      statusBox.hidden = false;
    }

    function clearStatus() {
      if (!statusBox) return;
      statusBox.hidden = true;
      statusBox.textContent = '';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearStatus();

      if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var originalHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      var payload = {
        name: (form.elements.name && form.elements.name.value || '').trim(),
        email: (form.elements.email && form.elements.email.value || '').trim(),
        phone: (form.elements.phone && form.elements.phone.value || '').trim(),
        child_age: (form.elements.child_age && form.elements.child_age.value || '').trim(),
        service: (form.elements.service && form.elements.service.value || '').trim(),
        message: (form.elements.message && form.elements.message.value || '').trim(),
        website: (form.elements.website && form.elements.website.value || '').trim()
      };

      fetch(form.getAttribute('action') || 'contact.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res
            .json()
            .catch(function () {
              return { ok: false, message: 'Unexpected server response.' };
            })
            .then(function (data) {
              return { status: res.status, data: data };
            });
        })
        .then(function (result) {
          if (result.status >= 200 && result.status < 300 && result.data && result.data.ok) {
            var thanks = document.createElement('div');
            thanks.className = 'text-center py-12';
            thanks.setAttribute('role', 'status');
            thanks.innerHTML =
              '<div style="width:80px;height:80px;background:#dcfce7;border-radius:9999px;display:flex;align-items:center;justify-content:center;margin:0 auto 24px">' +
                '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' +
              '</div>' +
              '<h3 style="font-size:24px;font-weight:700;color:#1B3B6F;margin-bottom:12px">Thank You!</h3>' +
              '<p style="color:#526377;max-width:28rem;margin:0 auto"></p>';
            thanks.querySelector('p').textContent =
              result.data.message ||
              "We've received your inquiry and will contact you within 24 hours.";
            form.replaceWith(thanks);
          } else {
            showError((result.data && result.data.message) || 'Please check your entries and try again.');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalHtml;
            }
          }
        })
        .catch(function () {
          showError('Network error. Please check your connection and try again.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalHtml;
          }
        });
    });
  }
})();
