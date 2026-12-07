(() => {
  const section = document.getElementById('videos');
  const status = document.getElementById('workshopStatus');
  let activeClip;
  let pendingClip;

  function stopVideo() {
    if (!activeClip) return;
    activeClip.querySelector('iframe').remove();
    activeClip.querySelector('button').hidden = false;
    activeClip = undefined;
  }

  function play(clip) {
    stopVideo();
    const frame = document.createElement('iframe');
    frame.src = 'https://www.tiktok.com/player/v1/' + clip.dataset.clip + '?autoplay=1';
    frame.title = clip.querySelector('h3').textContent + ' · TikTok';
    frame.allow = 'autoplay; fullscreen';
    frame.allowFullscreen = true;
    const button = clip.querySelector('button');
    button.hidden = true;
    button.after(frame);
    frame.focus();
    activeClip = clip;
    status.textContent = '';
  }

  section.addEventListener('click', event => {
    const button = event.target.closest('.workshop-play');
    if (!button) return;
    const clip = button.closest('.workshop-clip');
    if (window.WH_consent.has('media')) {
      play(clip);
      return;
    }
    pendingClip = clip;
    window.WH_consent.open();
  });

  window.addEventListener('wh-consent', event => {
    if (!event.detail?.media) {
      stopVideo();
      if (pendingClip) {
        pendingClip.querySelector('button').focus();
        status.textContent = 'Puedes abrir el clip directamente con «Ver en TikTok».';
      }
    } else if (pendingClip) {
      play(pendingClip);
    }
    pendingClip = undefined;
  });
})();
