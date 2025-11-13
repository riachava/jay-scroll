export interface Position {
	x: number;
	y: number;
}

export interface Size {
	width: number;
	height: number;
}

export interface Platform extends Position, Size {
	type?: 'ground' | 'floating' | 'moving';
	movementPattern?: {
		type: 'horizontal' | 'vertical' | 'circular';
		speed: number;
		distance?: number;
		radius?: number;
	};
}

export interface Enemy extends Position {
	type: string; // References image name
	imageId?: string;
	behavior?: 'patrol' | 'chase' | 'stationary';
	speed?: number;
	patrolDistance?: number;
}

export interface Boss extends Position {
	type: string; // References image name
	imageId?: string;
	health?: number;
	attackPattern?: string;
}

export interface Collectible extends Position {
	type: 'coin' | 'powerup' | 'star';
	points?: number;
}

export interface LevelConfig {
	name: string;
	background: string; // Color or image reference
	gravity?: number;
	playerStart?: Position;
	platforms: Platform[];
	enemies?: Enemy[];
	boss?: Boss[];
	collectibles?: Collectible[];
	winCondition?: {
		type: 'reach_end' | 'defeat_boss' | 'collect_all';
		x?: number; // For reach_end
	};
}

export interface ParsedLevel {
	config: LevelConfig;
	valid: boolean;
	errors: string[];
}

