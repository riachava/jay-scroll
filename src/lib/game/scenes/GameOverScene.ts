import Phaser from 'phaser';

export class GameOverScene extends Phaser.Scene {
	private victory: boolean = false;

	constructor() {
		super({ key: 'GameOver' });
	}

	init(data: { victory?: boolean }) {
		this.victory = data.victory || false;
	}

	create() {
		const centerX = this.cameras.main.width / 2;
		const centerY = this.cameras.main.height / 2;

		// Background
		this.add.rectangle(0, 0, this.cameras.main.width, this.cameras.main.height, 
			this.victory ? 0x4CAF50 : 0xF44336).setOrigin(0);

		// Title
		const title = this.victory ? 'VICTORY!' : 'GAME OVER';
		this.add.text(centerX, centerY - 80, title, {
			fontSize: '64px',
			color: '#ffffff',
			fontStyle: 'bold',
			stroke: '#000000',
			strokeThickness: 8
		}).setOrigin(0.5);

		// Message
		const message = this.victory 
			? 'You completed the level!'
			: 'Better luck next time!';
		
		this.add.text(centerX, centerY, message, {
			fontSize: '24px',
			color: '#ffffff',
			stroke: '#000000',
			strokeThickness: 4
		}).setOrigin(0.5);

		// Restart button
		const restartButton = this.add.text(centerX, centerY + 80, 'Play Again', {
			fontSize: '32px',
			color: '#ffff00',
			stroke: '#000000',
			strokeThickness: 5
		}).setOrigin(0.5).setInteractive();

		restartButton.on('pointerover', () => {
			restartButton.setScale(1.1);
		});

		restartButton.on('pointerout', () => {
			restartButton.setScale(1);
		});

		restartButton.on('pointerdown', () => {
			this.scene.start('MainMenu');
		});

		// Menu button
		const menuButton = this.add.text(centerX, centerY + 140, 'Main Menu', {
			fontSize: '24px',
			color: '#ffffff',
			stroke: '#000000',
			strokeThickness: 4
		}).setOrigin(0.5).setInteractive();

		menuButton.on('pointerover', () => {
			menuButton.setScale(1.1);
		});

		menuButton.on('pointerout', () => {
			menuButton.setScale(1);
		});

		menuButton.on('pointerdown', () => {
			this.scene.start('MainMenu');
		});
	}
}

