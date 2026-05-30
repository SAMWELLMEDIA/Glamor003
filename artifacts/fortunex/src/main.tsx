import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import App from "./App";
import WhatsAppButton from "./components/WhatsAppButton";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
root.render(
  <>
    <App />
    {createPortal(<WhatsAppButton />, document.getElementById("whatsapp-root")!)}
  </>
);
