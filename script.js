let mouse = { 
  x: window.innerWidth / 2, 
  y: window.innerHeight / 2, 
  prevX: window.innerWidth / 2, 
  prevY: window.innerHeight / 2 
};
let clicked = false;
let trailTimer = 0;

const getMouse = (e) => {
  mouse.prevX = mouse.x;
  mouse.prevY = mouse.y;
  mouse.x = e.clientX || e.pageX || (e.touches && e.touches[0].pageX) || window.innerWidth / 2;
  mouse.y = e.clientY || e.pageY || (e.touches && e.touches[0].pageY) || window.innerHeight / 2;
};

['mousemove', 'touchstart', 'touchmove'].forEach(e => {
  window.addEventListener(e, getMouse);
});

window.addEventListener('mousedown', () => { clicked = true; });
window.addEventListener('mouseup', () => { clicked = false; });

class GhostFollow {
  constructor() {
    this.el = document.querySelector('#ghost');
    this.mouth = document.querySelector('.ghost__mouth');
    this.eyes = document.querySelector('.ghost__eyes');
    this.pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  follow() {
    this.distX = mouse.x - this.pos.x;
    this.distY = mouse.y - this.pos.y;
    this.velX = this.distX / 8;
    this.velY = this.distY / 8;
    this.pos.x += this.distX / 10;
    this.pos.y += this.distY / 10;
    this.skewX = this.map(this.velX, 0, 100, 0, -50);
    this.scaleY = this.map(this.velY, 0, 100, 1, 2.0);
    this.scaleEyeX = this.map(Math.abs(this.velX), 0, 100, 1, 1.3);
    this.scaleEyeY = this.map(Math.abs(this.velX * 2), 0, 100, 1, 0.1);
    this.scaleMouth = Math.min(
      Math.max(
        this.map(Math.abs(this.velX * 1.5), 0, 100, 0, 10), 
        this.map(Math.abs(this.velY * 1.2), 0, 100, 0, 5)
      ), 
      2
    );

    if (clicked) {
      this.scaleEyeY = 0.4;
      this.scaleMouth = -this.scaleMouth;
      this.el.classList.add('scared');
    } else {
      this.el.classList.remove('scared');
    }

    this.el.style.transform = `
      translate(${this.pos.x}px, ${this.pos.y}px) 
      scale(0.7) 
      skew(${this.skewX}deg) 
      rotate(${-this.skewX}deg) 
      scaleY(${this.scaleY})
    `;
    
    this.eyes.style.transform = `
      translateX(-50%) 
      translateX(-20px) 
      scale(${this.scaleEyeX}, ${this.scaleEyeY})
    `;
    
    this.mouth.style.transform = `
      translateX(-50%) 
      translateX(${-this.skewX * 0.5}px) 
      scale(${this.scaleMouth})
    `;
  }

  map(num, in_min, in_max, out_min, out_max) {
    return (num - in_min) * (out_max - out_min) / (in_max - in_min) + out_min;
  }
}

function createTrail(x, y) {
  const trail = document.createElement('div');
  trail.className = 'trail';
  trail.style.left = x + 'px';
  trail.style.top = y + 'px';
  document.body.appendChild(trail);
  setTimeout(() => { trail.remove(); }, 800);
}

const cursor = new GhostFollow();

const render = () => {
  requestAnimationFrame(render);
  cursor.follow();
  trailTimer++;
  if (trailTimer % 3 === 0) createTrail(cursor.pos.x, cursor.pos.y);
};

render();
