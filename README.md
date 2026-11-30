# ChunkCraft 🧱

**ChunkCraft** is an **open-source**, lightweight 3D voxel sandbox game inspired by Minecraft, built for the **Web**. Explore a procedurally generated block world, mine resources, and build freely right in your browser—powered by dynamic chunk meshing and frustum culling.

🌐 **[Play in Browser](https://adamprojects26.github.io/ChunkCraft)**

---

## ✨ Features

* **Open-Source:** Free to inspect, fork, modify, and contribute to on GitHub.
* **Instant Browser Play:** Jump right in with zero downloads or installations required.
* **Procedural Voxel Terrain:** Seamless world generation divided into `16 × 16 × 128` chunks using multi-octave noise.
* **Optimized Chunk Meshing:** Only renders exposed block faces and dynamically rebuilds meshes when blocks are modified.
* **Block Building & Mining:** Raycast block targeting with left-click breaking, right-click placement, and a 9-slot hotbar.
* **First-Person Controller:** Smooth WASD movement, sprinting, jumping, AABB collision detection, and a toggleable fly/noclip mode.
* **Debug Overlay (`F3`):** Real-time display of FPS, player coordinates, current chunk position, and active rendered chunks.
* **World Management:** Save worlds locally, download them as `.chunkcraft` files, and import them again from the main menu, Saved Worlds page, or by dropping the file onto the menu.
* **Quit World:** A **Quit World** button in the pause menu and an always-available button in the top-right of the game save your progress and return to Saved Worlds.
* **Hotbar-First Pickups:** Gathered items fill the 9 hotbar slots first, then the main inventory. If both are full, the item stays on the ground until you make room (and ground drops are saved with the world).
* **Cleaner UI:** Primary/secondary/danger button styling, a world name + seed badge, and saved-world seed/date details.
* **Pickaxes & Ore Progression:** Seven craftable pickaxes (wood, stone, copper, iron, redstone, gold, diamond) with matching ore, ingot, and gem drops. Cobblestone, stone bricks, furnaces, coal ore, and metal ores need the right tier; mining by hand is much slower.
* **Working Furnace:** Right-click a placed furnace to open input, fuel, and output slots. Coal, planks, logs, sticks, slabs, and wool fuel it; cook raw meats, metal ores, sand, and cobblestone into useful items. Furnace contents and progress are saved with the world.
* **Passive Animals:** Sheep, cows, and pigs wander through grassy and sandy chunks. They never attack; left-click them for raw meat, leather, and wool.
* **Enhanced Pixel Textures:** A richer 256×256 procedural atlas gives blocks, ores, tools, and items clearer detail while keeping the retro voxel look.
* **Five Languages:** English, Polish, Spanish, German, and French, including the new items, tools, and furnace UI.

---

## 🎮 Controls

| Key / Input | Action |
| :--- | :--- |
| **W A S D** | Move |
| **Space** | Jump / Ascend (in Fly mode) |
| **Left Shift** | Sprint / Descend (in Fly mode) |
| **Mouse** | Look around (Pointer Lock) |
| **Left Click** | Break block / attack passive animals |
| **Right Click** | Place block / open crafting table, chest, or furnace / eat food |
| **1 – 9 / Scroll** | Select hotbar slot |
| **F** | Toggle Fly / Noclip mode |
| **F3** | Toggle Debug HUD |
| **Esc** | Pause / Release mouse cursor |
| **Quit World** | Save and return to Saved Worlds |

---

## 💻 Browser Requirements

* Any modern desktop browser with **WebGL 2.0** support (Chrome, Edge, Firefox, Brave).
* Hardware acceleration enabled for smooth frame rates.

---

## 🤝 Contributing

ChunkCraft is open-source! Feel free to open an issue for bug reports or feature ideas. or submit a pull request if you'd like to contribute.

---

## 📄 License

This project is open-source and licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
