document.addEventListener('DOMContentLoaded', function () {
  var burgerBtn = document.getElementById('burgerBtn');
  var mainNav = document.getElementById('mainNav');

  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener('click', function () {
      mainNav.classList.toggle('nav--open');
      var isExpanded = mainNav.classList.contains('nav--open');
      burgerBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    });
  }

  var dropdownItems = document.querySelectorAll('.nav__item--dropdown');

  dropdownItems.forEach(function (item) {
    var toggle = item.querySelector('.nav__link');
    if (toggle) {
      toggle.addEventListener('click', function (e) {
        var href = toggle.getAttribute('href');
        if (!href || href === '#' || href === 'javascript:void(0)') {
          e.preventDefault();
        }

        dropdownItems.forEach(function (other) {
          if (other !== item) {
            other.classList.remove('is-open');
          }
        });

        item.classList.toggle('is-open');
      });
    }
  });

  document.addEventListener('click', function (e) {
    dropdownItems.forEach(function (item) {
      if (!item.contains(e.target)) {
        item.classList.remove('is-open');
      }
    });

    if (burgerBtn && mainNav && mainNav.classList.contains('nav--open')) {
      if (!mainNav.contains(e.target) && !burgerBtn.contains(e.target)) {
        mainNav.classList.remove('nav--open');
        burgerBtn.setAttribute('aria-expanded', 'false');
      }
    }
  });
});
