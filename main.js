// 设置画布
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');

const width = canvas.width = window.innerWidth;
const height = canvas.height = window.innerHeight;

// 生成随机数的函数
function random(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

// 随机颜色
function randomColor() {
  return 'rgb(' + random(0, 255) + ',' + random(0, 255) + ',' + random(0, 255) + ')';
}

/* ==========================
   基类 Shape
   ========================== */
function Shape(x, y, velX, velY, exists) {
  this.x = x;
  this.y = y;
  this.velX = velX;
  this.velY = velY;
  this.exists = exists; // 标记此对象是否还存在（未被吃掉）
}

/* ==========================
   Ball（继承自 Shape）
   ========================== */
function Ball(x, y, velX, velY, color, size, exists) {
  Shape.call(this, x, y, velX, velY, exists);
  this.color = color;
  this.size = size;
}
Ball.prototype = Object.create(Shape.prototype);
Ball.prototype.constructor = Ball;

Ball.prototype.draw = function() {
  ctx.beginPath();
  ctx.fillStyle = this.color;
  ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
  ctx.fill();
};

Ball.prototype.update = function() {
  if ((this.x + this.size) >= width) {
    this.velX = -this.velX;
  }

  if ((this.x - this.size) <= 0) {
    this.velX = -this.velX;
  }

  if ((this.y + this.size) >= height) {
    this.velY = -this.velY;
  }

  if ((this.y - this.size) <= 0) {
    this.velY = -this.velY;
  }

  this.x += this.velX;
  this.y += this.velY;
};

Ball.prototype.collisionDetect = function() {
  for (let j = 0; j < balls.length; j++) {
    if (this !== balls[j] && balls[j].exists && this.exists) {
      const dx = this.x - balls[j].x;
      const dy = this.y - balls[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < this.size + balls[j].size) {
        // 碰撞后换色
        balls[j].color = this.color = randomColor();
      }
    }
  }
};

/* ==========================
   EvilCircle（恶魔圈，继承自 Shape）
   ========================== */
function EvilCircle(x, y, exists) {
  // velX 和 velY 固定为 20（用于按键移动步长）
  Shape.call(this, x, y, 20, 20, exists);
  this.color = 'white';
  this.size = 10;
}
EvilCircle.prototype = Object.create(Shape.prototype);
EvilCircle.prototype.constructor = EvilCircle;

EvilCircle.prototype.draw = function() {
  ctx.beginPath();
  ctx.lineWidth = 3;           // 环更粗一些
  ctx.strokeStyle = this.color; // 用描边而不是填充
  ctx.arc(this.x, this.y, this.size, 0, 2 * Math.PI);
  ctx.stroke();
};

EvilCircle.prototype.checkBounds = function() {
  // 保证不出画布：如果越界就推回一点
  if ((this.x + this.size) >= width) {
    this.x -= this.size;
  }

  if ((this.x - this.size) <= 0) {
    this.x += this.size;
  }

  if ((this.y + this.size) >= height) {
    this.y -= this.size;
  }

  if ((this.y - this.size) <= 0) {
    this.y += this.size;
  }
};

EvilCircle.prototype.setControls = function() {
  // 支持 WASD 和 箭头键
  window.onkeydown = (e) => {
    switch (e.key) {
      case 'a':
      case 'ArrowLeft':
        this.x -= this.velX;
        break;
      case 'd':
      case 'ArrowRight':
        this.x += this.velX;
        break;
      case 'w':
      case 'ArrowUp':
        this.y -= this.velY;
        break;
      case 's':
      case 'ArrowDown':
        this.y += this.velY;
        break;
    }
  };
};

EvilCircle.prototype.collisionDetect = function() {
  for (let j = 0; j < balls.length; j++) {
    if (balls[j].exists) {
      const dx = this.x - balls[j].x;
      const dy = this.y - balls[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < this.size + balls[j].size) {
        // 吃掉球：标记为不存在，并更新计分
        balls[j].exists = false;
        ballCount--;
        para.textContent = '还剩多少个球: ' + ballCount;
      }
    }
  }
};

/* ==========================
   初始化球和恶魔圈
   ========================== */
let balls = [];
let ballCount = 0;
const para = document.querySelector('p');

// 生成若干 Ball（每个传入 exists = true）
while (balls.length < 25) {
  const size = random(10, 20);
  const ball = new Ball(
    // 让球至少离边缘 size 的距离
    random(0 + size, width - size),
    random(0 + size, height - size),
    random(-7, 7),
    random(-7, 7),
    randomColor(),
    size,
    true
  );
  balls.push(ball);
  ballCount++;
}

// 显示初始球数
para.textContent = '还剩多少个球: ' + ballCount;

// 创建恶魔圈（只需要一个），并设置键盘控制（只做一次）
const evil = new EvilCircle(width / 2, height / 2, true);
evil.setControls();

/* ==========================
   动画循环
   ========================== */
function loop() {
  // 半透明背景产生拖影效果
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, width, height);

  // 绘制并更新仍然存在的球
  for (let i = 0; i < balls.length; i++) {
    if (balls[i].exists) {
      balls[i].draw();
      balls[i].update();
      balls[i].collisionDetect();
    }
  }

  // 绘制并处理恶魔圈
  evil.draw();
  evil.checkBounds();
  evil.collisionDetect();

  requestAnimationFrame(loop);
}

loop();
