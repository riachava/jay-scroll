import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ImageStorage } from './ImageStorage';
import type { GameImage } from '../types/image';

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

describe('ImageStorage', () => {
	beforeEach(() => {
		localStorageMock.clear();
	});

	describe('getAll', () => {
		it('should return empty array when no images stored', () => {
			const result = ImageStorage.getAll();
			expect(result).toEqual([]);
		});

		it('should return all stored images', () => {
			const images: GameImage[] = [
				{
					id: 'img1',
					name: 'Test 1',
					type: 'player',
					data: 'data:image/png;base64,test1',
					width: 100,
					height: 100,
					createdAt: Date.now()
				},
				{
					id: 'img2',
					name: 'Test 2',
					type: 'enemy',
					data: 'data:image/png;base64,test2',
					width: 50,
					height: 50,
					createdAt: Date.now()
				}
			];

			localStorageMock.setItem('jay-scroll-images', JSON.stringify(images));
			const result = ImageStorage.getAll();
			expect(result).toEqual(images);
		});

		it('should return empty array on parse error', () => {
			localStorageMock.setItem('jay-scroll-images', 'invalid json');
			const result = ImageStorage.getAll();
			expect(result).toEqual([]);
		});
	});

	describe('getById', () => {
		it('should return null when image not found', () => {
			const result = ImageStorage.getById('nonexistent');
			expect(result).toBeNull();
		});

		it('should return image by id', () => {
			const image: GameImage = {
				id: 'img1',
				name: 'Test',
				type: 'player',
				data: 'data:image/png;base64,test',
				width: 100,
				height: 100,
				createdAt: Date.now()
			};

			localStorageMock.setItem('jay-scroll-images', JSON.stringify([image]));
			const result = ImageStorage.getById('img1');
			expect(result).toEqual(image);
		});
	});

	describe('getByType', () => {
		it('should return images filtered by type', () => {
			const images: GameImage[] = [
				{
					id: 'img1',
					name: 'Player',
					type: 'player',
					data: 'data:image/png;base64,test1',
					width: 100,
					height: 100,
					createdAt: Date.now()
				},
				{
					id: 'img2',
					name: 'Enemy',
					type: 'enemy',
					data: 'data:image/png;base64,test2',
					width: 50,
					height: 50,
					createdAt: Date.now()
				},
				{
					id: 'img3',
					name: 'Enemy 2',
					type: 'enemy',
					data: 'data:image/png;base64,test3',
					width: 50,
					height: 50,
					createdAt: Date.now()
				}
			];

			localStorageMock.setItem('jay-scroll-images', JSON.stringify(images));
			const result = ImageStorage.getByType('enemy');
			expect(result).toHaveLength(2);
			expect(result.every(img => img.type === 'enemy')).toBe(true);
		});
	});

	describe('save', () => {
		it('should save a new image', () => {
			const image: GameImage = {
				id: 'img1',
				name: 'Test',
				type: 'player',
				data: 'data:image/png;base64,test',
				width: 100,
				height: 100,
				createdAt: Date.now()
			};

			const result = ImageStorage.save(image);
			expect(result).toBe(true);

			const stored = ImageStorage.getAll();
			expect(stored).toHaveLength(1);
			expect(stored[0]).toEqual(image);
		});

		it('should append to existing images', () => {
			const image1: GameImage = {
				id: 'img1',
				name: 'Test 1',
				type: 'player',
				data: 'data:image/png;base64,test1',
				width: 100,
				height: 100,
				createdAt: Date.now()
			};

			const image2: GameImage = {
				id: 'img2',
				name: 'Test 2',
				type: 'enemy',
				data: 'data:image/png;base64,test2',
				width: 50,
				height: 50,
				createdAt: Date.now()
			};

			ImageStorage.save(image1);
			ImageStorage.save(image2);

			const stored = ImageStorage.getAll();
			expect(stored).toHaveLength(2);
		});
	});

	describe('update', () => {
		it('should update an existing image', () => {
			const image: GameImage = {
				id: 'img1',
				name: 'Test',
				type: 'player',
				data: 'data:image/png;base64,test',
				width: 100,
				height: 100,
				createdAt: Date.now()
			};

			ImageStorage.save(image);

			const result = ImageStorage.update('img1', { name: 'Updated Name' });
			expect(result).toBe(true);

			const updated = ImageStorage.getById('img1');
			expect(updated?.name).toBe('Updated Name');
		});

		it('should return false when image not found', () => {
			const result = ImageStorage.update('nonexistent', { name: 'Test' });
			expect(result).toBe(false);
		});
	});

	describe('delete', () => {
		it('should delete an image by id', () => {
			const image: GameImage = {
				id: 'img1',
				name: 'Test',
				type: 'player',
				data: 'data:image/png;base64,test',
				width: 100,
				height: 100,
				createdAt: Date.now()
			};

			ImageStorage.save(image);
			const result = ImageStorage.delete('img1');
			expect(result).toBe(true);

			const stored = ImageStorage.getAll();
			expect(stored).toHaveLength(0);
		});
	});

	describe('clear', () => {
		it('should clear all images', () => {
			const image: GameImage = {
				id: 'img1',
				name: 'Test',
				type: 'player',
				data: 'data:image/png;base64,test',
				width: 100,
				height: 100,
				createdAt: Date.now()
			};

			ImageStorage.save(image);
			const result = ImageStorage.clear();
			expect(result).toBe(true);

			const stored = ImageStorage.getAll();
			expect(stored).toHaveLength(0);
		});
	});

	describe('generateId', () => {
		it('should generate unique ids', () => {
			const id1 = ImageStorage.generateId();
			const id2 = ImageStorage.generateId();
			
			expect(id1).toMatch(/^img_\d+_[a-z0-9]+$/);
			expect(id2).toMatch(/^img_\d+_[a-z0-9]+$/);
			expect(id1).not.toBe(id2);
		});
	});
});

