import Phaser from 'phaser';

export class Platform extends Phaser.Physics.Arcade.Image {
	private platformType: 'ground' | 'floating' | 'moving';
	private movementPattern?: {
		type: 'horizontal' | 'vertical' | 'circular';
		speed: number;
		distance?: number;
		radius?: number;
	};
	private startX: number;
	private startY: number;

	constructor(
		scene: Phaser.Scene,
		x: number,
		y: number,
		width: number,
		height: number,
		platformType: 'ground' | 'floating' | 'moving' = 'ground',
		movementPattern?: {
			type: 'horizontal' | 'vertical' | 'circular';
			speed: number;
			distance?: number;
			radius?: number;
		}
	) {
		// Create a simple rectangle as texture
		const graphics = scene.make.graphics({ x: 0, y: 0, add: false });
		graphics.fillStyle(0x8B4513);
		graphics.fillRect(0, 0, width, height);
		graphics.lineStyle(2, 0x654321);
		graphics.strokeRect(0, 0, width, height);
		
		const textureKey = `platform_${Date.now()}_${Math.random()}`;
		graphics.generateTexture(textureKey, width, height);
		graphics.destroy();

		super(scene, x, y, textureKey);

		this.platformType = platformType;
		this.movementPattern = movementPattern;
		this.startX = x;
		this.startY = y;

		scene.add.existing(this);
		scene.physics.add.existing(this, true); // true = static body

		// If moving platform, make it dynamic
		if (platformType === 'moving' && movementPattern) {
			const body = this.body as Phaser.Physics.Arcade.Body;
			body.setImmovable(true);
			body.setAllowGravity(false);
			
			// Convert to dynamic body
			scene.physics.world.remove(body);
			scene.physics.add.existing(this, false); // false = dynamic
			const dynamicBody = this.body as Phaser.Physics.Arcade.Body;
			dynamicBody.setImmovable(true);
			dynamicBody.setAllowGravity(false);

			this.setupMovement();
		}
	}

	private setupMovement() {
		if (!this.movementPattern) return;

		const { type, speed, distance, radius } = this.movementPattern;

		switch (type) {
			case 'horizontal':
				if (distance) {
					this.scene.tweens.add({
						targets: this,
						x: this.startX + distance,
						duration: (distance / speed) * 1000,
						yoyo: true,
						repeat: -1,
						ease: 'Linear'
					});
				}
				break;

			case 'vertical':
				if (distance) {
					this.scene.tweens.add({
						targets: this,
						y: this.startY + distance,
						duration: (distance / speed) * 1000,
						yoyo: true,
						repeat: -1,
						ease: 'Linear'
					});
				}
				break;

			case 'circular':
				if (radius) {
					let angle = 0;
					this.scene.time.addEvent({
						delay: 16, // ~60fps
						callback: () => {
							angle += speed * 0.01;
							this.x = this.startX + Math.cos(angle) * radius;
							this.y = this.startY + Math.sin(angle) * radius;
						},
						loop: true
					});
				}
				break;
		}
	}

	getType(): string {
		return this.platformType;
	}
}

