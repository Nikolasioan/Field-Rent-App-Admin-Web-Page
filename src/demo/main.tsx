import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createMemoryRouter } from "react-router";

import { App } from "@/app/App";
import { routes } from "@/app/router";

import { DemoBanner } from "./DemoBanner";
import { installMockApi } from "./mockApi";

import "@/styles/index.css";

// The clickable preview: the real console, with the API answered from sample data in the browser.
// The address bar of the page hosting it isn't used, so routing stays in memory.
installMockApi();

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root");

createRoot(root).render(
  <StrictMode>
    <App createRouter={() => createMemoryRouter(routes, { initialEntries: ["/login"] })}>
      <DemoBanner />
    </App>
  </StrictMode>,
);
