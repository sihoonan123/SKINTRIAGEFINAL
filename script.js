// 본인의 티쳐블 머신 주소로 바꾸세요 (마지막에 / 필수)
const URL = "https://teachablemachine.withgoogle.com/models/2jezwYDj2/"; 

let model, webcam, maxPredictions;

async function init() {
    // 버튼 숨기고 카메라 영역 보여주기
    document.getElementById("start-btn").style.display = "none";
    document.getElementById("wrapper").style.display = "block";

    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    webcam = new tmImage.Webcam(400, 400, true); 
    await webcam.setup();
    await webcam.play();
    document.getElementById("webcam-container").appendChild(webcam.canvas);
    window.requestAnimationFrame(loop);
}

async function loop() {
    webcam.update();
    window.requestAnimationFrame(loop);
}

// 각도 프로토콜 로직
window.addEventListener('deviceorientation', (event) => {
    let roll = event.gamma;  // 좌우 기울기
    let pitch = event.beta;  // 앞뒤 기울기 (보통 45~90도로 찍으므로 보정 필요)

    const dot = document.getElementById("sensor-dot");
    const msg = document.getElementById("message");

    // 점 위치 업데이트
    dot.style.left = (50 + roll) + "%";
    dot.style.top = (50 + (pitch - 60)) + "%"; // 60도 각도를 중심으로 잡았을 때

    // ±5도 이내일 때만 분석 실행
    if (Math.abs(roll) < 5 && Math.abs(pitch - 60) < 5) {
        msg.innerText = "각도 완벽! 분석 중...";
        msg.style.color = "green";
        predict();
    } else {
        msg.innerText = "수평계의 빨간 점을 녹색 원 안으로 맞추세요.";
        msg.style.color = "red";
    }
});

async function predict() {
    const prediction = await model.predict(webcam.canvas);
    let label = "";
    for (let i = 0; i < maxPredictions; i++) {
        label += prediction[i].className + ": " + (prediction[i].probability * 100).toFixed(1) + "%<br>";
    }
    document.getElementById("label-container").innerHTML = label;
}