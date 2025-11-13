import Phaser from 'phaser';
import { MainMenuScene } from './scenes/MainMenuScene';
import { GameLevelScene } from './scenes/GameLevelScene';
import { GameOverScene } from './scenes/GameOverScene';

export interface GameConfig {
	parent: string;
	width: number;
	height: number;
}

export class GameManager {
	private game: Phaser.Game | null = null;

	constructor(config: GameConfig) {
		this.initialize(config);
	}

	private initialize(config: GameConfig) {
		const phaserConfig: Phaser.Types.Core.GameConfig = {
			type: Phaser.AUTO,
			parent: config.parent,
			width: config.width,
			height: config.height,
			backgroundColor: '#87CEEB',
			physics: {
				default: 'arcade',
				arcade: {
					gravity: { y: 300, x: 0 },
					debug: false
				}
			},
			scene: [MainMenuScene, GameLevelScene, GameOverScene]
		};

		this.game = new Phaser.Game(phaserConfig);
	}

	/**
	 * Start the game with a specific level configuration
	 */
	startLevel(levelYaml: string) {
		if (this.game) {
			this.game.scene.start('GameLevel', { levelYaml });
		}
	}

	/**
	 * Destroy the game instance
	 */
	destroy() {
		if (this.game) {
			this.game.destroy(true);
			this.game = null;
		}
	}

	/**
	 * Get the game instance
	 */
	getGame(): Phaser.Game | null {
		return this.game;
	}
}

