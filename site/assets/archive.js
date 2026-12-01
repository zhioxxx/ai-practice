(() => {
  const form = document.querySelector('#filters');
  const query = document.querySelector('#query');
  const date = document.querySelector('#date');
  const topic = document.querySelector('#topic');
  const count = document.querySelector('#count');
  const empty = document.querySelector('#empty');
  const normalize = value => value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim();
  const rows = Array.from(document.querySelectorAll('[data-article]'), element => ({
    element, search: normalize(element.dataset.search)
  }));
  function update() {
    const terms = normalize(query.value).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const {element, search} of rows) {
      const {dataset} = element;
      const matches = terms.every(term => search.includes(term))
        && (!date.value || date.value === dataset.date)
        && (!topic.value || topic.value === dataset.topic);
      element.hidden = !matches;
      if (matches) visible++;
    }
    count.textContent = visible + (visible === 1 ? ' article' : ' articles');
    empty.hidden = visible !== 0;
  }
  form.hidden = false;
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', event => { event.preventDefault(); update(); });
  form.addEventListener('reset', () => setTimeout(update, 0));
  update();
})();
