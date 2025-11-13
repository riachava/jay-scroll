import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import ImageUploader from './ImageUploader.svelte';
import { ImageStorage } from '../services/ImageStorage';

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

describe('ImageUploader', () => {
	beforeEach(() => {
		localStorageMock.clear();
	});

	it('should render with default props', () => {
		render(ImageUploader, { props: { imageType: 'player' } });
		
		expect(screen.getByText(/Upload Player Image/i)).toBeTruthy();
		expect(screen.getByLabelText(/Image Name/i)).toBeTruthy();
		expect(screen.getByLabelText(/Image Type/i)).toBeTruthy();
	});

	it('should allow changing image type', async () => {
		render(ImageUploader);
		
		const select = screen.getByLabelText(/Image Type/i) as HTMLSelectElement;
		await fireEvent.change(select, { target: { value: 'enemy' } });
		
		expect(select.value).toBe('enemy');
	});

	it('should allow entering image name', async () => {
		render(ImageUploader);
		
		const input = screen.getByLabelText(/Image Name/i) as HTMLInputElement;
		await fireEvent.input(input, { target: { value: 'My Character' } });
		
		expect(input.value).toBe('My Character');
	});

	it('should show error for non-image file', async () => {
		render(ImageUploader);
		
		const fileInput = screen.getByLabelText(/Choose Image File/i) as HTMLInputElement;
		
		const textFile = new File(['text content'], 'test.txt', { type: 'text/plain' });
		await fireEvent.change(fileInput, { target: { files: [textFile] } });
		
		await waitFor(() => {
			expect(screen.getByText(/Please select a valid image file/i)).toBeTruthy();
		});
	});

	it('should show error for file too large', async () => {
		render(ImageUploader);
		
		const fileInput = screen.getByLabelText(/Choose Image File/i) as HTMLInputElement;
		
		// Create a mock file larger than 5MB
		const largeFile = new File(['x'.repeat(6 * 1024 * 1024)], 'large.png', { type: 'image/png' });
		Object.defineProperty(largeFile, 'size', { value: 6 * 1024 * 1024 });
		
		await fireEvent.change(fileInput, { target: { files: [largeFile] } });
		
		await waitFor(() => {
			expect(screen.getByText(/Image must be smaller than 5MB/i)).toBeTruthy();
		});
	});
});

