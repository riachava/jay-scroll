import Phaser from 'phaser';

export class MainMenuScene extends Phaser.Scene {
	constructor() {
		super({ key: 'MainMenu' });
	}

	create() {
		const centerX = this.cameras.main.width / 2;
		const centerY = this.cameras.main.height / 2;

		// Title
		this.add.text(centerX, centerY - 100, 'JAY SCROLL', {
			fontSize: '64px',
			color: '#ffffff',
			fontStyle: 'bold',
			stroke: '#000000',
			strokeThickness: 6
		}).setOrigin(0.5);

		// Subtitle
		this.add.text(centerX, centerY - 30, 'Side Scrolling Adventure', {
			fontSize: '24px',
			color: '#ffffff',
			stroke: '#000000',
			strokeThickness: 4
		}).setOrigin(0.5);

		// Instructions
		const instructions = [
			'Arrow Keys / WASD - Move',
			'Space - Jump',
			'',
			'Click to Start'
		];

		instructions.forEach((line, index) => {
			this.add.text(centerX, centerY + 40 + (index * 30), line, {
				fontSize: '18px',
				color: '#ffffff',
				stroke: '#000000',
				strokeThickness: 3
			}).setOrigin(0.5);
		});

		// Start on click
		this.input.once('pointerdown', () => {
			this.scene.start('GameLevel');
		});

		// Blinking "Click to Start"
		const startText = this.add.text(centerX, centerY + 180, 'Click to Start', {
			fontSize: '24px',
			color: '#ffff00',
			stroke: '#000000',
			strokeThickness: 4
		}).setOrigin(0.5);

		this.tweens.add({
			targets: startText,
			alpha: 0,
			duration: 800,
			yoyo: true,
			repeat: -1
		});
	}
}

