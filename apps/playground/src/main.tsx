import { createRoot } from "react-dom/client";
import { Button } from "@sm/ui";

const root = createRoot(document.getElementById("root")!);
root.render(
  <div style={{ padding: "2rem", fontFamily: "system-ui" }}>
    <h1>SM Banking UI Playground</h1>
    <Button label="Primary action" />
  </div>
);
