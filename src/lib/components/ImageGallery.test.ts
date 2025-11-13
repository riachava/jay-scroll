import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import ImageGallery from './ImageGallery.svelte';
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

describe('ImageGallery', () => {
	beforeEach(() => {
		localStorageMock.clear();
	});

	it('should show empty state when no images', () => {
		render(ImageGallery);
		
		expect(screen.getByText(/No images uploaded yet/i)).toBeTruthy();
	});

	it('should display images from storage', async () => {
		const image: GameImage = {
			id: 'img1',
			name: 'Test Image',
			type: 'player',
			data: 'data:image/png;base64,test',
			width: 100,
			height: 100,
			createdAt: Date.now()
		};

		ImageStorage.save(image);
		
		render(ImageGallery);
		
		await waitFor(() => {
			expect(screen.getByText('Test Image')).toBeTruthy();
			expect(screen.getByText('player')).toBeTruthy();
		});
	});

	it('should filter images by type', async () => {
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
			}
		];

		images.forEach(img => ImageStorage.save(img));
		
		render(ImageGallery);
		
		// Check both images are shown initially
		await waitFor(() => {
			expect(screen.getByText('Player')).toBeTruthy();
			expect(screen.getByText('Enemy')).toBeTruthy();
		});

		// Filter to only player
		const select = screen.getByLabelText(/Filter:/i) as HTMLSelectElement;
		await fireEvent.change(select, { target: { value: 'player' } });
		
		await waitFor(() => {
			expect(screen.getByText('Player')).toBeTruthy();
			expect(screen.queryByText('Enemy')).toBeNull();
		});
	});

	it('should require confirmation before deleting', async () => {
		const image: GameImage = {
			id: 'img1',
			name: 'Test Image',
			type: 'player',
			data: 'data:image/png;base64,test',
			width: 100,
			height: 100,
			createdAt: Date.now()
		};

		ImageStorage.save(image);
		render(ImageGallery);
		
		await waitFor(() => {
			expect(screen.getByText('Test Image')).toBeTruthy();
		});

		const deleteButton = screen.getByText('Delete');
		
		// First click - should show confirmation
		await fireEvent.click(deleteButton);
		expect(screen.getByText(/Click to Confirm/i)).toBeTruthy();
		
		// Second click - should delete
		await fireEvent.click(deleteButton);
		
		await waitFor(() => {
			expect(ImageStorage.getAll()).toHaveLength(0);
		});
	});
});

