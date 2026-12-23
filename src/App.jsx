import { Canvas } from "@react-three/fiber";
import City from "./world/City.jsx";
import Dashboard from "./ui/Dashboard.jsx";
import { useCityStore } from "./store/cityStore.js";
import Trends from "./ui/Trends.jsx";   // di bagian import

export default function App() {
  const night = useCityStore((s) => s.night);
  const select = useCityStore((s) => s.select);
  return (
    <main className={night ? "app night" : "app"}>
      <div className="scene">
        <Canvas shadows camera={{ position: [20, 18, 22], fov: 40 }} dpr={[1, 1.5]}
          onPointerMissed={() => select(null)}>
          <City />
        </Canvas>
      </div>
      <Dashboard />
         <Trends />                        {/* tepat di bawah <Dashboard /> */}
    </main>
  );
}
