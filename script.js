// const video = document.getElementById('video');
// const startBtn = document.getElementById('startStrip');
// const finalCanvas = document.getElementById('finalStrip');
// const downloadLink = document.getElementById('downloadLink');
// const layoutSelect = document.getElementById('layout');
// const filterSelect = document.getElementById('filter');
// const frameStyleSelect = document.getElementById('frameStyle');
// const countdownOverlay = document.getElementById('countdownOverlay');
// const flash = document.getElementById('flashEffect');
// const frameContainer = document.querySelector('.strip-frame');

// // Start webcam
// navigator.mediaDevices.getUserMedia({ video: true })
//   .then(stream => video.srcObject = stream)
//   .catch(err => alert("Can't access camera: " + err));

// // Update filter live on video
// filterSelect.addEventListener('change', () => {
//   video.style.filter = filterSelect.value;
// });

// // Update frame preview on UI
// frameStyleSelect.addEventListener('change', () => {
//   const selected = frameStyleSelect.value;
//   frameContainer.className = `strip-frame ${selected}`;
// });

// // Countdown before each photo
// function showCountdown(seconds) {
//   return new Promise(resolve => {
//     countdownOverlay.style.display = 'block';
//     countdownOverlay.textContent = seconds;
//     const interval = setInterval(() => {
//       seconds--;
//       if (seconds > 0) {
//         countdownOverlay.textContent = seconds;
//       } else {
//         clearInterval(interval);
//         countdownOverlay.style.display = 'none';
//         resolve();
//       }
//     }, 1000);
//   });
// }

// // Flash effect
// function flashEffect() {
//   flash.style.opacity = 1;
//   setTimeout(() => {
//     flash.style.opacity = 0;
//   }, 100);
// }

// // Take strip and generate final image
// startBtn.addEventListener('click', async () => {
//   const numPhotos = parseInt(layoutSelect.value);
//   const width = video.videoWidth;
//   const height = video.videoHeight;
//   const spacing = 10;
//   const selectedFrame = frameStyleSelect.value;

//   finalCanvas.width = width;
//   finalCanvas.height = numPhotos * height + (numPhotos - 1) * spacing;
//   const ctx = finalCanvas.getContext('2d');

//   for (let i = 0; i < numPhotos; i++) {
//     await showCountdown(3);
//     flashEffect();
//     ctx.filter = filterSelect.value;
//     ctx.drawImage(video, 0, i * (height + spacing), width, height);
//   }

//   // Draw frame (CSS style)
//   if (selectedFrame === 'pink-dash') {
//     ctx.lineWidth = 20;
//     ctx.strokeStyle = '#ff69b4';
//     ctx.strokeRect(0, 0, finalCanvas.width, finalCanvas.height);
//   } else if (selectedFrame === 'plain') {
//     ctx.lineWidth = 15;
//     ctx.strokeStyle = '#ccc';
//     ctx.strokeRect(0, 0, finalCanvas.width, finalCanvas.height);
//   }

//   // Generate downloadable image
//   const dataURL = finalCanvas.toDataURL('image/png');
//   downloadLink.href = dataURL;
// });



//NEW TRY


const video = document.getElementById('video');
const startBtn = document.getElementById('startStrip');
const finalCanvas = document.getElementById('finalStrip');
const downloadLink = document.getElementById('downloadLink');
const layoutSelect = document.getElementById('layout');
const filterSelect = document.getElementById('filter');
const frameStyleSelect = document.getElementById('frameStyle');
const countdownOverlay = document.getElementById('countdownOverlay');
const flash = document.getElementById('flashEffect');
const frameContainer = document.querySelector('.strip-frame');

let stream = null;
let isCapturing = false;

// Start webcam safely
async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: "user"
      },
      audio: false
    });

    video.srcObject = stream;

    await new Promise((resolve) => {
      video.onloadedmetadata = () => {
        video.play();
        resolve();
      };
    });

    video.style.filter = filterSelect.value;
    console.log("Camera started");
  } catch (err) {
    alert("Can't access camera: " + err.message);
  }
}

startCamera();

// Update filter live on video
filterSelect.addEventListener('change', () => {
  video.style.filter = filterSelect.value;
});

// Update frame preview on UI
frameStyleSelect.addEventListener('change', () => {
  const selected = frameStyleSelect.value;
  frameContainer.className = `strip-frame ${selected}`;
});

// Countdown before each photo
function showCountdown(seconds) {
  return new Promise(resolve => {
    countdownOverlay.style.display = 'block';
    countdownOverlay.textContent = seconds;

    const interval = setInterval(() => {
      seconds--;
      if (seconds > 0) {
        countdownOverlay.textContent = seconds;
      } else {
        clearInterval(interval);
        countdownOverlay.textContent = "📸";
        setTimeout(() => {
          countdownOverlay.style.display = 'none';
          resolve();
        }, 300);
      }
    }, 1000);
  });
}

// Flash effect
function flashEffect() {
  flash.style.opacity = 1;
  setTimeout(() => {
    flash.style.opacity = 0;
  }, 180);
}

// Helper sleep
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Capture one frame with filter
function capturePhoto() {
  const tempCanvas = document.createElement('canvas');
  const tempCtx = tempCanvas.getContext('2d');

  const width = video.videoWidth;
  const height = video.videoHeight;

  tempCanvas.width = width;
  tempCanvas.height = height;

  tempCtx.filter = filterSelect.value;

  // mirror image so it feels natural like selfie preview
  tempCtx.translate(width, 0);
  tempCtx.scale(-1, 1);
  tempCtx.drawImage(video, 0, 0, width, height);

  return tempCanvas;
}

// Take strip and generate final image
startBtn.addEventListener('click', async () => {
  if (isCapturing) return;

  if (!video.videoWidth || !video.videoHeight) {
    alert("Camera is not ready yet. Please wait a second and try again.");
    return;
  }

  isCapturing = true;
  startBtn.disabled = true;
  startBtn.textContent = "Capturing...";

  const numPhotos = parseInt(layoutSelect.value);
  const selectedFrame = frameStyleSelect.value;

  const stripWidth = 420;
  const photoWidth = 340;
  const photoHeight = 255;
  const padding = 20;
  const gap = 18;
  const topLabelSpace = 60;
  const bottomLabelSpace = 55;

  const stripHeight =
    topLabelSpace +
    bottomLabelSpace +
    (numPhotos * photoHeight) +
    ((numPhotos - 1) * gap) +
    (padding * 2);

  finalCanvas.width = stripWidth;
  finalCanvas.height = stripHeight;

  const ctx = finalCanvas.getContext('2d');

  // background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, stripWidth, stripHeight);

  // title
  ctx.fillStyle = "#ff4fa3";
  ctx.font = "bold 24px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Cute Photobooth 🎀", stripWidth / 2, 35);

  let y = topLabelSpace + padding;

  for (let i = 0; i < numPhotos; i++) {
    await showCountdown(3);
    flashEffect();

    const shot = capturePhoto();

    const x = (stripWidth - photoWidth) / 2;

    // photo card background
    ctx.fillStyle = "#fff7fb";
    ctx.fillRect(x - 4, y - 4, photoWidth + 8, photoHeight + 8);

    // draw cropped nicely
    const sx = 0;
    const sy = 0;
    const sw = shot.width;
    const sh = shot.height;

    ctx.drawImage(shot, sx, sy, sw, sh, x, y, photoWidth, photoHeight);

    // optional inner border
    ctx.strokeStyle = "#ffd1e8";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, photoWidth, photoHeight);

    y += photoHeight + gap;
    await sleep(300);
  }

  // bottom text
  ctx.fillStyle = "#ff69b4";
  ctx.font = "18px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Made by Urvi Budhiraja", stripWidth / 2, stripHeight - 25);

  // outer frame drawn ON canvas
  if (selectedFrame === 'pink-dash') {
    ctx.strokeStyle = "#ff69b4";
    ctx.lineWidth = 12;
    ctx.setLineDash([16, 10]);
    ctx.strokeRect(10, 10, stripWidth - 20, stripHeight - 20);
    ctx.setLineDash([]);
  } else if (selectedFrame === 'plain') {
    ctx.strokeStyle = "#d9d9d9";
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, stripWidth - 20, stripHeight - 20);
  }

  // Generate downloadable image
  const dataURL = finalCanvas.toDataURL('image/png');
  downloadLink.href = dataURL;

  startBtn.disabled = false;
  startBtn.textContent = "📸 Start Strip";
  isCapturing = false;
});