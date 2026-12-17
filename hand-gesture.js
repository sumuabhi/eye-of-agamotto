
import {
    FilesetResolver,
    HandLandmarker
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";


// ============================================
// 1. ELEMENTS
// ============================================


// ============================================
// 1. ELEMENTS
// ============================================

const video = document.getElementById("handVideo");

const cameraToggle = document.getElementById("cameraToggle");
const resetButton = document.getElementById("gestureReset");

const placeholder = document.getElementById("cameraPlaceholder");
const cameraIndicator = document.getElementById("cameraIndicator");

// Connect directly to the main ritual interface.

const stageText = document.getElementById("instruction");
const statusText = document.getElementById("status");

// No separate progress dashboard.

const steps = [];



// ============================================
// 2. CONFIGURATION
// ============================================

const WASM_URL =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";

const MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

let handLandmarker = null;
let cameraStream = null;

let cameraActive = false;
let animationFrame = null;
let lastVideoTime = -1;

let currentStage = 0;
let stableFrames = 0;

let startingHandDistance = null;
let averagePalmWidth = 0;

let sequenceComplete = false;

const REQUIRED_FRAMES = 10;


// ============================================
// 3. STATUS DISPLAY
// ============================================


function updateStatus(title, message) {

    if (stageText) {
        stageText.textContent = title;
    }

    if (statusText) {
        statusText.textContent = message;
    }

}



function updateProgress(stage) {

    // The separate camera progress dashboard has been removed.
    // Ritual progress is communicated through the main page.

}



// ============================================
// 4. LOAD MEDIAPIPE
// ============================================


async function initializeHandTracking() {

    updateStatus(
        "LOADING MYSTIC ARTS...",
        "Connecting to the hand recognition system."
    );

    console.log("1. Loading MediaPipe WASM...");

    const vision = await FilesetResolver.forVisionTasks(
        WASM_URL
    );

    console.log("2. WASM loaded. Loading hand model...");

    updateStatus(
        "SUMMONING THE MYSTIC ARTS...",
        "Loading the hand recognition model."
    );

    handLandmarker = await HandLandmarker.createFromOptions(
        vision,
        {
            baseOptions: {
                modelAssetPath: MODEL_URL,
                delegate: "CPU"
            },

            runningMode: "VIDEO",
            numHands: 2,

            minHandDetectionConfidence: 0.65,
            minHandPresenceConfidence: 0.65,
            minTrackingConfidence: 0.65
        }
    );

    console.log("3. Hand recognition model initialized!");

    updateStatus(
        "MYSTIC ARTS READY",
        "Preparing your camera..."
    );
}



// ============================================
// 5. GEOMETRY HELPERS
// ============================================

function distance(a, b) {

    return Math.hypot(
        a.x - b.x,
        a.y - b.y
    );

}


function getPalmWidth(hand) {

    return distance(
        hand[5],
        hand[17]
    );

}


function isFingerExtended(hand, tip, pip) {

    return hand[tip].y < hand[pip].y;

}


function isThumbExtended(hand) {

    const palmWidth = getPalmWidth(hand);

    return distance(
        hand[4],
        hand[5]
    ) > palmWidth * 0.55;

}


function getFingerState(hand) {

    return {

        thumb: isThumbExtended(hand),

        index: isFingerExtended(hand, 8, 6),

        middle: isFingerExtended(hand, 12, 10),

        ring: isFingerExtended(hand, 16, 14),

        pinky: isFingerExtended(hand, 20, 18)

    };

}


// ============================================
// 6. STAGE 1: TWO OPEN PALMS
// ============================================

function isOpenPalm(hand) {

    const f = getFingerState(hand);

    return (
        f.index &&
        f.middle &&
        f.ring &&
        f.pinky &&
        f.thumb
    );

}


function detectStageOne(hands) {

    return (
        hands.length === 2 &&
        isOpenPalm(hands[0]) &&
        isOpenPalm(hands[1])
    );

}


// ============================================
// 7. STAGE 2: FIRST HAND FORMATION
// ============================================

function isFirstFormation(hand) {

    const f = getFingerState(hand);

    return (
        f.index &&
        f.middle &&
        f.thumb &&
        !f.ring &&
        !f.pinky
    );

}


function detectStageTwo(hands) {

    return (
        hands.length === 2 &&
        isFirstFormation(hands[0]) &&
        isFirstFormation(hands[1])
    );

}


// ============================================
// 8. STAGE 3: MYSTIC TRIANGLE
// ============================================

function isTriangleHand(hand) {

    const f = getFingerState(hand);

    return (
        f.index &&
        f.thumb &&
        !f.middle &&
        !f.ring &&
        !f.pinky
    );

}


function getHandCenter(hand) {

    return {
        x: hand[0].x,
        y: hand[0].y
    };

}


function detectTriangle(hands) {

    if (hands.length !== 2) return false;

    if (
        !isTriangleHand(hands[0]) ||
        !isTriangleHand(hands[1])
    ) {
        return false;
    }

    const first = hands[0];
    const second = hands[1];

    const palmWidth = (
        getPalmWidth(first) +
        getPalmWidth(second)
    ) / 2;

    const indexDistance = distance(
        first[8],
        second[8]
    );

    const thumbDistance = distance(
        first[4],
        second[4]
    );

    const fingertipsClose =
        indexDistance < palmWidth * 1.15 &&
        thumbDistance < palmWidth * 1.35;

    return fingertipsClose;

}


// ============================================
// 9. STAGE 4: HAND SEPARATION
// ============================================

function detectSeparation(hands) {

    if (hands.length !== 2) return false;

    if (
        !isTriangleHand(hands[0]) ||
        !isTriangleHand(hands[1])
    ) {
        return false;
    }

    const center1 = getHandCenter(hands[0]);
    const center2 = getHandCenter(hands[1]);

    const currentDistance = distance(
        center1,
        center2
    );

    const palmWidth = (
        getPalmWidth(hands[0]) +
        getPalmWidth(hands[1])
    ) / 2;

    if (startingHandDistance === null) {
        return false;
    }

    const separationThreshold =
        startingHandDistance + palmWidth * 0.75;

    return currentDistance > separationThreshold;

}


// ============================================
// 10. COMPLETE THE SEQUENCE
// ============================================

function revealTimeStone() {

    if (sequenceComplete) return;

    sequenceComplete = true;

    updateProgress(4);

    updateStatus(
        "THE TIME STONE IS REVEALED",
        "The Eye of Agamotto has awakened."
    );

    // Open the existing Three.js Eye.

    if (typeof window.setEyeState === "function") {

        window.setEyeState(true);

    } else if (typeof window.setEye3DOpen === "function") {

        window.setEye3DOpen(true);

    }

    cameraIndicator.textContent = "SEQUENCE COMPLETE";

    cameraIndicator.classList.add("camera-success");

}


// ============================================
// 11. STAGE TRANSITIONS
// ============================================

function advanceStage() {

    currentStage++;

    stableFrames = 0;

    updateProgress(currentStage);

    switch (currentStage) {

        case 1:

            updateStatus(
                "Stage 1 Complete",
                "Now perform the first Doctor Strange hand formation."
            );

            break;

        case 2:

            updateStatus(
                "Stage 2 Complete",
                "Bring your index fingertips and thumb tips together to form the mystic triangle."
            );

            break;

        case 3:

            updateStatus(
                "Mystic Triangle Detected",
                "Keep the same finger formation and slowly move both hands apart."
            );

            break;

        case 4:

            revealTimeStone();

            break;

    }

}


// ============================================
// 12. HAND TRACKING LOGIC
// ============================================

function processGestures(hands) {

    if (sequenceComplete) return;

    let validGesture = false;

    switch (currentStage) {

        case 0:

            validGesture = detectStageOne(hands);

            if (validGesture) {

                updateStatus(
                    "Both Palms Detected",
                    "Hold both open palms steady."
                );

            }

            break;


        case 1:

            validGesture = detectStageTwo(hands);

            if (validGesture) {

                updateStatus(
                    "First Formation Detected",
                    "Hold the formation steady."
                );

            }

            break;


        case 2:

            validGesture = detectTriangle(hands);

            if (validGesture) {

                const center1 = getHandCenter(hands[0]);
                const center2 = getHandCenter(hands[1]);

                startingHandDistance = distance(
                    center1,
                    center2
                );

                averagePalmWidth = (
                    getPalmWidth(hands[0]) +
                    getPalmWidth(hands[1])
                ) / 2;

                updateStatus(
                    "Triangle Formation Detected",
                    "Hold it steady before separating your hands."
                );

            }

            break;


        case 3:

            validGesture = detectSeparation(hands);

            if (validGesture) {

                updateStatus(
                    "Separation Detected",
                    "Keep moving your hands apart!"
                );

            }

            break;

    }


    if (validGesture) {

        stableFrames++;

        if (stableFrames >= REQUIRED_FRAMES) {

            advanceStage();

        }

    } else {

        stableFrames = 0;

        if (hands.length !== 2) {

            updateStatus(
                "Two Hands Required",
                "Keep both hands visible to the camera."
            );

        }

    }

}


// ============================================
// 13. CAMERA DETECTION LOOP
// ============================================

function detectLoop() {

    if (!cameraActive) return;

    if (
        video.readyState >= 2 &&
        video.currentTime !== lastVideoTime
    ) {

        lastVideoTime = video.currentTime;

        const results = handLandmarker.detectForVideo(
            video,
            performance.now()
        );

        processGestures(
            results.landmarks || []
        );

    }

    animationFrame = requestAnimationFrame(detectLoop);

}


// ============================================
// 14. START CAMERA
// ============================================

async function startCamera() {

    try {

        cameraToggle.disabled = true;

        cameraToggle.textContent = "INITIALIZING...";

        if (!handLandmarker) {

            await initializeHandTracking();

        }

        cameraStream = await navigator.mediaDevices.getUserMedia({

            audio: false,

            video: {
                facingMode: "user",
                width: { ideal: 640 },
                height: { ideal: 480 }
            }

        });

        video.srcObject = cameraStream;

        await video.play();

        cameraActive = true;

        placeholder.style.display = "none";

        cameraIndicator.textContent = "CAMERA ACTIVE";

        cameraToggle.textContent = "DISABLE CAMERA";

        cameraToggle.disabled = false;

     updateStatus(
    "AWAITING THE FIRST GESTURE",
    "Show both open palms to begin the sacred ritual."
);
        animationFrame = requestAnimationFrame(detectLoop);

    } catch (error) {

        console.error("Camera error:", error);

        updateStatus(
            "Camera Unavailable",
            "Allow camera access and check that no other application is using it."
        );

        cameraToggle.textContent = "TRY AGAIN";

        cameraToggle.disabled = false;

    }

}


// ============================================
// 15. STOP CAMERA
// ============================================

function stopCamera() {

    cameraActive = false;

    if (animationFrame) {

        cancelAnimationFrame(animationFrame);

        animationFrame = null;

    }

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => {
            track.stop();
        });

        cameraStream = null;

    }

    video.srcObject = null;

    placeholder.style.display = "flex";

    cameraIndicator.textContent = "CAMERA OFF";

    cameraIndicator.classList.remove("camera-success");

    cameraToggle.textContent = "ENABLE CAMERA";

    cameraToggle.disabled = false;

    updateStatus(
        "Camera Disabled",
        "Enable the camera whenever you are ready."
    );

}


// ============================================
// 16. RESET SEQUENCE
// ============================================

function resetSequence() {

    currentStage = 0;

    stableFrames = 0;

    startingHandDistance = null;

    sequenceComplete = false;

    updateProgress(0);

    cameraIndicator.classList.remove("camera-success");

    if (typeof window.setEyeState === "function") {

        window.setEyeState(false);

    } else if (typeof window.setEye3DOpen === "function") {

        window.setEye3DOpen(false);

    }

    updateStatus(
        "Sequence Reset",
        "Begin again with both open palms."
    );

}


// ============================================
// 17. BUTTON EVENTS
// ============================================

cameraToggle.addEventListener("click", () => {

    if (cameraActive) {

        stopCamera();

    } else {

        startCamera();

    }

});


resetButton.addEventListener("click", resetSequence);


// ============================================
// 18. CLEANUP
// ============================================

window.addEventListener("beforeunload", () => {

    stopCamera();

    if (handLandmarker) {

        handLandmarker.close();

    }

});


// INITIAL STATE

updateProgress(0);

console.log("MYSTIC GESTURE SYSTEM READY");
