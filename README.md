# 📘 JSON Tree Visualizer

A beautiful and interactive web app built with **React + Vite** to visualize JSON data as a dynamic, collapsible tree.  
Easily upload JSON files, paste raw JSON, or search keys within complex structures.

---

## 🚀 Features

- 📂 **Upload JSON File** — Load and visualize your local JSON files instantly.  
- ✍️ **Paste JSON** — Paste JSON directly into the text area.  
- 🌳 **Interactive Tree** — Visualize JSON as an expandable/collapsible graph.  
- 🔍 **Search Keys or Values** — Quickly find nodes in your JSON structure.  
- 🌗 **Light/Dark Mode** — Seamlessly toggle between themes.  
- 🎮 **Move Canvas** — Navigate using arrow controls (up, down, left, right).  
- ♻️ **Refresh & Clear Options** — Start over or re-render with one click.  
- 📱 **Fully Responsive** — Works smoothly on all screen sizes.

---

## 🛠️ Tech Stack

- ⚛️ **React.js (Vite)**  
- 🎨 **CSS (Custom Styled)**  
- 🧭 **React Flow** for graph visualization  
- 💡 **JavaScript (ES6)**

---

## 📦 Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/json-tree-visualizer.git
cd json-tree-visualizer
npm install
```

---

## ▶️ Run Locally

Start the development server:

```bash
npm run dev
```

Now open the app in your browser at:  
👉 **http://localhost:5173/**

---

## 📤 Build for Production

```bash
npm run build
```

To preview your production build:
```bash
npm run preview
```

---

## 📁 File Upload Support

You can upload any **valid JSON** file — for example:

```json
{
  "name": "Asha",
  "age": 25,
  "skills": ["React", "JavaScript", "Node.js"],
  "address": {
    "city": "Pune",
    "country": "India"
  }
}
```

Invalid JSON (like missing commas or quotes) will show an error message.

---

## 💻 Keyboard / Navigation Controls

| Key | Action |
|-----|--------|
| ⬆️ | Move Up |
| ⬇️ | Move Down |
| ⬅️ | Move Left |
| ➡️ | Move Right |

---

## 🌐 Deployment

You can easily deploy using any of these:
- **Vercel** → `vercel --prod`
- **Netlify** → drag & drop `dist/` folder
- **GitHub Pages** → use `vite-plugin-gh-pages`

---

## 🧠 Author

**Abhijeet Sharma**  
💼 Developer | 💡 Creator of JSON Tree Visualizer

---

## 🪪 License

This project is licensed under the **MIT License** — feel free to modify and use it.
