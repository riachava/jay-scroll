import Phaser from 'phaser';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
	private behavior: 'patrol' | 'chase' | 'stationary';
	private moveSpeed: number;
	private patrolDistance: number;
	private startX: number;
	private direction: number = 1;
	private player: Phaser.Physics.Arcade.Sprite | null = null;
	private chaseRange: number = 200;

	constructor(
		scene: Phaser.Scene,
		x: number,
		y: number,
		imageData?: string,
		behavior: 'patrol' | 'chase' | 'stationary' = 'patrol',
		speed: number = 50,
		patrolDistance: number = 100
	) {
		const textureKey = imageData ? `enemy_${Date.now()}_${Math.random()}` : 'enemy_default';
		
		if (imageData && !scene.textures.exists(textureKey)) {
			const img = new Image();
			img.src = imageData;
			img.onload = () => {
				if (!scene.textures.exists(textureKey)) {
					scene.textures.addImage(textureKey, img);
				}
			};
		}

		super(scene, x, y, textureKey);

		this.behavior = behavior;
		this.moveSpeed = speed;
		this.patrolDistance = patrolDistance;
		this.startX = x;

		scene.add.existing(this);
		scene.physics.add.existing(this);

		this.setBounce(0);
		this.setCollideWorldBounds(true);
		
		if (!imageData) {
			this.setDisplaySize(32, 32);
			this.setSize(32, 32);
		} else {
			const scale = Math.min(32 / this.width, 32 / this.height);
			this.setScale(scale);
		}
	}

	setPlayer(player: Phaser.Physics.Arcade.Sprite) {
		this.player = player;
	}

	update() {
		const body = this.body as Phaser.Physics.Arcade.Body;

		switch (this.behavior) {
			case 'patrol':
				this.updatePatrol();
				break;
			case 'chase':
				this.updateChase();
				break;
			case 'stationary':
				this.setVelocityX(0);
				break;
		}
	}

	private updatePatrol() {
		const distanceFromStart = this.x - this.startX;

		if (Math.abs(distanceFromStart) >= this.patrolDistance) {
			this.direction *= -1;
		}

		this.setVelocityX(this.moveSpeed * this.direction);
		this.setFlipX(this.direction < 0);
	}

	private updateChase() {
		if (!this.player) {
			this.setVelocityX(0);
			return;
		}

		const distance = Phaser.Math.Distance.Between(
			this.x, this.y,
			this.player.x, this.player.y
		);

		if (distance < this.chaseRange) {
			const direction = this.player.x > this.x ? 1 : -1;
			this.setVelocityX(this.moveSpeed * direction);
			this.setFlipX(direction < 0);
		} else {
			this.setVelocityX(0);
		}
	}

	/**
	 * Handle collision with player
	 */
	hitByPlayer(): void {
		this.destroy();
	}
}

