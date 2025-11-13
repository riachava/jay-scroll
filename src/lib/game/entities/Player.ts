import Phaser from 'phaser';

export class Player extends Phaser.Physics.Arcade.Sprite {
	private cursors: Phaser.Types.Input.Keyboard.CursorKeys | undefined;
	private wasd: { W: Phaser.Input.Keyboard.Key; A: Phaser.Input.Keyboard.Key; S: Phaser.Input.Keyboard.Key; D: Phaser.Input.Keyboard.Key } | undefined;
	private speed: number = 160;
	private jumpVelocity: number = -330;

	constructor(scene: Phaser.Scene, x: number, y: number, imageData?: string) {
		// Create a temporary key for the texture
		const textureKey = imageData ? `player_${Date.now()}` : 'player_default';
		
		// If custom image provided, create texture from it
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

		// Add to scene
		scene.add.existing(this);
		scene.physics.add.existing(this);

		// Set physics properties
		this.setBounce(0.1);
		this.setCollideWorldBounds(true);
		
		// Set size if no custom texture
		if (!imageData) {
			this.setDisplaySize(32, 48);
			this.setSize(32, 48);
		} else {
			// Scale to reasonable size
			const scale = Math.min(48 / this.width, 48 / this.height);
			this.setScale(scale);
		}

		// Setup controls
		this.setupControls();
	}

	private setupControls() {
		if (this.scene.input.keyboard) {
			this.cursors = this.scene.input.keyboard.createCursorKeys();
			this.wasd = {
				W: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
				A: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
				S: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
				D: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
			};
		}
	}

	update() {
		if (!this.cursors && !this.wasd) return;

		const body = this.body as Phaser.Physics.Arcade.Body;

		// Horizontal movement
		if (this.cursors?.left.isDown || this.wasd?.A.isDown) {
			this.setVelocityX(-this.speed);
			this.setFlipX(true);
		} else if (this.cursors?.right.isDown || this.wasd?.D.isDown) {
			this.setVelocityX(this.speed);
			this.setFlipX(false);
		} else {
			this.setVelocityX(0);
		}

		// Jump
		if ((this.cursors?.up.isDown || this.cursors?.space.isDown || this.wasd?.W.isDown) && body.touching.down) {
			this.setVelocityY(this.jumpVelocity);
		}
	}

	/**
	 * Check if player is dead (fell off screen)
	 */
	isDead(): boolean {
		return this.y > this.scene.cameras.main.height + 100;
	}
}

