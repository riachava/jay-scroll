import Phaser from 'phaser';

export class Boss extends Phaser.Physics.Arcade.Sprite {
	private health: number;
	private maxHealth: number;
	private attackPattern: string;
	private player: Phaser.Physics.Arcade.Sprite | null = null;
	private attackTimer: number = 0;
	private attackCooldown: number = 2000; // ms
	private moveSpeed: number = 80;
	private healthBar: Phaser.GameObjects.Graphics | null = null;

	constructor(
		scene: Phaser.Scene,
		x: number,
		y: number,
		imageData?: string,
		health: number = 5,
		attackPattern: string = 'melee'
	) {
		const textureKey = imageData ? `boss_${Date.now()}_${Math.random()}` : 'boss_default';
		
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

		this.health = health;
		this.maxHealth = health;
		this.attackPattern = attackPattern;

		scene.add.existing(this);
		scene.physics.add.existing(this);

		this.setBounce(0);
		this.setCollideWorldBounds(true);
		this.setImmovable(true);
		
		if (!imageData) {
			this.setDisplaySize(64, 64);
			this.setSize(64, 64);
		} else {
			const scale = Math.min(64 / this.width, 64 / this.height);
			this.setScale(scale);
		}

		this.createHealthBar();
	}

	private createHealthBar() {
		this.healthBar = this.scene.add.graphics();
		this.updateHealthBar();
	}

	private updateHealthBar() {
		if (!this.healthBar) return;

		this.healthBar.clear();

		const barWidth = 60;
		const barHeight = 6;
		const x = this.x - barWidth / 2;
		const y = this.y - this.displayHeight / 2 - 15;

		// Background
		this.healthBar.fillStyle(0x000000);
		this.healthBar.fillRect(x, y, barWidth, barHeight);

		// Health
		const healthWidth = (this.health / this.maxHealth) * barWidth;
		const healthColor = this.health > this.maxHealth * 0.5 ? 0x00ff00 : 
							this.health > this.maxHealth * 0.25 ? 0xffff00 : 0xff0000;
		
		this.healthBar.fillStyle(healthColor);
		this.healthBar.fillRect(x, y, healthWidth, barHeight);

		// Border
		this.healthBar.lineStyle(1, 0xffffff);
		this.healthBar.strokeRect(x, y, barWidth, barHeight);
	}

	setPlayer(player: Phaser.Physics.Arcade.Sprite) {
		this.player = player;
	}

	update(time: number, delta: number) {
		if (!this.player) return;

		this.updateHealthBar();

		// Move towards player
		const distance = Phaser.Math.Distance.Between(
			this.x, this.y,
			this.player.x, this.player.y
		);

		if (distance > 100) {
			const direction = this.player.x > this.x ? 1 : -1;
			this.setVelocityX(this.moveSpeed * direction);
			this.setFlipX(direction < 0);
		} else {
			this.setVelocityX(0);
		}

		// Attack logic
		this.attackTimer += delta;
		if (this.attackTimer >= this.attackCooldown && distance < 150) {
			this.attack();
			this.attackTimer = 0;
		}
	}

	private attack() {
		// Visual feedback for attack
		this.scene.tweens.add({
			targets: this,
			scaleX: this.scaleX * 1.2,
			scaleY: this.scaleY * 1.2,
			duration: 100,
			yoyo: true
		});
	}

	/**
	 * Damage the boss
	 */
	takeDamage(amount: number = 1): boolean {
		this.health -= amount;
		
		// Flash effect
		this.setTint(0xff0000);
		this.scene.time.delayedCall(100, () => {
			this.clearTint();
		});

		this.updateHealthBar();

		return this.health <= 0;
	}

	/**
	 * Check if boss is defeated
	 */
	isDefeated(): boolean {
		return this.health <= 0;
	}

	/**
	 * Destroy boss and health bar
	 */
	destroy(fromScene?: boolean) {
		if (this.healthBar) {
			this.healthBar.destroy();
		}
		super.destroy(fromScene);
	}
}

