# ChunkCraft 🧱

**ChunkCraft** is a lightweight 3D voxel sandbox game inspired by Minecraft, built for both **Web browsers** and **Windows**. Explore a procedurally generated block world, mine resources, and build freely—powered by dynamic chunk meshing and frustum culling.

🌐 **[Play in Browser](https://adamprojects26.github.io/ChunkCraft/)** • 🪟 **[Download for Windows](https://github.com)**

---

## ✨ Features

* **Cross-Platform (Web & Windows):** Play instantly in any modern WebGL2-capable browser or download the standalone native Windows build for maximum performance.
* **Procedural Voxel Terrain:** Seamless world generation divided into `16 × 16 × 128` chunks using multi-octave noise.
* **Optimized Chunk Meshing:** Only renders exposed block faces and dynamically rebuilds meshes when blocks are modified.
* **Block Building & Mining:** Raycast block targeting with left-click breaking, right-click placement, and a 9-slot hotbar.
* **First-Person Controller:** Smooth WASD movement, sprinting, jumping, AABB collision detection, and a toggleable fly/noclip mode.
* **Debug Overlay (`F3`):** Real-time display of FPS, player coordinates, current chunk position, and active rendered chunks.

---

## 🎮 Controls

| Key / Input | Action |
| :--- | :--- |
| **W A S D** | Move |
| **Space** | Jump / Ascend (in Fly mode) |
| **Left Shift** | Sprint / Descend (in Fly mode) |
| **Mouse** | Look around (Pointer Lock) |
| **Left Click** | Break block |
| **Right Click** | Place block |
| **1 – 9 / Scroll** | Select hotbar slot |
| **F** | Toggle Fly / Noclip mode |
| **F3** | Toggle Debug HUD |
| **Esc** | Pause / Release mouse cursor |

---

## 💻 Platforms & Requirements

### 🌐 Web
* Any modern desktop browser with **WebGL 2.0** support (Chrome, Edge, Firefox, Brave).
* Hardware acceleration enabled.

### 🪟 Windows
* **OS:** Windows 10 or Windows 11 (64-bit)
* **Graphics:** DirectX 11 / OpenGL 3.3+ compatible GPU
* **Installation:** Download `ChunkCraft-Windows-x64.zip` from the [Releases](https://github.com) page, extract it, and run `ChunkCraft.exe`.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
