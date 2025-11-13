import type { LevelConfig } from '../types/level';

/**
 * Validates a level configuration object
 */
export function validateLevel(config: any): { valid: boolean; errors: string[] } {
	const errors: string[] = [];

	// Check required fields
	if (!config.name || typeof config.name !== 'string') {
		errors.push('Level must have a name (string)');
	}

	if (!config.background || typeof config.background !== 'string') {
		errors.push('Level must have a background (string)');
	}

	if (!config.platforms || !Array.isArray(config.platforms)) {
		errors.push('Level must have platforms (array)');
	} else {
		// Validate platforms
		config.platforms.forEach((platform: any, index: number) => {
			if (typeof platform.x !== 'number' || typeof platform.y !== 'number') {
				errors.push(`Platform ${index}: must have x and y coordinates (numbers)`);
			}
			if (typeof platform.width !== 'number' || typeof platform.height !== 'number') {
				errors.push(`Platform ${index}: must have width and height (numbers)`);
			}
		});
	}

	// Validate optional fields if present
	if (config.gravity !== undefined && typeof config.gravity !== 'number') {
		errors.push('gravity must be a number');
	}

	if (config.playerStart) {
		if (typeof config.playerStart.x !== 'number' || typeof config.playerStart.y !== 'number') {
			errors.push('playerStart must have x and y coordinates (numbers)');
		}
	}

	if (config.enemies && !Array.isArray(config.enemies)) {
		errors.push('enemies must be an array');
	} else if (config.enemies) {
		config.enemies.forEach((enemy: any, index: number) => {
			if (typeof enemy.x !== 'number' || typeof enemy.y !== 'number') {
				errors.push(`Enemy ${index}: must have x and y coordinates (numbers)`);
			}
			if (!enemy.type || typeof enemy.type !== 'string') {
				errors.push(`Enemy ${index}: must have a type (string)`);
			}
		});
	}

	if (config.boss && !Array.isArray(config.boss)) {
		errors.push('boss must be an array');
	} else if (config.boss) {
		config.boss.forEach((boss: any, index: number) => {
			if (typeof boss.x !== 'number' || typeof boss.y !== 'number') {
				errors.push(`Boss ${index}: must have x and y coordinates (numbers)`);
			}
			if (!boss.type || typeof boss.type !== 'string') {
				errors.push(`Boss ${index}: must have a type (string)`);
			}
		});
	}

	return {
		valid: errors.length === 0,
		errors
	};
}

/**
 * Default level configuration
 */
export const defaultLevel: LevelConfig = {
	name: 'Level 1',
	background: '#87CEEB',
	gravity: 300,
	playerStart: { x: 50, y: 300 },
	platforms: [
		{ x: 0, y: 400, width: 800, height: 50 },
		{ x: 200, y: 300, width: 150, height: 20 },
		{ x: 400, y: 200, width: 150, height: 20 }
	],
	enemies: [
		{ type: 'goomba', x: 300, y: 350 }
	],
	collectibles: [
		{ type: 'coin', x: 250, y: 250, points: 10 }
	],
	winCondition: {
		type: 'reach_end',
		x: 750
	}
};

/**
 * Sample level YAML string
 */
export const sampleLevelYAML = `name: "Level 1"
background: "#87CEEB"
gravity: 300
playerStart:
  x: 50
  y: 300
platforms:
  - x: 0
    y: 400
    width: 800
    height: 50
    type: ground
  - x: 200
    y: 300
    width: 150
    height: 20
    type: floating
  - x: 400
    y: 200
    width: 150
    height: 20
    type: floating
enemies:
  - type: "goomba"
    x: 300
    y: 350
    behavior: patrol
    speed: 50
    patrolDistance: 100
collectibles:
  - type: coin
    x: 250
    y: 250
    points: 10
  - type: coin
    x: 450
    y: 150
    points: 10
winCondition:
  type: reach_end
  x: 750
`;

