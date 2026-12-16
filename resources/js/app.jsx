import "../css/app.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createInertiaApp } from "@inertiajs/react";
import { UserProvider } from "./components/UserContext";

const appName = import.meta.env.VITE_APP_NAME || "CanteenTC";

createInertiaApp({
  title: (title) => (title ? `${title} - ${appName}` : appName),
  resolve: (name) => {
    const pages = import.meta.glob("./pages/**/*.jsx", { eager: true });
    return pages[`./pages/${name}.jsx`];
  },
  setup({ el, App, props }) {
    const initialUser = props.initialPage?.props?.auth?.user ?? null;

    createRoot(el).render(
      <StrictMode>
        <UserProvider initialUser={initialUser}>
          <App {...props} />
        </UserProvider>
      </StrictMode>
    );
  },
  progress: {
    color: "#30468b",
  },
});
