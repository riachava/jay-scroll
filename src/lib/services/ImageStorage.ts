import type { GameImage, ImageType } from '../types/image';

const STORAGE_KEY = 'jay-scroll-images';

export class ImageStorage {
	/**
	 * Get all stored images
	 */
	static getAll(): GameImage[] {
		if (typeof window === 'undefined') return [];
		
		const data = localStorage.getItem(STORAGE_KEY);
		if (!data) return [];
		
		try {
			return JSON.parse(data);
		} catch (error) {
			console.error('Failed to parse stored images:', error);
			return [];
		}
	}

	/**
	 * Get a single image by ID
	 */
	static getById(id: string): GameImage | null {
		const images = this.getAll();
		return images.find(img => img.id === id) || null;
	}

	/**
	 * Get images by type
	 */
	static getByType(type: ImageType): GameImage[] {
		return this.getAll().filter(img => img.type === type);
	}

	/**
	 * Save a new image
	 */
	static save(image: GameImage): boolean {
		if (typeof window === 'undefined') return false;
		
		try {
			const images = this.getAll();
			images.push(image);
			localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
			return true;
		} catch (error) {
			console.error('Failed to save image:', error);
			return false;
		}
	}

	/**
	 * Update an existing image
	 */
	static update(id: string, updates: Partial<GameImage>): boolean {
		if (typeof window === 'undefined') return false;
		
		try {
			const images = this.getAll();
			const index = images.findIndex(img => img.id === id);
			
			if (index === -1) return false;
			
			images[index] = { ...images[index], ...updates };
			localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
			return true;
		} catch (error) {
			console.error('Failed to update image:', error);
			return false;
		}
	}

	/**
	 * Delete an image by ID
	 */
	static delete(id: string): boolean {
		if (typeof window === 'undefined') return false;
		
		try {
			const images = this.getAll();
			const filtered = images.filter(img => img.id !== id);
			localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
			return true;
		} catch (error) {
			console.error('Failed to delete image:', error);
			return false;
		}
	}

	/**
	 * Clear all images
	 */
	static clear(): boolean {
		if (typeof window === 'undefined') return false;
		
		try {
			localStorage.removeItem(STORAGE_KEY);
			return true;
		} catch (error) {
			console.error('Failed to clear images:', error);
			return false;
		}
	}

	/**
	 * Generate a unique ID for a new image
	 */
	static generateId(): string {
		return `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
	}

	/**
	 * Process an image file and return a GameImage object
	 */
	static async processFile(
		file: File,
		type: ImageType,
		name?: string
	): Promise<GameImage> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			
			reader.onload = (e) => {
				const img = new Image();
				
				img.onload = () => {
					const gameImage: GameImage = {
						id: this.generateId(),
						name: name || file.name.replace(/\.[^/.]+$/, ''),
						type,
						data: e.target?.result as string,
						width: img.width,
						height: img.height,
						createdAt: Date.now()
					};
					resolve(gameImage);
				};
				
				img.onerror = () => {
					reject(new Error('Failed to load image'));
				};
				
				img.src = e.target?.result as string;
			};
			
			reader.onerror = () => {
				reject(new Error('Failed to read file'));
			};
			
			reader.readAsDataURL(file);
		});
	}
}

