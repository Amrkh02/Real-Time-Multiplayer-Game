class Collectible {
  constructor({x, y, value = 1, id}) {
    this.x = x;
    this.y = y;
    this.value = value;
    this.id = id;
    this.size = 20;
    this.color = 'gold';
  }

  draw(context) {
    context.fillStyle = this.color;
    context.beginPath();
    context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    context.fill();
    // Add animation or effects here
  }
}

/*
  Note: Attempt to export this for use
  in server.js
*/
try {
  module.exports = Collectible;
} catch(e) {}

export default Collectible;
