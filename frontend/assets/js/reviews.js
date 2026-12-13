<script>
  const track = document.getElementById("reviewsTrack");
  const delay = 3500;            // time between slides in ms
  let timer = null;

  function slideNext() {
    const card = track.querySelector(".rcard");
    const step = card.offsetWidth + parseFloat(getComputedStyle(track).gap);
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;

    if (atEnd) {
      track.scrollTo({ left: 0, behavior: "smooth" });   // back to the start
    } else {
      track.scrollBy({ left: step, behavior: "smooth" });
    }
  }

  function start() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stop();
    timer = setInterval(slideNext, delay);
  }

  function stop() {
    clearInterval(timer);
  }

  // pause when the visitor hovers or touches, resume after
  track.addEventListener("mouseenter", stop);
  track.addEventListener("mouseleave", start);
  track.addEventListener("touchstart", stop, { passive: true });
  track.addEventListener("touchend", () => setTimeout(start, 4000), { passive: true });

  start();
</script>