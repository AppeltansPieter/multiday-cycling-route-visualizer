import { useEffect, useRef, useState } from "react";
import {Map, setWorkerUrl} from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

// 1. Configure the maplibre-gl worker for Vite before rendering the component
setWorkerUrl(workerUrl);

function App() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<Map>(null);

  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  useEffect(()=> {
    if (!mapContainer.current ||mapInstance.current) return;

    mapInstance.current = new Map({
          container: mapContainer.current, // container id
          style: 'https://demotiles.maplibre.org/globe.json', // style URL
          center: [0, 0], // starting position [lng, lat]
          zoom: 2 // starting zoom
    });

    return () => {
      mapInstance.current?.remove();
      mapInstance.current = null;
    };

  }, []);

  return (
    <main className="container" style={{ display: "flex", flexDirection: "row", height: "100vh", width: "100vw" }}>
      <div style={{ width: "350px", padding: "20px", overflowY: "auto" }}>
        <h1>Multiday cycle tour planner</h1>

        <p>Click on the Tauri, Vite, and React logos to learn more.</p>

        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            greet();
          }}
        >
          <input
            id="greet-input"
            onChange={(e) => setName(e.currentTarget.value)}
            placeholder="Enter a name..."
          />
          <button type="submit">Greet</button>
        </form>
        <p>{greetMsg}</p>
      </div>
      <div 
        ref={mapContainer} 
        style={{ flex: 1, height: "100%" }} 
      />
    </main>
  );
}

export default App;
