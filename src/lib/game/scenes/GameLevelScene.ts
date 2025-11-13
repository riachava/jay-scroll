import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Boss } from '../entities/Boss';
import { Platform } from '../entities/Platform';
import { LevelParser } from '../../levels/LevelParser';
import { ImageStorage } from '../../services/ImageStorage';
import type { LevelConfig } from '../../types/level';

export class GameLevelScene extends Phaser.Scene {
	private player!: Player;
	private enemies: Enemy[] = [];
	private bosses: Boss[] = [];
	private platforms: Phaser.Physics.Arcade.StaticGroup | null = null;
	private dynamicPlatforms: Platform[] = [];
	private collectibles: Phaser.Physics.Arcade.Group | null = null;
	private levelConfig: LevelConfig | null = null;
	private scoreText: Phaser.GameObjects.Text | null = null;
	private score: number = 0;
	private winZone: Phaser.GameObjects.Rectangle | null = null;

	constructor() {
		super({ key: 'GameLevel' });
	}

	init(data: { levelYaml?: string }) {
		// Parse level configuration
		if (data.levelYaml) {
			const parsed = LevelParser.parse(data.levelYaml);
			if (parsed.valid) {
				this.levelConfig = parsed.config;
			}
		}

		// Use default level if none provided
		if (!this.levelConfig) {
			this.levelConfig = this.getDefaultLevel();
		}
	}

	create() {
		if (!this.levelConfig) return;

		// Set background
		this.cameras.main.setBackgroundColor(this.levelConfig.background);

		// Set gravity if specified
		if (this.levelConfig.gravity) {
			this.physics.world.gravity.y = this.levelConfig.gravity;
		}

		// Create platforms
		this.createPlatforms();

		// Create player
		this.createPlayer();

		// Create enemies
		this.createEnemies();

		// Create bosses
		this.createBosses();

		// Create collectibles
		this.createCollectibles();

		// Setup collisions
		this.setupCollisions();

		// Create win condition
		this.createWinCondition();

		// Create UI
		this.createUI();

		// Setup camera
		this.cameras.main.setBounds(0, 0, 1600, 600);
		this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
	}

	private createPlatforms() {
		if (!this.levelConfig) return;

		this.platforms = this.physics.add.staticGroup();

		this.levelConfig.platforms.forEach(platformConfig => {
			if (platformConfig.type === 'moving' && platformConfig.movementPattern) {
				// Create dynamic moving platform
				const platform = new Platform(
					this,
					platformConfig.x + platformConfig.width / 2,
					platformConfig.y + platformConfig.height / 2,
					platformConfig.width,
					platformConfig.height,
					platformConfig.type,
					platformConfig.movementPattern
				);
				this.dynamicPlatforms.push(platform);
			} else {
				// Create static platform
				const platform = new Platform(
					this,
					platformConfig.x + platformConfig.width / 2,
					platformConfig.y + platformConfig.height / 2,
					platformConfig.width,
					platformConfig.height,
					platformConfig.type || 'ground'
				);
				this.platforms!.add(platform);
			}
		});
	}

	private createPlayer() {
		if (!this.levelConfig) return;

		const startPos = this.levelConfig.playerStart || { x: 50, y: 300 };
		
		// Try to get custom player image
		const playerImages = ImageStorage.getByType('player');
		const playerImageData = playerImages.length > 0 ? playerImages[0].data : undefined;

		this.player = new Player(this, startPos.x, startPos.y, playerImageData);
	}

	private createEnemies() {
		if (!this.levelConfig?.enemies) return;

		this.levelConfig.enemies.forEach(enemyConfig => {
			// Get custom image if specified
			let imageData: string | undefined;
			if (enemyConfig.imageId) {
				const image = ImageStorage.getById(enemyConfig.imageId);
				imageData = image?.data;
			} else {
				// Try to find by name/type
				const enemyImages = ImageStorage.getByType('enemy');
				const image = enemyImages.find(img => img.name === enemyConfig.type);
				imageData = image?.data;
			}

			const enemy = new Enemy(
				this,
				enemyConfig.x,
				enemyConfig.y,
				imageData,
				enemyConfig.behavior || 'patrol',
				enemyConfig.speed || 50,
				enemyConfig.patrolDistance || 100
			);
			
			enemy.setPlayer(this.player);
			this.enemies.push(enemy);
		});
	}

	private createBosses() {
		if (!this.levelConfig?.boss) return;

		this.levelConfig.boss.forEach(bossConfig => {
			// Get custom image if specified
			let imageData: string | undefined;
			if (bossConfig.imageId) {
				const image = ImageStorage.getById(bossConfig.imageId);
				imageData = image?.data;
			} else {
				// Try to find by name/type
				const bossImages = ImageStorage.getByType('boss');
				const image = bossImages.find(img => img.name === bossConfig.type);
				imageData = image?.data;
			}

			const boss = new Boss(
				this,
				bossConfig.x,
				bossConfig.y,
				imageData,
				bossConfig.health || 5,
				bossConfig.attackPattern || 'melee'
			);
			
			boss.setPlayer(this.player);
			this.bosses.push(boss);
		});
	}

	private createCollectibles() {
		if (!this.levelConfig?.collectibles) return;

		this.collectibles = this.physics.add.group();

		this.levelConfig.collectibles.forEach(collectibleConfig => {
			const graphics = this.make.graphics({ x: 0, y: 0, add: false });
			
			// Draw collectible based on type
			if (collectibleConfig.type === 'coin') {
				graphics.fillStyle(0xFFD700);
				graphics.fillCircle(10, 10, 10);
			} else if (collectibleConfig.type === 'powerup') {
				graphics.fillStyle(0xFF6B6B);
				graphics.fillRect(0, 0, 20, 20);
			} else {
				graphics.fillStyle(0xFFFF00);
				graphics.fillStar(10, 10, 5, 10, 5);
			}

			const textureKey = `collectible_${collectibleConfig.type}_${Date.now()}_${Math.random()}`;
			graphics.generateTexture(textureKey, 20, 20);
			graphics.destroy();

			const collectible = this.collectibles!.create(
				collectibleConfig.x,
				collectibleConfig.y,
				textureKey
			);
			collectible.setData('points', collectibleConfig.points || 10);
		});
	}

	private setupCollisions() {
		// Player with platforms
		if (this.platforms) {
			this.physics.add.collider(this.player, this.platforms);
		}

		// Player with moving platforms
		this.dynamicPlatforms.forEach(platform => {
			this.physics.add.collider(this.player, platform);
		});

		// Enemies with platforms
		this.enemies.forEach(enemy => {
			if (this.platforms) {
				this.physics.add.collider(enemy, this.platforms);
			}
			this.dynamicPlatforms.forEach(platform => {
				this.physics.add.collider(enemy, platform);
			});
		});

		// Bosses with platforms
		this.bosses.forEach(boss => {
			if (this.platforms) {
				this.physics.add.collider(boss, this.platforms);
			}
		});

		// Player with enemies
		this.enemies.forEach(enemy => {
			this.physics.add.overlap(
				this.player,
				enemy,
				this.handlePlayerEnemyCollision as any,
				undefined,
				this
			);
		});

		// Player with bosses
		this.bosses.forEach(boss => {
			this.physics.add.overlap(
				this.player,
				boss,
				this.handlePlayerBossCollision as any,
				undefined,
				this
			);
		});

		// Player with collectibles
		if (this.collectibles) {
			this.physics.add.overlap(
				this.player,
				this.collectibles,
				this.handleCollectible as any,
				undefined,
				this
			);
		}
	}

	private handlePlayerEnemyCollision(
		player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
		enemy: Phaser.Types.Physics.Arcade.GameObjectWithBody
	) {
		const playerSprite = player as Player;
		const enemySprite = enemy as Enemy;
		const playerBody = playerSprite.body as Phaser.Physics.Arcade.Body;

		// If player is falling on enemy, destroy enemy
		if (playerBody.velocity.y > 0 && playerSprite.y < enemySprite.y) {
			enemySprite.hitByPlayer();
			playerSprite.setVelocityY(-200); // Bounce
			this.score += 50;
			this.updateScore();
		} else {
			// Player hit by enemy
			this.gameOver(false);
		}
	}

	private handlePlayerBossCollision(
		player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
		boss: Phaser.Types.Physics.Arcade.GameObjectWithBody
	) {
		const playerSprite = player as Player;
		const bossSprite = boss as Boss;
		const playerBody = playerSprite.body as Phaser.Physics.Arcade.Body;

		// If player is falling on boss, damage boss
		if (playerBody.velocity.y > 0 && playerSprite.y < bossSprite.y) {
			const defeated = bossSprite.takeDamage();
			playerSprite.setVelocityY(-250); // Bounce
			this.score += 100;
			this.updateScore();

			if (defeated) {
				bossSprite.destroy();
				this.bosses = this.bosses.filter(b => b !== bossSprite);
				
				// Check if this was win condition
				if (this.levelConfig?.winCondition?.type === 'defeat_boss') {
					this.gameOver(true);
				}
			}
		} else {
			// Player hit by boss
			this.gameOver(false);
		}
	}

	private handleCollectible(
		player: Phaser.Types.Physics.Arcade.GameObjectWithBody,
		collectible: Phaser.Types.Physics.Arcade.GameObjectWithBody
	) {
		const points = (collectible as any).getData('points') || 10;
		this.score += points;
		this.updateScore();
		collectible.destroy();

		// Check collect all win condition
		if (this.levelConfig?.winCondition?.type === 'collect_all') {
			if (this.collectibles && this.collectibles.countActive() === 0) {
				this.gameOver(true);
			}
		}
	}

	private createWinCondition() {
		if (!this.levelConfig?.winCondition) return;

		if (this.levelConfig.winCondition.type === 'reach_end' && this.levelConfig.winCondition.x) {
			this.winZone = this.add.rectangle(
				this.levelConfig.winCondition.x,
				300,
				50,
				600,
				0x00ff00,
				0.3
			);
			this.physics.add.existing(this.winZone);
		}
	}

	private createUI() {
		this.scoreText = this.add.text(16, 16, 'Score: 0', {
			fontSize: '24px',
			color: '#ffffff',
			stroke: '#000000',
			strokeThickness: 4
		});
		this.scoreText.setScrollFactor(0);
		this.scoreText.setDepth(100);
	}

	private updateScore() {
		if (this.scoreText) {
			this.scoreText.setText(`Score: ${this.score}`);
		}
	}

	update(time: number, delta: number) {
		// Update player
		this.player.update();

		// Check if player fell
		if (this.player.isDead()) {
			this.gameOver(false);
			return;
		}

		// Update enemies
		this.enemies.forEach(enemy => enemy.update());

		// Update bosses
		this.bosses.forEach(boss => boss.update(time, delta));

		// Check win zone
		if (this.winZone && this.physics.overlap(this.player, this.winZone)) {
			this.gameOver(true);
		}
	}

	private gameOver(victory: boolean) {
		this.scene.start('GameOver', { victory });
	}

	private getDefaultLevel(): LevelConfig {
		return {
			name: 'Default Level',
			background: '#87CEEB',
			gravity: 300,
			playerStart: { x: 50, y: 300 },
			platforms: [
				{ x: 0, y: 500, width: 800, height: 50 }
			],
			winCondition: {
				type: 'reach_end',
				x: 750
			}
		};
	}
}

