# QuickDash - A Modern Homepage Extension

QuickDash is a modern, fast, and customizable browser homepage replacement. It features a clean, vertical tabbed interface to help you organize your favorite websites, a powerful search bar, and built-in productivity tools. All your data is saved locally in your browser for speed and privacy.

![QuickDash Screenshot](https://storage.googleapis.com/aistudio-hosting/workspace-home/quickdash-screenshot.png)

## ✨ Key Features

- **Vertical Tabbed Interface**: Organize your links into distinct categories. Easily add, rename, pin, and reorder tabs.
- **Drag-and-Drop Management**: Effortlessly reorder your quick links within a tab, or move them between tabs.
- **Deep Customization**:
    - **Themes**: Choose between a sleek dark mode and a clean light mode.
    - **Accent Colors**: Personalize the UI with a color picker and a set of beautiful presets.
    - **Backgrounds**: Set a custom background image to make your homepage truly yours.
    - **Layouts**: Switch between a spacious Grid view and a compact List view for your links.
- **Universal Search Bar**: Quickly search the web with your choice of Google, DuckDuckGo, or Bing. It also intelligently navigates directly to URLs.
- **Built-in Tools Tab**:
    - **To-Do List**: A simple and effective task manager to keep track of your daily goals.
    - **Notes**: A minimalist markdown-enabled notes app to jot down your thoughts.
- **Privacy-Focused**: All your tabs, links, and settings are stored locally in your browser's storage. No data is ever sent to a server.
- **Fully Responsive**: A seamless experience whether you're on a widescreen monitor or a smaller display.
- **Zero Dependencies**: Runs entirely in your browser without needing any external accounts or services.

## 🚀 Installation & Usage

QuickDash is designed to be run as a browser extension that overrides the "New Tab" page.

### Loading the Extension in Chrome/Edge

1.  **Download the Code**: Clone or download the source code of this project to your local machine.
2.  **Open Extensions Page**: Open your browser and navigate to `chrome://extensions` (for Chrome) or `edge://extensions` (for Edge).
3.  **Enable Developer Mode**: In the top-right corner of the extensions page, toggle the "Developer mode" switch on.
4.  **Load Unpacked**: A new set of options will appear. Click on the "Load unpacked" button.
5.  **Select Directory**: In the file selection dialog, navigate to and select the root directory of the QuickDash project.
6.  **Done!**: The extension is now installed. Open a new tab, and you will be greeted with your new QuickDash homepage!

## 💻 Technology Stack

- **Framework**: [React](https://reactjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Drag & Drop**: [React DnD](https://react-dnd.github.io/react-dnd/about)
- **Data Storage**: Browser Local Storage API

## 📂 Project Structure

```
/
├── components/       # Reusable React components (Sidebar, Cards, Modals, etc.)
├── hooks/            # Custom React hooks (e.g., useLocalStorage)
├── icons/            # Static icon assets for the extension
├── App.tsx           # Main application component, manages state and logic
├── index.html        # The entry point HTML file
├── index.tsx         # Renders the React application
├── manifest.json     # Extension configuration file
├── types.ts          # TypeScript type definitions
└── utils.ts          # Utility functions (e.g., favicon fetching)
```

## 🤝 Contributing

Contributions are welcome! If you have ideas for new features, bug fixes, or improvements, feel free to open an issue or submit a pull request.

## 📄 License

This project is open-source and available under the MIT License.
