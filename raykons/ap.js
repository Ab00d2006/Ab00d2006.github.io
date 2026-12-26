window.addEventListener("load", function () {
  const loaderWrapper = document.getElementById("loader-wrapper");

  setTimeout(function () {
    if (loaderWrapper) {
      loaderWrapper.style.display = "none";
    }
  }, 1000);
});

document.addEventListener("DOMContentLoaded", function () {
  setupHeroVideoSlider();
});

function setupHeroVideoSlider() {
  const video = document.getElementById("heroVideo");
  if (!video) return;

  const heroMainTitle = document.querySelector(".hero-info h1");
  const gamingText = document.querySelector(".gaming-text");

  const movieList = [
    "Videos/hero-1.mp4",
    "Videos/hero-2.mp4",
    "Videos/hero-3.mp4",
    "Videos/hero-4.mp4"
  ];

  const titles = [
    "ENTER THE NEXT LEVEL OF GAMING",
    "THE FUTURE OF GAMING",
    "EPIC BATTLES AWAIT",
    "LEVEL UP YOUR WORLD"
  ];

  const logoTexts = [
    "RAYKONS",
    "RAYKONS",
    "RAYKONS",
    "RAYKONS"
  ];

  let currentIndex = 0;
  let isSwitching = false;

  function updateTexts(index) {
    if (heroMainTitle) {
      heroMainTitle.textContent = titles[index];
    }

    if (gamingText) {
      gamingText.textContent = logoTexts[index];
    }
  }

  function playCurrentVideo() {
    video.src = movieList[currentIndex];
    video.load();

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch((error) => {
        console.warn("Video autoplay failed:", error);
      });
    }

    updateTexts(currentIndex);
  }

  function goToNextVideo() {
    if (isSwitching) return;
    isSwitching = true;

    currentIndex = (currentIndex + 1) % movieList.length;
    playCurrentVideo();

    setTimeout(() => {
      isSwitching = false;
    }, 300);
  }

  updateTexts(currentIndex);

  video.addEventListener("ended", function () {
    goToNextVideo();
  });

  video.addEventListener("error", function () {
    console.warn("Current hero video failed to load. Moving to next one.");
    goToNextVideo();
  });

  video.addEventListener("loadeddata", function () {
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {});
    }
  });
}