# Jay Scroll

A browser-based side-scrolling game built with SvelteKit and Phaser.js that allows you to upload custom images for characters and bosses, and create levels using YAML configuration.

## Features

- 🎮 Side-scrolling platformer game engine powered by Phaser.js
- 🖼️ Upload custom images for players, enemies, and bosses
- 📝 Create and edit levels using intuitive YAML syntax
- 💾 All data stored locally in your browser (localStorage)
- ✅ Comprehensive unit and end-to-end tests
- 🎨 Modern, responsive UI built with Svelte

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

Open your browser to `http://localhost:5173`

**Note**: The game uses Phaser.js which is a browser-only library. SSR has been disabled for the game page to prevent server-side rendering errors. See `SSR_FIX.md` for details.

### Building

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Testing

### Unit Tests

Run unit tests with Vitest:

```bash
npm test
```

### End-to-End Tests

Run E2E tests with Playwright:

```bash
npm run test:e2e
```

## Project Structure

```
jay-scroll/
├── src/
│   ├── lib/
│   │   ├── components/         # Svelte components
│   │   │   ├── ImageUploader.svelte
│   │   │   ├── ImageGallery.svelte
│   │   │   ├── LevelEditor.svelte
│   │   │   ├── GameContainer.svelte
│   │   │   └── Navigation.svelte
│   │   ├── game/              # Phaser game engine
│   │   │   ├── GameManager.ts
│   │   │   ├── entities/      # Game entities
│   │   │   │   ├── Player.ts
│   │   │   │   ├── Enemy.ts
│   │   │   │   ├── Boss.ts
│   │   │   │   └── Platform.ts
│   │   │   └── scenes/        # Game scenes
│   │   │       ├── MainMenuScene.ts
│   │   │       ├── GameLevelScene.ts
│   │   │       └── GameOverScene.ts
│   │   ├── levels/            # Level system
│   │   │   ├── LevelParser.ts
│   │   │   └── schema.ts
│   │   ├── services/          # Services
│   │   │   └── ImageStorage.ts
│   │   ├── stores/            # Svelte stores
│   │   │   └── imageStore.ts
│   │   └── types/             # TypeScript types
│   │       ├── image.ts
│   │       └── level.ts
│   └── routes/                # SvelteKit routes
│       ├── +layout.svelte
│       ├── +page.svelte       # Home/Game page
│       ├── editor/
│       │   └── +page.svelte   # Level editor
│       └── gallery/
│           └── +page.svelte   # Image gallery
├── tests/                     # E2E tests
│   ├── game-flow.spec.ts
│   ├── image-management.spec.ts
│   ├── level-editor.spec.ts
│   └── navigation.spec.ts
└── static/                    # Static assets
```

## How to Use

### 1. Upload Images

1. Navigate to the **Image Gallery** page
2. Choose an image type (player, enemy, boss, platform, or background)
3. Give your image a name
4. Select an image file (PNG, JPG, etc.)
5. Click upload

### 2. Create a Level

1. Navigate to the **Level Editor** page
2. Write or modify YAML configuration for your level
3. The editor validates your YAML in real-time
4. Click "Save Level" to store it locally

### 3. Play

1. Go to the home page
2. Choose a saved level or play the sample level
3. Use arrow keys or WASD to move
4. Press Space or W to jump
5. Jump on enemies to defeat them!

## Level YAML Format

```yaml
name: "My Level"
background: "#87CEEB"  # Sky blue
gravity: 300
playerStart:
  x: 50
  y: 300
platforms:
  - x: 0
    y: 450
    width: 800
    height: 50
    type: ground
  - x: 200
    y: 350
    width: 150
    height: 20
    type: floating
enemies:
  - type: "goomba"
    x: 300
    y: 400
    behavior: patrol
    speed: 50
    patrolDistance: 100
boss:
  - type: "bowser"
    x: 700
    y: 350
    health: 5
collectibles:
  - type: coin
    x: 250
    y: 300
    points: 10
winCondition:
  type: reach_end  # or "defeat_boss" or "collect_all"
  x: 750
```

## Game Controls

- **Arrow Keys** or **WASD**: Move left/right
- **Space** or **W** or **↑**: Jump
- Jump on enemies to defeat them
- Avoid touching enemies from the side

## Technologies Used

- **SvelteKit**: Application framework
- **Phaser.js**: Game engine
- **TypeScript**: Type safety
- **Vitest**: Unit testing
- **Playwright**: End-to-end testing
- **js-yaml**: YAML parsing
- **LocalStorage**: Data persistence

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

