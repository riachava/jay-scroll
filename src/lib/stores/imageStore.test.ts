import { describe, it, expect, beforeEach } from 'vitest';
import { get } from 'svelte/store';
import { imageStore } from './imageStore';
import { ImageStorage } from '../services/ImageStorage';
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

describe('imageStore', () => {
	beforeEach(() => {
		localStorageMock.clear();
	});

	it('should load images from storage', () => {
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
		imageStore.load();

		const images = get(imageStore);
		expect(images).toHaveLength(1);
		expect(images[0]).toEqual(image);
	});

	it('should add new image', () => {
		// Clear store first
		imageStore.clear();
		
		const image: GameImage = {
			id: 'img1',
			name: 'Test',
			type: 'player',
			data: 'data:image/png;base64,test',
			width: 100,
			height: 100,
			createdAt: Date.now()
		};

		const result = imageStore.add(image);
		expect(result).toBe(true);

		const images = get(imageStore);
		expect(images).toHaveLength(1);
		expect(images[0]).toEqual(image);
	});

	it('should update existing image', () => {
		const image: GameImage = {
			id: 'img1',
			name: 'Test',
			type: 'player',
			data: 'data:image/png;base64,test',
			width: 100,
			height: 100,
			createdAt: Date.now()
		};

		imageStore.add(image);
		imageStore.updateImage('img1', { name: 'Updated' });

		const images = get(imageStore);
		expect(images[0].name).toBe('Updated');
	});

	it('should remove image', () => {
		const image: GameImage = {
			id: 'img1',
			name: 'Test',
			type: 'player',
			data: 'data:image/png;base64,test',
			width: 100,
			height: 100,
			createdAt: Date.now()
		};

		imageStore.add(image);
		imageStore.remove('img1');

		const images = get(imageStore);
		expect(images).toHaveLength(0);
	});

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

		imageStore.add(image);
		imageStore.clear();

		const images = get(imageStore);
		expect(images).toHaveLength(0);
	});
});

