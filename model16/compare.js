(() => {
  const byId = id => document.getElementById(id);
  const select = byId('scene');
  const split = byId('split');
  let heat = false;
  for (const [index, capture] of captures.entries()) {
    select.add(new Option(`${capture.title} · ${capture.name} vs Model16`, index));
  }
  function render() {
    const item = captures[select.selectedIndex];
    byId('lhs').src = item.left;
    byId('lhs').alt = item.name;
    byId('rhs').src = heat ? item.heat : item.right;
    byId('rhs').alt = heat ? 'Amplified difference' : 'Model16';
    byId('ln').textContent = heat ? 'Difference ×8' : item.name;
    byId('screen').classList.toggle('diff', heat);
    byId('heat').setAttribute('aria-pressed', String(heat));
    byId('wipe').setAttribute('aria-pressed', String(!heat));
    byId('changed').textContent = item.changed.toLocaleString('en-US');
    byId('peak').textContent = item.peak;
    byId('mae').textContent = item.mae.toFixed(5);
    byId('where').textContent = heat
      ? 'Each cell shows the largest absolute RGB difference in a 6 × 6 area, amplified eight times and capped at 255. Black means an exact match.'
      : 'Drag the divider or use the arrow keys. Statistics use the original 3424 × 1399 pixels, not the resized previews.';
  }
  split.oninput = () => byId('screen').style.setProperty('--cut', `${split.value}%`);
  select.onchange = render;
  byId('heat').onclick = () => { heat = true; render(); };
  byId('wipe').onclick = () => { heat = false; render(); };
  render();
})();
