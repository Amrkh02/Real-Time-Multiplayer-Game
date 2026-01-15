class Player {
  constructor({x, y, score, id}) {
    this.x = x;
    this.y = y;
    this.score = score;
    this.id = id;
    this.width = 50;
    this.height = 50;
    this.color = 'blue';
  }

  movePlayer(dir, speed) {
    if (dir === 'up') this.y -= speed;
    if (dir === 'down') this.y += speed;
    if (dir === 'left') this.x -= speed;
    if (dir === 'right') this.x += speed;
  }

  collision(item) {
    // AABB collision detection
    return(
      this.x < item.x + item.size &&
      this.x + this.width > item.x &&
      this.y < item.y + item.size &&
      this.y + this.height > item.y
    );
  }

  calculateRank(arr) {
    const totalPlayers = arr.length;
    //Sort descending by score
    const stored = arr.sort((a, b) => b.score - a.score);
    const currentRank = stored.findIndex(player => player.id === this.id) + 1;

    return `Rank: ${currentRank} / ${totalPlayers}`;
  }

  draw(context) {
    context.fillStyle = this.color;
    context.fillRect(this.x, this.y, this.width, this.height);
    // Add animation or effects here
  }
}

export default Player;
