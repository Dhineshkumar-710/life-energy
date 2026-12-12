import React from "react";
import { createRoot } from "react-dom/client";
import "./ui.css";
function App() { return <main><p className="eyebrow">LIFE ENERGY</p><h1>What is your money really costing?</h1><p className="lede">Set up your income and time profile to see purchases in hours of life.</p><section className="card"><h2>Profile scaffold</h2><p>The calculation engine is ready for the profile and conversion forms.</p><button type="button">Set up my profile</button></section></main>; }
createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
