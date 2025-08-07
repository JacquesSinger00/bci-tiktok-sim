console.log("✅ main.js is running");

const videoPlayer = document.getElementById("videoPlayer");

const videos = Array.from({ length: 46 }, (_, i) =>
  `https://bci-js-logs.s3.amazonaws.com/videos/video${i + 1}.MP4`
);

let currentIndex = 0;
let videoStartTime = Date.now();

function sendData(participant, videoIndex, timeSpent) {
  fetch("save_video_data.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      participant: participant,
      videoIndex: videoIndex,
      timeSpent: timeSpent
    })
  }).catch((err) => console.error("❌ Failed to send data:", err));
}

function preloadNextVideo(index) {
  if (index < 0 || index >= videos.length) return;

  const video = document.createElement("video");
  video.preload = "auto";
  video.src = videos[index];
  video.load(); // Start preloading
}

function loadVideo(index) {
  if (index < 0 || index >= videos.length) return;

  if (currentIndex !== index) {
    const timeSpent = (Date.now() - videoStartTime) / 1000;
    console.log(`Watched video ${currentIndex + 1} for ${timeSpent.toFixed(2)}s`);
    sendData("JAC001", currentIndex + 1, timeSpent.toFixed(2));
    videoStartTime = Date.now();
  }

  currentIndex = index;
  const url = videos[currentIndex];
  console.log("Loading video:", url);

  videoPlayer.preload = "auto";
  videoPlayer.src = url;

  videoPlayer.onerror = () => {
    console.error("❌ Failed to load video:", videoPlayer.src);
  };

  videoPlayer.onloadeddata = () => {
    console.log("✅ Video loaded:", videoPlayer.src);
    if (document.body.contains(videoPlayer)) {
      videoPlayer
        .play()
        .then(() => console.log("▶️ Playback started"))
        .catch((e) => console.warn("🔁 Autoplay failed:", e));
    }
  };

  preloadNextVideo(index + 1); // ✅ Preload the next 4 videos
  preloadNextVideo(index + 2);
  preloadNextVideo(index + 3);
  preloadNextVideo(index + 4);
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    loadVideo(currentIndex + 1);
  } else if (e.key === "ArrowLeft") {
    loadVideo(currentIndex - 1);
  }
});

window.onload = () => {
  loadVideo(currentIndex);
  setTimeout(() => {
    videoPlayer.pause();
    videoPlayer.src = "";
    alert("Time is up! You will now be redirected.");
    window.location.href = "https://usc.qualtrics.com/jfe/form/SV_aV4LsQTRfrCNeXY"; // Update as needed
  }, 30* 15 * 1000);
};