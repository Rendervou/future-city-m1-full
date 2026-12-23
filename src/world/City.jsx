import { OrbitControls } from "@react-three/drei";
import { useCityStore } from "../store/cityStore.js";
import Building from "./Building.jsx";
import Traffic from "./Traffic.jsx";

function Lot({ id, x, z }) {
  const clickCell = useCityStore((s) => s.clickCell);
  return (
    <mesh position={[x, 0.04, z]} onClick={(e) => { e.stopPropagation(); clickCell(id); }}>
      <boxGeometry args={[1.8, 0.08, 1.8]} />
      <meshStandardMaterial color="#b08d64" />
    </mesh>
  );
}

function Park({ id, x, z }) {
  const clickCell = useCityStore((s) => s.clickCell);
  return (
    <group position={[x, 0, z]} onClick={(e) => { e.stopPropagation(); clickCell(id); }}>
      <mesh position-y={0.05} receiveShadow>
        <boxGeometry args={[2, 0.1, 2]} />
        <meshStandardMaterial color="#3f8f5b" />
      </mesh>
      {[[-0.5, -0.4], [0.5, -0.1], [-0.1, 0.55]].map(([a, b]) => (
        <mesh key={a} position={[a, 0.55, b]} castShadow>
          <coneGeometry args={[0.35, 0.9, 7]} />
          <meshStandardMaterial color="#2c6e49" />
        </mesh>
      ))}
    </group>
  );
}

export default function City() {
  const night = useCityStore((s) => s.night);
  const cells = useCityStore((s) => s.city.cells);
  const clickCell = useCityStore((s) => s.clickCell);
  return (
    <>
      <color attach="background" args={[night ? "#0e1630" : "#f3c9a0"]} />
      <fog attach="fog" args={[night ? "#0e1630" : "#f3c9a0", 45, 80]} />
      <hemisphereLight args={night ? ["#6f86c9", "#101522", 0.9] : ["#fff4e0", "#7a6a55", 1.5]} />
      <directionalLight
        position={[12, 16, 6]}
        intensity={night ? 0.5 : 2}
        color={night ? "#9db4ff" : "#ffd9a8"}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />
      <mesh position-y={-0.3} receiveShadow>
        <boxGeometry args={[25, 0.6, 25]} />
        <meshStandardMaterial color={night ? "#1c2a35" : "#9aa77c"} />
      </mesh>
      <Traffic />
      {/* Central monument */}
      <group onClick={(e) => { e.stopPropagation(); clickCell("0,0"); }}>
        <mesh position-y={0.2} castShadow>
          <boxGeometry args={[0.7, 0.4, 0.7]} />
          <meshStandardMaterial color="#d8d2c4" />
        </mesh>
        <mesh position-y={2.4} castShadow>
          <cylinderGeometry args={[0.1, 0.22, 4.2, 4]} />
          <meshStandardMaterial color="#f5f1e8" />
        </mesh>
        <mesh position-y={4.8}>
          <coneGeometry args={[0.25, 0.65, 8]} />
          <meshStandardMaterial color="#f2b84b" emissive="#f2a20c" emissiveIntensity={0.7} />
        </mesh>
      </group>
      {Object.entries(cells).map(([id, type]) => {
        if (type === "road") return null;
        const [x, z] = id.split(",").map((n) => n * 2.5);
        if (type === "empty") return <Lot key={id} id={id} x={x} z={z} />;
        return type === "park" ? (
          <Park key={id} id={id} x={x} z={z} />
        ) : (
          <Building key={id} id={id} x={x} z={z} type={type} />
        );
      })}
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={14}
        maxDistance={45}
        maxPolarAngle={Math.PI / 2.3}
        target={[0, 1, 0]}
      />
    </>
  );
}