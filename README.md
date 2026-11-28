# ChunkCraft 🧱

**ChunkCraft** is an **open-source**, lightweight 3D voxel sandbox game inspired by Minecraft, built for the **Web**. Explore a procedurally generated block world, mine resources, and build freely right in your browser—powered by dynamic chunk meshing and frustum culling.

🌐 **[Play in Browser](https://adamprojects26.github.io/ChunkCraft/)**

---

## ✨ Features

* **Open-Source:** Free to inspect, fork, modify, and contribute to on GitHub.
* **Instant Browser Play:** Jump right in with zero downloads or installations required.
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

## 💻 Browser Requirements

* Any modern desktop browser with **WebGL 2.0** support (Chrome, Edge, Firefox, Brave).
* Hardware acceleration enabled for smooth frame rates.

---

## 🤝 Contributing

ChunkCraft is open-source! Feel free to open an issue for bug reports or feature ideas, or submit a pull request if you'd like to contribute.

---

## 📄 License

This project is open-source and licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
