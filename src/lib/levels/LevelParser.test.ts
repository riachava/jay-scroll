import { describe, it, expect, beforeEach } from 'vitest';
import { LevelParser, LevelStorage } from './LevelParser';

// Mock localStorage
const localStorageMock = (() => {
	let store: Record<string, string> = {};

	return {
		getItem: (key: string) => store[key] || null,
		setItem: (key: string, value: string) => {
			store[key] = value;
		},
		removeItem: (key: string) => {
			delete store[key];
		},
		clear: () => {
			store = {};
		}
	};
})();

Object.defineProperty(window, 'localStorage', {
	value: localStorageMock
});

describe('LevelParser', () => {
	describe('parse', () => {
		it('should parse valid YAML', () => {
			const yaml = `
name: "Test Level"
background: "#87CEEB"
platforms:
  - x: 0
    y: 400
    width: 800
    height: 50
			`;

			const result = LevelParser.parse(yaml);
			expect(result.valid).toBe(true);
			expect(result.config.name).toBe('Test Level');
			expect(result.config.background).toBe('#87CEEB');
			expect(result.config.platforms).toHaveLength(1);
		});

		it('should reject invalid YAML syntax', () => {
			const yaml = `
name: "Test Level
invalid: [unclosed
			`;

			const result = LevelParser.parse(yaml);
			expect(result.valid).toBe(false);
			expect(result.errors.length).toBeGreaterThan(0);
		});

		it('should reject YAML missing required fields', () => {
			const yaml = `
name: "Test Level"
			`;

			const result = LevelParser.parse(yaml);
			expect(result.valid).toBe(false);
			expect(result.errors).toContain('Level must have a background (string)');
		});

		it('should parse optional fields', () => {
			const yaml = `
name: "Test Level"
background: "#87CEEB"
gravity: 500
playerStart:
  x: 100
  y: 200
platforms:
  - x: 0
    y: 400
    width: 800
    height: 50
enemies:
  - type: "goomba"
    x: 300
    y: 350
			`;

			const result = LevelParser.parse(yaml);
			expect(result.valid).toBe(true);
			expect(result.config.gravity).toBe(500);
			expect(result.config.playerStart).toEqual({ x: 100, y: 200 });
			expect(result.config.enemies).toHaveLength(1);
		});

		it('should validate platform structure', () => {
			const yaml = `
name: "Test Level"
background: "#87CEEB"
platforms:
  - x: 0
    y: 400
  - x: 200
    y: 300
    width: 150
    height: 20
			`;

			const result = LevelParser.parse(yaml);
			expect(result.valid).toBe(false);
			expect(result.errors.some(e => e.includes('Platform 0'))).toBe(true);
		});

		it('should validate enemy structure', () => {
			const yaml = `
name: "Test Level"
background: "#87CEEB"
platforms:
  - x: 0
    y: 400
    width: 800
    height: 50
enemies:
  - x: 300
    y: 350
			`;

			const result = LevelParser.parse(yaml);
			expect(result.valid).toBe(false);
			expect(result.errors.some(e => e.includes('Enemy 0') && e.includes('type'))).toBe(true);
		});
	});

	describe('stringify', () => {
	it('should convert config to YAML', () => {
		const config = {
			name: 'Test Level',
			background: '#87CEEB',
			platforms: [
				{ x: 0, y: 400, width: 800, height: 50 }
			]
		};

		const yaml = LevelParser.stringify(config);
		expect(yaml).toContain('name: Test Level');
		expect(yaml).toMatch(/background:.*87CEEB/); // Allow either single or double quotes
		expect(yaml).toContain('platforms:');
	});
	});

	describe('validate', () => {
		it('should validate YAML without full parsing', () => {
			const yaml = `
name: "Test Level"
background: "#87CEEB"
platforms:
  - x: 0
    y: 400
    width: 800
    height: 50
			`;

			const result = LevelParser.validate(yaml);
			expect(result.valid).toBe(true);
			expect(result.errors).toHaveLength(0);
		});

		it('should return validation errors', () => {
			const yaml = `
name: "Test Level"
platforms: []
			`;

			const result = LevelParser.validate(yaml);
			expect(result.valid).toBe(false);
			expect(result.errors.length).toBeGreaterThan(0);
		});
	});
});

describe('LevelStorage', () => {
	beforeEach(() => {
		localStorageMock.clear();
	});

	describe('getAll', () => {
		it('should return empty array when no levels stored', () => {
			const result = LevelStorage.getAll();
			expect(result).toEqual([]);
		});

		it('should return all stored levels', () => {
			const levels = [
				{ id: 'level1', name: 'Level 1', yaml: 'name: "Level 1"' },
				{ id: 'level2', name: 'Level 2', yaml: 'name: "Level 2"' }
			];

			localStorageMock.setItem('jay-scroll-levels', JSON.stringify(levels));
			const result = LevelStorage.getAll();
			expect(result).toEqual(levels);
		});
	});

	describe('getById', () => {
		it('should return null when level not found', () => {
			const result = LevelStorage.getById('nonexistent');
			expect(result).toBeNull();
		});

		it('should return level by id', () => {
			const level = { id: 'level1', name: 'Level 1', yaml: 'name: "Level 1"' };
			localStorageMock.setItem('jay-scroll-levels', JSON.stringify([level]));
			
			const result = LevelStorage.getById('level1');
			expect(result).toEqual(level);
		});
	});

	describe('save', () => {
		it('should save a new level', () => {
			const result = LevelStorage.save('level1', 'Level 1', 'name: "Level 1"');
			expect(result).toBe(true);

			const stored = LevelStorage.getAll();
			expect(stored).toHaveLength(1);
			expect(stored[0].id).toBe('level1');
		});

		it('should update existing level', () => {
			LevelStorage.save('level1', 'Level 1', 'name: "Level 1"');
			LevelStorage.save('level1', 'Level 1 Updated', 'name: "Level 1 Updated"');

			const stored = LevelStorage.getAll();
			expect(stored).toHaveLength(1);
			expect(stored[0].name).toBe('Level 1 Updated');
		});
	});

	describe('delete', () => {
		it('should delete a level by id', () => {
			LevelStorage.save('level1', 'Level 1', 'name: "Level 1"');
			const result = LevelStorage.delete('level1');
			expect(result).toBe(true);

			const stored = LevelStorage.getAll();
			expect(stored).toHaveLength(0);
		});
	});

	describe('generateId', () => {
		it('should generate unique ids', () => {
			const id1 = LevelStorage.generateId();
			const id2 = LevelStorage.generateId();
			
			expect(id1).toMatch(/^level_\d+_[a-z0-9]+$/);
			expect(id2).toMatch(/^level_\d+_[a-z0-9]+$/);
			expect(id1).not.toBe(id2);
		});
	});
});

