import yaml from 'js-yaml';
import type { LevelConfig, ParsedLevel } from '../types/level';
import { validateLevel } from './schema';

export class LevelParser {
	/**
	 * Parse YAML string to LevelConfig
	 */
	static parse(yamlString: string): ParsedLevel {
		try {
			const parsed = yaml.load(yamlString);
			
			if (!parsed || typeof parsed !== 'object') {
				return {
					config: null as any,
					valid: false,
					errors: ['Invalid YAML format']
				};
			}

			const validation = validateLevel(parsed);
			
			return {
				config: parsed as LevelConfig,
				valid: validation.valid,
				errors: validation.errors
			};
		} catch (error) {
			return {
				config: null as any,
				valid: false,
				errors: [error instanceof Error ? error.message : 'Failed to parse YAML']
			};
		}
	}

	/**
	 * Convert LevelConfig to YAML string
	 */
	static stringify(config: LevelConfig): string {
		try {
			return yaml.dump(config, {
				indent: 2,
				lineWidth: -1,
				noRefs: true
			});
		} catch (error) {
			throw new Error(error instanceof Error ? error.message : 'Failed to stringify config');
		}
	}

	/**
	 * Validate YAML without full parsing
	 */
	static validate(yamlString: string): { valid: boolean; errors: string[] } {
		const result = this.parse(yamlString);
		return {
			valid: result.valid,
			errors: result.errors
		};
	}
}

/**
 * Local storage key for saving levels
 */
const LEVELS_STORAGE_KEY = 'jay-scroll-levels';

export class LevelStorage {
	/**
	 * Get all saved levels
	 */
	static getAll(): Array<{ id: string; name: string; yaml: string }> {
		if (typeof window === 'undefined') return [];
		
		const data = localStorage.getItem(LEVELS_STORAGE_KEY);
		if (!data) return [];
		
		try {
			return JSON.parse(data);
		} catch {
			return [];
		}
	}

	/**
	 * Get a level by ID
	 */
	static getById(id: string): { id: string; name: string; yaml: string } | null {
		const levels = this.getAll();
		return levels.find(level => level.id === id) || null;
	}

	/**
	 * Save a level
	 */
	static save(id: string, name: string, yaml: string): boolean {
		if (typeof window === 'undefined') return false;
		
		try {
			const levels = this.getAll();
			const existing = levels.findIndex(level => level.id === id);
			
			if (existing !== -1) {
				levels[existing] = { id, name, yaml };
			} else {
				levels.push({ id, name, yaml });
			}
			
			localStorage.setItem(LEVELS_STORAGE_KEY, JSON.stringify(levels));
			return true;
		} catch {
			return false;
		}
	}

	/**
	 * Delete a level
	 */
	static delete(id: string): boolean {
		if (typeof window === 'undefined') return false;
		
		try {
			const levels = this.getAll();
			const filtered = levels.filter(level => level.id !== id);
			localStorage.setItem(LEVELS_STORAGE_KEY, JSON.stringify(filtered));
			return true;
		} catch {
			return false;
		}
	}

	/**
	 * Generate a unique level ID
	 */
	static generateId(): string {
		return `level_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	}
}

