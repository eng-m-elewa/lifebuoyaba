// Lifebuoy ABA — static clone interactions
// Mirrors the original Base44 app behaviour (mobile nav + contact form success state).
(function () {
  'use strict';

  // ---- Mobile navigation ----
  var header = document.querySelector('header');
  var toggle = header && header.querySelector('button.md\\:hidden');
  if (toggle && header) {
    var menu = document.createElement('nav');
    menu.setAttribute('aria-label', 'Mobile');
    menu.className = 'md:hidden bg-white border-t border-gray-100 px-4 py-4 flex flex-col gap-2';
    menu.style.display = 'none';
    menu.innerHTML = [
      ['index.html', 'Home'], ['services.html', 'Services'],
      ['qba-courses.html', 'QBA Courses'], ['about.html', 'About'],
      ['contact.html', 'Contact'],
      ['https://lifebuoyaba.elewa.tech', 'Platform', true]
    ].map(function (l) {
      return '<a href="' + l[0] + '"' + (l[2] ? ' target="_blank" rel="noopener noreferrer"' : '') +
        ' class="py-2 px-3 rounded-lg text-[#1E3A5F] font-medium hover:bg-gray-100">' + l[1] + '</a>';
    }).join('');
    header.appendChild(menu);
    toggle.addEventListener('click', function () {
      menu.style.display = (menu.style.display === 'none') ? 'flex' : 'none';
    });
  }

  // ---- Contact form (same behaviour as the original: fake 1.5s send -> Thank You) ----
  var form = document.querySelector('form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var original = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = 'Sending...'; }
      setTimeout(function () {
        var wrap = form.parentElement;
        if (!wrap) return;
        var thanks = document.createElement('div');
        thanks.className = 'text-center py-12';
        thanks.innerHTML =
          '<div style="width:80px;height:80px;background:#dcfce7;border-radius:9999px;display:flex;align-items:center;justify-content:center;margin:0 auto 24px">' +
            '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' +
          '</div>' +
          '<h3 style="font-size:24px;font-weight:700;color:#1E3A5F;margin-bottom:12px">Thank You!</h3>' +
          '<p style="color:#4b5563;max-width:28rem;margin:0 auto">We\'ve received your inquiry and will contact you within 24 hours to discuss how we can help your family.</p>';
        form.replaceWith(thanks);
      }, 1500);
    });
  }
})();
