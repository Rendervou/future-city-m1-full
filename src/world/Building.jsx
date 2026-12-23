import { useCityStore } from "../store/cityStore.js";

const WALLS = {
  shophouse: ["#f4d6a0", "#e9a17c", "#a9d3c3"],
  apartment: ["#efe6d8", "#d9b8a0", "#c5d0dc"],
  office: ["#5f9fbd", "#4f7f8f", "#7c8fc4"],
};

function Box({ size, at = [0, 0, 0], color, glow = 0 }) {
  return (
    <mesh position={at} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} emissive="#ffc766" emissiveIntensity={glow} />
    </mesh>
  );
}

// Round or pointed part: radius top, radius bottom, height, sides.
function Round({ args, y, color, turn = 0 }) {
  return (
    <mesh position-y={y} rotation-y={turn} castShadow receiveShadow>
      <cylinderGeometry args={args} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

// Window bands from height `from` to `to`.
function Bands({ from, to, w, d, night }) {
  const count = Math.floor((to - from) / 0.5);
  return Array.from({ length: count }, (_, i) => (
    <Box key={i} size={[w, 0.14, d]} at={[0, from + 0.3 + i * 0.5, 0]}
      color={night ? "#4a3f2a" : "#2f5d73"} glow={night && i % 3 ? 0.9 : 0} />
  ));
}

function Shophouse({ v, wall, night }) {
  const glow = night ? 0.8 : 0;
  if (v === 0) // gabled house with a pyramid roof
    return (
      <>
        <Box size={[1.4, 0.9, 1.4]} at={[0, 0.45, 0]} color={wall} />
        <Box size={[0.9, 0.35, 1.43]} at={[0, 0.4, 0]} color="#4b3a30" glow={glow} />
        <Round args={[0, 1.15, 0.7, 4]} y={1.25} turn={Math.PI / 4} color="#b9573f" />
      </>
    );
  if (v === 1) // tiered joglo roof
    return (
      <>
        <Box size={[1.2, 0.8, 1.2]} at={[0, 0.4, 0]} color={wall} />
        <Box size={[0.5, 0.45, 1.23]} at={[0, 0.25, 0]} color="#6b4226" glow={glow} />
        <Round args={[0.65, 1.2, 0.35, 4]} y={0.97} turn={Math.PI / 4} color="#8a3f2d" />
        <Round args={[0.15, 0.6, 0.6, 4]} y={1.44} turn={Math.PI / 4} color="#a34c36" />
      </>
    );
  // row of three shops with awnings
  return [-0.5, 0, 0.5].map((dx, i) => (
    <group key={dx} position-x={dx}>
      <Box size={[0.47, 1.1 + i * 0.2, 1.2]} at={[0, (1.1 + i * 0.2) / 2, 0]} color={wall === WALLS.shophouse[2] ? WALLS.shophouse[i] : wall} />
      <Box size={[0.47, 0.1, 0.3]} at={[0, 0.6, 0.72]} color={i % 2 ? "#f5f1e8" : "#c93c3c"} />
      <Box size={[0.3, 0.3, 1.23]} at={[0, 0.3, 0]} color="#4b3a30" glow={glow} />
    </group>
  ));
}

function Apartment({ v, wall, night }) {
  if (v === 0) // balconies and a water tank
    return (
      <>
        <Box size={[1.2, 3.8, 1.2]} at={[0, 1.9, 0]} color={wall} />
        <Bands from={0} to={3.8} w={1.23} d={0.8} night={night} />
        {[0.9, 1.7, 2.5, 3.3].map((y) => (
          <Box key={y} size={[0.9, 0.08, 1.5]} at={[0, y, 0]} color="#8b6f5c" />
        ))}
        <Round args={[0.28, 0.28, 0.4, 10]} y={4} color="#e07a3f" />
      </>
    );
  if (v === 1) // twin blocks with a sky bridge
    return (
      <>
        {[[-0.42, 3.9], [0.42, 3.2]].map(([dx, h]) => (
          <group key={dx} position-x={dx}>
            <Box size={[0.6, h, 1.2]} at={[0, h / 2, 0]} color={wall} />
            <Bands from={0} to={h} w={0.62} d={1.23} night={night} />
            <Box size={[0.4, 0.15, 0.8]} at={[0, h + 0.07, 0]} color="#3f8f5b" />
          </group>
        ))}
        <Box size={[0.3, 0.25, 0.5]} at={[0, 2.3, 0]} color="#8b6f5c" />
      </>
    );
  // stepped terraces with rooftop gardens
  return [[1.5, 0, 1.6], [1.15, 1.6, 1.2], [0.8, 2.8, 1]].map(([w, y, h]) => (
    <group key={y}>
      <Box size={[w, h, w]} at={[0, y + h / 2, 0]} color={wall} />
      <Bands from={y} to={y + h} w={w + 0.03} d={w + 0.03} night={night} />
      <Box size={[w * 0.9, 0.1, w * 0.9]} at={[0, y + h + 0.05, 0]} color="#4f9a63" />
    </group>
  ));
}

function Office({ v, wall, night }) {
  if (v === 0) // round glass tower
    return (
      <>
        <Round args={[0.65, 0.65, 4.6, 16]} y={2.3} color={wall} />
        {[0.8, 1.6, 2.4, 3.2, 4].map((y) => (
          <Round key={y} args={[0.68, 0.68, 0.1, 16]} y={y} color={night ? "#ffc766" : "#e8f1f5"} />
        ))}
        <Round args={[0.02, 0.06, 1.2, 6]} y={5.2} color="#dfe6ea" />
      </>
    );
  if (v === 1) // setback tower
    return (
      <>
        <Box size={[1.35, 2, 1.35]} at={[0, 1, 0]} color={wall} />
        <Bands from={0} to={2} w={1.38} d={1.38} night={night} />
        <Box size={[1, 1.8, 1]} at={[0, 2.9, 0]} color={wall} />
        <Bands from={2} to={3.8} w={1.03} d={1.03} night={night} />
        <Box size={[0.65, 1.2, 0.65]} at={[0, 4.4, 0]} color={wall} />
        <Bands from={3.8} to={5} w={0.68} d={0.68} night={night} />
      </>
    );
  // tapered tower with a pointed crown
  return (
    <>
      <Round args={[0.55, 0.95, 4.2, 4]} y={2.1} turn={Math.PI / 4} color={wall} />
      <Round args={[0, 0.55, 0.9, 4]} y={4.65} turn={Math.PI / 4} color="#f2b84b" />
      <Box size={[0.12, 3.8, 1.25]} at={[0, 1.9, 0]} color="#dfe6ea" glow={night ? 0.7 : 0} />
    </>
  );
}

const SHAPES = { shophouse: Shophouse, apartment: Apartment, office: Office };

export default function Building({ id, x, z, type }) {
  const night = useCityStore((s) => s.night);
  const selected = useCityStore((s) => s.selected === id);
  const clickCell = useCityStore((s) => s.clickCell);
  // Variant depends only on the position, so it stays the same after a reload.
  const v = Math.abs(Math.round(x / 2.5) * 2 + Math.round(z / 2.5)) % 3;
  const Shape = SHAPES[type];
  const wall = selected ? "#e5484d" : night ? "#3a4a68" : WALLS[type][v];
  return (
    <group position={[x, 0, z]} onClick={(e) => { e.stopPropagation(); clickCell(id); }}>
      <Shape v={v} wall={wall} night={night} />
    </group>
  );
}