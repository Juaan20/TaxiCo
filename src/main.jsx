import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Inter, alojada en el proyecto, como alternativa a la fuente de Apple
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";

import "./styles/global.css";
import App from "./App.jsx";

// Chatbot del curso (servidor-mcp/chat): solo con npm run dev, porque responde con el servidor
// del chat en vuestro ordenador (uv run chat/servidor_chat.py). En la web publicada no se carga.
if (import.meta.env.DEV) {
  import("../servidor-mcp/chat/chatbot.css");
  import("../servidor-mcp/chat/chatbot.js");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
