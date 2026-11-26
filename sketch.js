let bgImage; // 儲存背景圖片 bg/3.png
let bgOffsetX = 0; // 記錄背景水平捲動偏移量（負值代表背景往左移動）
let characterSprite; // 儲存角色一的精靈圖
let walkSprite; // 儲存角色一的走路精靈圖
let magicSprite; // 儲存角色一的施法精靈圖
let magicEffectSprite; // 儲存角色一的魔法特效精靈圖
let char2StopSprite; // 儲存角色二的待機精靈圖 (2/stop/stop.png)
let char2ActionSprite; // 儲存角色二的互動精靈圖 (2/action/action.png)
let characterX; // 儲存角色一目前的水平中心位置
let isWalking = false; // 記錄角色是否已切換為走路動畫
let facingDirection = 1; // 記錄角色朝向（1 為右，-1 為左）
let isCasting = false; // 記錄角色是否正在播放施法動畫
let magicStartFrame = 0; // 記錄施法動畫開始時的畫面計數
let magicDirection = 1; // 記錄施法時鎖定的方向
let spaceIsDown = false; // 記錄空白鍵是否已按住以避免重複觸發
let activeEffects = []; // 儲存目前畫面上飛行中的魔法特效

// 數學測驗與特效狀態變數
let wasChar1Near = false; // 記錄前一幀角色一是否接近角色二
let quizData = null; // 儲存目前題目與四個選項資料
let optionButtons = []; // 儲存四個選項按鈕的座標範圍供點擊偵測
let quizFeedback = ""; // 顯示答對或答錯提示文字
let effectType = null; // 特效類型："fireworks" 或 "lightning"
let effectEndFrame = 0; // 特效結束的畫面計數（持續 3 秒 = 180 影格）
let fireworkParticles = []; // 儲存煙火粒子陣列

const frameCountInSprite = 10; // 設定角色一待機精靈圖包含的影格數
const frameWidth = 139.5; // 設定每個影格的寬度（1395 除以 10）
const frameHeight = 196; // 設定每個影格的高度
const walkFrameCount = 9; // 設定走路精靈圖包含的影格數
const walkFrameWidth = 1246 / walkFrameCount; // 計算走路動畫每格的寬度
const walkFrameHeight = 198; // 設定走路動畫每格的高度
const magicFrameCount = 4; // 設定施法精靈圖包含的影格數
const magicFrameWidth = 1039 / magicFrameCount; // 計算施法動畫每格的寬度
const magicFrameHeight = 146; // 設定施法動畫每格的高度
const effectFrameCount = 5; // 設定魔法特效精靈圖包含的影格數
const effectFrameWidth = 740 / effectFrameCount; // 計算魔法特效每格的寬度
const effectFrameHeight = 19; // 設定魔法特效每格的高度

// 角色二精靈圖參數設定
const char2StopFrameCount = 8; // 2/stop/stop.png 包含 8 張圖片
const char2StopFrameWidth = 699 / char2StopFrameCount; // 全寬 699 除以 8
const char2StopFrameHeight = 190; // 高度 190
const char2ActionFrameCount = 14; // 2/action/action.png 包含 14 張圖片
const char2ActionFrameWidth = 1871 / char2ActionFrameCount; // 全寬 1871 除以 14
const char2ActionFrameHeight = 177; // 高度 177

const framesPerStep = 8; // 設定動畫每隔幾個畫面更新一格

function preload() { // 在畫布建立前載入圖片資源
  bgImage = loadImage("bg/3.png"); // 載入背景圖片 bg/3.png
  characterSprite = loadImage("1/stop/stop.png"); // 載入角色一的十格精靈圖
  walkSprite = loadImage("1/walk/walk.png"); // 載入角色一的九格走路精靈圖
  magicSprite = loadImage("1/magic/magic.png"); // 載入角色一的四格施法精靈圖
  magicEffectSprite = loadImage("1/magic_effect/magic_effect.png"); // 載入五格魔法特效精靈圖
  char2StopSprite = loadImage("2/stop/stop.png"); // 載入角色二的八格待機精靈圖
  char2ActionSprite = loadImage("2/action/action.png"); // 載入角色二的十四格動作精靈圖
} // 結束圖片載入函式

function setup() { // 初始化畫布與繪圖模式
  createCanvas(windowWidth, windowHeight); // 建立符合視窗尺寸的畫布
  imageMode(CENTER); // 讓座標代表影格的中心點
  characterX = (width * 2) / 3; // 將角色一初始位置設在畫布寬度的三分之二處
  frameRate(60); // 將動畫更新速率設定為每秒六十格
  generateMathQuestion(); // 預先產生第一題數學加法題目
} // 結束初始化函式

// 產生隨機數學加法選擇題與四個不重複選項
function generateMathQuestion() {
  const num1 = floor(random(10, 50));
  const num2 = floor(random(10, 50));
  const answer = num1 + num2;
  const optionsSet = new Set([answer]);

  while (optionsSet.size < 4) {
    const offset = floor(random(-12, 13));
    const wrongAns = answer + offset;
    if (wrongAns > 0 && wrongAns !== answer) {
      optionsSet.add(wrongAns);
    }
  }

  const options = shuffle(Array.from(optionsSet));
  quizData = {
    question: `${num1} + ${num2} = ?`,
    answer: answer,
    options: options
  };
  quizFeedback = "";
}

// 觸發煙火粒子爆破
function spawnFireworkBurst(x, y) {
  const colors = [
    [255, 82, 82],
    [255, 215, 64],
    [105, 240, 174],
    [64, 196, 255],
    [224, 64, 251],
    [255, 255, 255]
  ];
  const baseColor = random(colors);
  for (let i = 0; i < 45; i++) {
    const angle = random(TWO_PI);
    const speed = random(2, 8);
    fireworkParticles.push({
      x: x,
      y: y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      alpha: 255,
      color: baseColor,
      size: random(4, 8)
    });
  }
}

function draw() { // 每個畫面更新一次背景與角色
  background("#87CEEB"); // 預設底色避免圖片載入前空白

  // 計算單張背景圖片依畫布高度等比例縮放後的寬度
  const bgAspect = bgImage && bgImage.height > 0 ? bgImage.width / bgImage.height : 1;
  const singleBgWidth = max(width, height * bgAspect);
  const singleBgHeight = height;

  // 計算三張背景串接後的可捲動範圍
  const minBgOffset = width - singleBgWidth * 2;
  const maxBgOffset = singleBgWidth;
  const anchorX = (width * 2) / 3; // 角色在捲動模式下的基準水平位置

  const movingRight = keyIsDown(RIGHT_ARROW); // 檢查右方向鍵目前是否按住
  const movingLeft = keyIsDown(LEFT_ARROW); // 檢查左方向鍵目前是否按住
  isWalking = movingRight || movingLeft; // 沒有按住左右鍵時切回站立動畫
  const movementStep = constrain(width * 0.004, 2, 8); // 依畫布寬度計算適合不同裝置的移動速度

  // 維持角色高度為畫布高度的 1/3，寬度依原圖寬高比等比例縮放
  const characterScale = (height / 3) / frameHeight;
  const characterWidth = frameWidth * characterScale; // 計算角色一基本顯示寬度
  const characterHeight = height / 3;

  if (movingRight) { // 按住右方向鍵
    isWalking = true;
    facingDirection = 1;
    if (characterX < anchorX) {
      characterX = min(anchorX, characterX + movementStep);
    } else if (bgOffsetX > minBgOffset) {
      bgOffsetX = max(minBgOffset, bgOffsetX - movementStep);
    } else {
      characterX += movementStep;
    }
  } else if (movingLeft) { // 按住左方向鍵
    isWalking = true;
    facingDirection = -1;
    if (characterX > anchorX) {
      characterX = max(anchorX, characterX - movementStep);
    } else if (bgOffsetX < maxBgOffset) {
      bgOffsetX = min(maxBgOffset, bgOffsetX + movementStep);
    } else {
      characterX -= movementStep;
    }
  }

  // 限制角色一中心避免超出畫布左右邊界
  characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2);

  // 繪製三張左右串接的背景圖片（左 i=-1、中 i=0、右 i=1）
  if (bgImage) {
    push();
    imageMode(CORNER);
    for (let i = -1; i <= 1; i++) {
      const drawX = bgOffsetX + i * singleBgWidth;
      image(bgImage, drawX, 0, singleBgWidth, singleBgHeight);
    }
    pop();
  }

  // === 繪製角色二（位於最左邊背景圖 i=-1 的中間） ===
  const char2X = bgOffsetX - singleBgWidth + singleBgWidth / 2;
  const interactDistance = characterWidth * 1.5;
  const isChar1Near = abs(characterX - char2X) < interactDistance;

  // 剛接近角色二時產生新題目
  if (isChar1Near && !wasChar1Near) {
    generateMathQuestion();
  }
  wasChar1Near = isChar1Near;

  // 根據是否接近選擇角色二的精靈圖與尺寸參數
  const char2ActiveSprite = isChar1Near ? char2ActionSprite : char2StopSprite;
  const char2ActiveFrameCount = isChar1Near ? char2ActionFrameCount : char2StopFrameCount;
  const char2ActiveFrameWidth = isChar1Near ? char2ActionFrameWidth : char2StopFrameWidth;
  const char2ActiveFrameHeight = isChar1Near ? char2ActionFrameHeight : char2StopFrameHeight;

  const char2FrameIndex = floor(frameCount / framesPerStep) % char2ActiveFrameCount;
  const char2SourceX = char2FrameIndex * char2ActiveFrameWidth;
  const char2Width = char2ActiveFrameWidth * characterScale;
  const char2Height = char2ActiveFrameHeight * characterScale;
  const char2Y = height - char2Height / 2;

  // 當角色一在角色二左邊時，角色二轉向（-1 朝左，1 朝右）
  const char2Direction = characterX < char2X ? -1 : 1;

  if (char2ActiveSprite) {
    push();
    translate(char2X, char2Y);
    scale(char2Direction, 1);
    image(
      char2ActiveSprite,
      0,
      0,
      char2Width,
      char2Height,
      char2SourceX,
      0,
      char2ActiveFrameWidth,
      char2ActiveFrameHeight
    );
    pop();
  }

  // === 繪製角色一與施法狀態 ===
  if (isCasting && frameCount - magicStartFrame >= magicFrameCount * framesPerStep) {
    isCasting = false;
    activeEffects.push({
      x: characterX + magicDirection * characterWidth / 2,
      y: height - characterHeight * 0.58,
      direction: magicDirection
    });
  }

  const activeSprite = isCasting ? magicSprite : isWalking ? walkSprite : characterSprite;
  const activeFrameCount = isCasting ? magicFrameCount : isWalking ? walkFrameCount : frameCountInSprite;
  const activeFrameWidth = isCasting ? magicFrameWidth : isWalking ? walkFrameWidth : frameWidth;
  const activeFrameHeight = isCasting ? magicFrameHeight : isWalking ? walkFrameHeight : frameHeight;
  const elapsedMagicFrames = frameCount - magicStartFrame;
  const frameIndex = isCasting
    ? floor(elapsedMagicFrames / framesPerStep)
    : floor(frameCount / framesPerStep) % activeFrameCount;
  const sourceX = frameIndex * activeFrameWidth;
  const activeWidth = activeFrameWidth * characterScale;
  const activeHeight = activeFrameHeight * characterScale;
  const characterY = height - activeHeight / 2;

  push();
  translate(characterX, characterY);
  scale(isCasting ? magicDirection : facingDirection, 1);
  image(activeSprite, 0, 0, activeWidth, activeHeight, sourceX, 0, activeFrameWidth, activeFrameHeight);
  pop();

  // === 繪製飛行中的魔法特效 ===
  const effectScale = characterScale;
  const effectWidth = effectFrameWidth * effectScale;
  const effectHeight = effectFrameHeight * effectScale;
  const effectSpeed = max(6, width * 0.008);
  for (let effectIndex = activeEffects.length - 1; effectIndex >= 0; effectIndex--) {
    const effect = activeEffects[effectIndex];
    effect.x += effect.direction * effectSpeed;
    if (effect.x > width || effect.x < 0) {
      activeEffects.splice(effectIndex, 1);
      continue;
    }
    const effectFrameIndex = floor(frameCount / framesPerStep) % effectFrameCount;
    push();
    translate(effect.x, effect.y);
    scale(effect.direction, 1);
    image(
      magicEffectSprite,
      0,
      0,
      effectWidth,
      effectHeight,
      effectFrameIndex * effectFrameWidth,
      0,
      effectFrameWidth,
      effectFrameHeight
    );
    pop();
  }

  // === 繪製三秒煙火或閃電特效 ===
  if (effectType && frameCount < effectEndFrame) {
    if (effectType === "fireworks") {
      // 每隔 25 幀在畫面上半部隨機綻放煙火
      if ((effectEndFrame - frameCount) % 25 === 0) {
        spawnFireworkBurst(random(width * 0.15, width * 0.85), random(height * 0.12, height * 0.45));
      }
      drawFireworks();
    } else if (effectType === "lightning") {
      drawLightning();
    }
  } else if (effectType && frameCount >= effectEndFrame) {
    // 特效結束後重置狀態；若剛答對則自動換下一題
    const finishedType = effectType;
    effectType = null;
    fireworkParticles = [];
    if (finishedType === "fireworks" && isChar1Near) {
      generateMathQuestion();
    } else {
      quizFeedback = "";
    }
  }

  // === 當角色1接近角色2時，顯示上方黃色透明數學選擇題方框 ===
  optionButtons = [];
  if (isChar1Near && quizData) {
    drawQuizBox();
  }
} // 結束繪圖函式

// 繪製數學加法選擇題介面（高=畫布1/2，寬=畫布1/3，靠上置中，透明度90黃色方框）
function drawQuizBox() {
  const boxW = width / 3;
  const boxH = height / 2;
  const boxX = (width - boxW) / 2; // 水平置中對準畫布中間
  const boxY = 12; // 靠近畫布上方

  push();
  // 透明度為 90 的黃色方框
  fill(255, 235, 59, 90);
  stroke(255, 193, 7, 200);
  strokeWeight(3);
  rect(boxX, boxY, boxW, boxH, 16);

  // 題目標題與算式
  fill(20);
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  const titleSize = constrain(boxW * 0.06, 16, 26);
  textSize(titleSize);
  text("數學加法挑戰", boxX + boxW / 2, boxY + boxH * 0.13);

  const qSize = constrain(boxW * 0.1, 22, 42);
  textSize(qSize);
  text(quizData.question, boxX + boxW / 2, boxY + boxH * 0.28);

  // 四個選項按鈕（2x2 網格排列）
  const cols = 2;
  const rows = 2;
  const padX = boxW * 0.08;
  const gapX = boxW * 0.06;
  const gapY = boxH * 0.05;
  const gridTop = boxY + boxH * 0.42;
  const gridHeight = boxH * 0.42;
  const btnW = (boxW - padX * 2 - gapX) / cols;
  const btnH = (gridHeight - gapY) / rows;

  for (let i = 0; i < 4; i++) {
    const col = i % cols;
    const row = floor(i / cols);
    const btnX = boxX + padX + col * (btnW + gapX);
    const btnY = gridTop + row * (btnH + gapY);
    const val = quizData.options[i];

    // 儲存按鈕區域供 mousePressed() 判斷
    optionButtons.push({ x: btnX, y: btnY, w: btnW, h: btnH, value: val });

    // 滑鼠懸停效果
    const isHover = mouseX >= btnX && mouseX <= btnX + btnW && mouseY >= btnY && mouseY <= btnY + btnH;
    fill(isHover ? color(255, 255, 255, 235) : color(255, 255, 255, 185));
    stroke(60);
    strokeWeight(2);
    rect(btnX, btnY, btnW, btnH, 10);

    fill(20);
    noStroke();
    textSize(constrain(btnH * 0.45, 18, 32));
    text(val, btnX + btnW / 2, btnY + btnH / 2);
  }

  // 顯示作答回饋文字
  if (quizFeedback) {
    textSize(constrain(boxW * 0.055, 15, 24));
    fill(quizFeedback.includes("答對") ? color(0, 128, 0) : color(200, 0, 0));
    text(quizFeedback, boxX + boxW / 2, boxY + boxH * 0.91);
  }
  pop();
}

// 更新並繪製煙火粒子
function drawFireworks() {
  push();
  noStroke();
  for (let i = fireworkParticles.length - 1; i >= 0; i--) {
    const p = fireworkParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12; // 重力效果
    p.alpha -= 4;
    if (p.alpha <= 0) {
      fireworkParticles.splice(i, 1);
      continue;
    }
    fill(p.color[0], p.color[1], p.color[2], p.alpha);
    circle(p.x, p.y, p.size);
  }
  pop();
}

// 繪製三秒閃電特效
function drawLightning() {
  push();
  // 隨機產生全畫面短暫閃光
  if (random() < 0.35) {
    fill(255, 255, 230, random(40, 120));
    noStroke();
    rect(0, 0, width, height);
  }

  // 每隔幾幀重繪鋸齒狀閃電光束
  if (frameCount % 4 < 3) {
    const boltCount = 2;
    for (let b = 0; b < boltCount; b++) {
      let lx = random(width * 0.1, width * 0.9);
      let ly = 0;
      const targetY = height * random(0.65, 0.95);

      // 外層藍色電弧光暈
      stroke(150, 210, 255, 160);
      strokeWeight(10);
      noFill();
      beginShape();
      vertex(lx, ly);
      const segments = [];
      while (ly < targetY) {
        lx += random(-45, 45);
        ly += random(25, 55);
        segments.push({ x: lx, y: ly });
        vertex(lx, ly);
      }
      endShape();

      // 內層亮白閃電核心
      stroke(255, 255, 255, 245);
      strokeWeight(3.5);
      beginShape();
      vertex(segments[0] ? segments[0].x : lx, 0);
      for (const seg of segments) {
        vertex(seg.x, seg.y);
      }
      endShape();
    }
  }
  pop();
}

// 偵測滑鼠點擊選項按鈕
function mousePressed() {
  if (optionButtons.length > 0 && quizData) {
    for (const btn of optionButtons) {
      if (mouseX >= btn.x && mouseX <= btn.x + btn.w && mouseY >= btn.y && mouseY <= btn.y + btn.h) {
        if (btn.value === quizData.answer) {
          quizFeedback = "答對了！太棒了！";
          effectType = "fireworks";
          effectEndFrame = frameCount + 180; // 持續 3 秒（60fps * 3）
          fireworkParticles = [];
          spawnFireworkBurst(width * 0.3, height * 0.28);
          spawnFireworkBurst(width * 0.7, height * 0.28);
        } else {
          quizFeedback = "答錯囉，再試一次！";
          effectType = "lightning";
          effectEndFrame = frameCount + 180; // 持續 3 秒（60fps * 3）
        }
        return false;
      }
    }
  }
}

function keyPressed() { // 按下方向鍵時切換角色狀態與朝向
  if (keyCode === RIGHT_ARROW) {
    isWalking = true;
    facingDirection = 1;
    return false;
  }
  if (keyCode === LEFT_ARROW) {
    isWalking = true;
    facingDirection = -1;
    return false;
  }
  if (keyCode === 32) {
    if (!spaceIsDown && !isCasting) {
      isCasting = true;
      magicStartFrame = frameCount;
      magicDirection = facingDirection;
    }
    spaceIsDown = true;
    return false;
  }
}

function keyReleased() { // 鍵盤按鍵放開時更新按鍵狀態
  if (keyCode === 32) {
    spaceIsDown = false;
  }
}

function windowResized() { // 視窗尺寸改變時重新調整畫布
  resizeCanvas(windowWidth, windowHeight);
  characterX = constrain(characterX, 1, width - 1);
}