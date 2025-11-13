import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/svelte';
import LevelEditor from './LevelEditor.svelte';
import { LevelStorage } from '../levels/LevelParser';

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

describe('LevelEditor', () => {
	beforeEach(() => {
		localStorageMock.clear();
	});

	it('should render with sample level', () => {
		render(LevelEditor);
		
		expect(screen.getByText(/Level Editor/i)).toBeTruthy();
		expect(screen.getByText(/Save Level/i)).toBeTruthy();
		expect(screen.getByText(/New Level/i)).toBeTruthy();
	});

	it('should show validation status', async () => {
		render(LevelEditor);
		
		await waitFor(() => {
			expect(screen.getByText(/✓ Valid/i)).toBeTruthy();
		});
	});

	it('should show validation errors for invalid YAML', async () => {
		render(LevelEditor);
		
		const textarea = screen.getByPlaceholderText(/Enter YAML configuration/i) as HTMLTextAreaElement;
		
		// Clear and enter invalid YAML
		await fireEvent.input(textarea, { target: { value: 'name: "Test"' } });
		
		await waitFor(() => {
			expect(screen.getByText(/✗ Invalid/i)).toBeTruthy();
			expect(screen.getByText(/Validation Errors:/i)).toBeTruthy();
		}, { timeout: 1000 });
	});

	it('should save level to storage', async () => {
		render(LevelEditor);
		
		const saveButton = screen.getByText(/Save Level/i);
		await fireEvent.click(saveButton);
		
		await waitFor(() => {
			const levels = LevelStorage.getAll();
			expect(levels.length).toBeGreaterThan(0);
		});
	});

	it('should display saved levels', async () => {
		const levelYaml = `name: "Test Level"
background: "#87CEEB"
platforms:
  - x: 0
    y: 400
    width: 800
    height: 50`;

		LevelStorage.save('level1', 'Test Level', levelYaml);
		
		render(LevelEditor);
		
		await waitFor(() => {
			expect(screen.getByText('Test Level')).toBeTruthy();
		});
	});

	it('should load saved level when clicked', async () => {
		const levelYaml = `name: "My Saved Level"
background: "#87CEEB"
platforms:
  - x: 0
    y: 400
    width: 800
    height: 50`;

		LevelStorage.save('level1', 'My Saved Level', levelYaml);
		
		render(LevelEditor);
		
		await waitFor(() => {
			const levelButton = screen.getByText('My Saved Level');
			expect(levelButton).toBeTruthy();
		});

		const levelButton = screen.getByText('My Saved Level');
		await fireEvent.click(levelButton);
		
		await waitFor(() => {
			expect(screen.getByText(/Loaded "My Saved Level"/i)).toBeTruthy();
		});
	});

	it('should create new level', async () => {
		render(LevelEditor);
		
		const newButton = screen.getByText(/New Level/i);
		await fireEvent.click(newButton);
		
		await waitFor(() => {
			expect(screen.getByText(/New level created/i)).toBeTruthy();
		});
	});
});

