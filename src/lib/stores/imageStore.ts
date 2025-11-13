import { writable } from 'svelte/store';
import type { GameImage } from '../types/image';
import { ImageStorage } from '../services/ImageStorage';

function createImageStore() {
	const { subscribe, set, update } = writable<GameImage[]>([]);

	return {
		subscribe,
		
		/**
		 * Load all images from localStorage
		 */
		load: () => {
			set(ImageStorage.getAll());
		},
		
		/**
		 * Add a new image
		 */
		add: (image: GameImage) => {
			if (ImageStorage.save(image)) {
				update(images => [...images, image]);
				return true;
			}
			return false;
		},
		
		/**
		 * Update an existing image
		 */
		updateImage: (id: string, updates: Partial<GameImage>) => {
			if (ImageStorage.update(id, updates)) {
				update(images => 
					images.map(img => img.id === id ? { ...img, ...updates } : img)
				);
				return true;
			}
			return false;
		},
		
		/**
		 * Delete an image
		 */
		remove: (id: string) => {
			if (ImageStorage.delete(id)) {
				update(images => images.filter(img => img.id !== id));
				return true;
			}
			return false;
		},
		
		/**
		 * Clear all images
		 */
		clear: () => {
			if (ImageStorage.clear()) {
				set([]);
				return true;
			}
			return false;
		}
	};
}

export const imageStore = createImageStore();

