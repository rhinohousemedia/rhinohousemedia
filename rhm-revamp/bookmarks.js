(() => {
  const routes = {
    '#creative-direction': 'rhm-revamp/creative-direction.html',
    '#creative-approach': 'rhm-revamp/creative-direction.html',
    '#campaigns': 'rhm-revamp/campaigns.html',
    '#production': 'production-contact.html#production',
    '#contact': 'production-contact.html#contact'
  };
  function restore() {
    if (routes[location.hash]) location.replace(new URL(routes[location.hash],location.href).href);
  }
  restore();
  window.addEventListener('hashchange', restore);
})();
