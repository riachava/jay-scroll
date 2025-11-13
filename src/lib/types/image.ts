export type ImageType = 'player' | 'enemy' | 'boss' | 'platform' | 'background';

export interface GameImage {
	id: string;
	name: string;
	type: ImageType;
	data: string; // base64 encoded image data
	width: number;
	height: number;
	createdAt: number;
}

export interface ImageUploadResult {
	success: boolean;
	image?: GameImage;
	error?: string;
}

