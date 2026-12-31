(() => {
  const panel = document.querySelector('aside[aria-labelledby="calc"]');
  const mb = panel.querySelector('#mb');
  const quantity = panel.querySelector('#quantity');
  const result = panel.querySelector('output');
  const ko = document.documentElement.lang === 'ko';
  const format = new Intl.NumberFormat(ko ? 'ko-KR' : 'en-US', {maximumFractionDigits: 2});
  function update() {
    if (!mb.validity.valid || !quantity.validity.valid) {
      result.textContent = ko ? '한도와 장수를 확인하세요.' : 'Check both values.';
      return;
    }
    const value = mb.valueAsNumber / quantity.valueAsNumber;
    result.textContent = (value < 0.01 ? '< 0.01' : '≈ ' + format.format(value)) + ' MB';
  }
  panel.addEventListener('input', update);
  update();
  panel.hidden = false;
})();
