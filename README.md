# m-e-ta
An incremental game about metaprogression

## Project Overview

**m-e-ta** is a satirical roguelike that parodies the metaprogression genre by taking it to an extreme. The game strips away skill-based progression entirely, replacing it with pure metaprogression mechanics. Players invest increasingly absurd amounts of metacurrency to progress through stages, with multiple layers of automation and currency production systems.

## Core Concept

The game is a **parody of roguelikes** where progression is **purely through metaprogression, not skill**. We are taking this concept to an extreme degree, creating a game where the actual gameplay is almost incidental to the currency management and upgrade systems.

## Technical Stack

- **Primary Language**: JavaScript
- **Frontend Framework**: Svelte (for learning purposes)
- **Architecture**: Store-based state management (Svelte stores)

## Game Mechanics

### Core Gameplay Loop

1. **Survivors-like Mini-Game**
   - Player walks right on a small screen
   - Enemies approach from all sides
   - Player shoots the neaarest enemy at a constant rate of fire
   - Each wave, enemies get stronger
   - No skill required - the focus is on stats, not player ability

2. **Run Completion & Rewards**
   - At the end of every run, player receives different types of metacurrency
   - Metacurrency types vary based on performance and stage reached

3. **Metaprogression System**
   - Metacurrency can be spent on upgrades that improve player stats
   - Upgrades allow progression to farther stages
   - Multiple tiers of upgrades unlock over time

4. **Stage Progression**
   - Levels represent a certain ditance walked
   - Every level, the enemies spawned increase in health and damage by a contant
   - After completing ten levels, player progresses to the next stage
   - Once a stage is reached, player can start from that stage
   - Every stage is twice as difficult as the last one ( constant * 2 )
   - Goal is to reach higher and higher stages through investment

5. **Automation & Currency Production**
   - Multiple stages of automation unlock over time
   - Currencies that produce other currencies
   - Idle mechanics where currencies generate passively

## Layout & UI Structure

### Main Layout

- **Central Play Area**: Small game screen placed in the center of the viewport
  - Minimal size, emphasizing that gameplay is secondary
  - Fixed aspect ratio, small footprint

- **Upgrade Panels**: Positioned around the central play area
  - Unlocked over time using metaprogression currency
  - Each panel represents a different upgrade category or currency type
  - Panels appear/disappear based on progression state

### UI Philosophy

- The actual game is small and unobtrusive
- Upgrade panels and currency displays are the primary focus
- Layout emphasizes the metaprogression systems over gameplay

## Central Systems

### 1. Save/Load System with Central Store

**Purpose**: Persist all game state across sessions

**Requirements**:
- Central store that manages all game state
- Automatic save on state changes
- Load on game initialization
- Export/import functionality for save data
- Version management for save compatibility

**Store Structure**:
- Single source of truth for all game data
- Serializable state that can be saved to localStorage or exported

### 2. Inventory System

**Purpose**: Track all currencies and purchased upgrades

**Requirements**:
- Track multiple currency types
- Track all purchased upgrades and their levels
- Track unlock states for panels and features
- Provide easy access for other systems to query currency amounts and upgrade levels

**Store Structure**:
- Currency amounts indexed by currency type
- Upgrade levels indexed by upgrade ID
- Unlock states for progression gates

### 3. Run State Store

**Purpose**: Track the progress of the current run

**Requirements**:
- Current wave/level number
- Current stage number
- Player stats for the current run (derived from base stats + upgrades)
- Enemy spawn state
- Run completion status
- Reset on new run start

**Store Structure**:
- Ephemeral state that resets between runs
- Derived values from inventory store
- Gameplay-specific state (enemy positions, projectiles, etc.)

## Project Stages

### Stage 1: Foundation & Core Systems
**Goal**: Set up the basic architecture and core systems

- [ ] Project setup (Svelte, build tools, project structure)
- [ ] Central store architecture (Svelte stores)
- [ ] Save/load system implementation
- [ ] Basic inventory store (currencies, upgrades)
- [ ] Run state store structure
- [ ] Basic UI layout (central play area, placeholder panels)

### Stage 2: Minimal Gameplay
**Goal**: Create the basic survivors-like mini-game

- [ ] Player movement (walk right)
- [ ] Basic enemy spawning (approach from all sides)
- [ ] Player shooting (constant rate of fire)
- [ ] Collision detection (bullets vs enemies)
- [ ] Wave system (enemies get stronger each wave)
- [ ] Basic run completion detection

### Stage 3: Metaprogression Foundation
**Goal**: Implement the core metaprogression loop

- [ ] Currency reward system (on run completion)
- [ ] Basic upgrade system (spend currency to improve stats)
- [ ] Upgrade application to player stats
- [ ] Stage progression system (5 levels = next stage)
- [ ] Stage unlock/selection system

### Stage 4: Upgrade Panels & UI
**Goal**: Build the upgrade interface around the game

- [ ] Upgrade panel system (unlockable panels)
- [ ] Currency display components
- [ ] Upgrade purchase UI
- [ ] Panel unlock mechanics
- [ ] Layout system for panels around play area

### Stage 5: Multiple Currencies & Automation
**Goal**: Add complexity through currency layers

- [ ] Multiple currency types
- [ ] Currency conversion systems
- [ ] First level of automation (currencies produce currencies)
- [ ] Automation unlock system
- [ ] Passive generation systems

### Stage 6: Advanced Automation & Scaling
**Goal**: Take metaprogression to the extreme

- [ ] Multiple automation tiers
- [ ] Currency production chains (A produces B produces C)
- [ ] Exponential scaling systems
- [ ] Prestige-like mechanics (if desired)
- [ ] Balancing and progression tuning

### Stage 7: Polish & Satire
**Goal**: Refine the parody elements

- [ ] UI polish emphasizing the absurdity
- [ ] Tutorial/onboarding that highlights the parody
- [ ] Achievement system (optional, satirical)
- [ ] Final balancing pass
- [ ] Documentation and comments

## Coding Guidelines

### Core Principles

1. **Simplicity First**
   - Prefer simple, readable code over clever optimizations
   - Use clear variable and function names
   - Avoid premature abstraction
   - Keep functions small and focused

2. **Store-Based Architecture**
   - Abstract as much logic as possible to stores
   - Stores are the single source of truth
   - Components should be mostly presentational
   - Business logic lives in stores, not components

3. **Separation of Concerns**
   - Game logic in stores
   - UI logic in components
   - Data persistence separate from state management
   - Clear boundaries between systems

### Store Guidelines

**Store Structure**:
- Use Svelte stores (writable, readable, derived) for state management
- Create focused stores for each major system:
  - `inventoryStore.js` - All currencies and upgrades
  - `runStore.js` - Current run state
  - `settingsStore.js` - User preferences
  - `saveStore.js` - Save/load operations

**Store Patterns**:
- Expose clear, simple APIs from stores
- Use derived stores for computed values
- Keep stores independent where possible
- Use store composition for complex state

**Example Store Pattern**:
```javascript
// Store exports: state, actions, derived values
// Components import and use, don't modify directly
// All mutations go through store actions
```

### Component Guidelines

**Component Philosophy**:
- Components should be thin and presentational
- Components read from stores, call store actions
- Avoid business logic in components
- Keep components focused on rendering

**Component Structure**:
- Small, focused components
- Props for configuration, stores for state
- Minimal component-local state
- Reusable components where possible

### Code Organization

**File Structure**:
```
src/
  stores/          # All store files
    inventory.js
    run.js
    save.js
  components/      # Svelte components
    Game/
    Upgrades/
    UI/
  lib/             # Utility functions
  game/            # Game logic (if not in stores)
```

**Naming Conventions**:
- Stores: `*Store.js` or `*store.js`
- Components: PascalCase (e.g., `UpgradePanel.svelte`)
- Functions: camelCase
- Constants: UPPER_SNAKE_CASE

### Abstraction Guidelines

**When to Abstract**:
- When logic is reused in multiple places
- When logic is complex enough to benefit from separation
- When testing would be easier with abstraction
- When it improves readability

**Where to Abstract**:
- Complex calculations → store methods or utility functions
- Game rules → store actions
- Data transformations → derived stores or utilities
- UI logic → component methods (keep minimal)

**What NOT to Abstract**:
- Simple, one-off operations
- Trivial calculations
- Code that's only used once
- Premature optimization

### State Management Rules

1. **Single Source of Truth**
   - Each piece of state lives in exactly one store
   - Derived state uses derived stores
   - No duplicate state across stores

2. **Immutable Updates**
   - Use immutable patterns for store updates
   - Create new objects/arrays rather than mutating
   - Helps with reactivity and debugging

3. **Store Communication**
   - Stores can read from other stores (derived stores)
   - Avoid circular dependencies
   - Use clear, documented interfaces

4. **Persistence**
   - Save store handles all persistence
   - Other stores don't directly interact with localStorage
   - Save operations should be automatic and transparent

### Testing Philosophy

- Test stores (business logic) thoroughly
- Test critical calculations
- Components can be tested minimally (mostly integration)
- Focus testing effort on stores and game logic

### Documentation

- Document store APIs (what they do, how to use)
- Comment complex logic
- Keep README updated with architecture decisions
- Use clear variable names as documentation

## Development Philosophy

This project is a **learning exercise** for Svelte and a **satirical take** on metaprogression games. The code should be:

- **Readable**: Easy for others (and future you) to understand
- **Maintainable**: Easy to modify and extend
- **Simple**: Avoid unnecessary complexity
- **Store-Centric**: Logic in stores, UI in components

The goal is to create a functional, amusing game while learning Svelte and demonstrating clean architecture patterns.
