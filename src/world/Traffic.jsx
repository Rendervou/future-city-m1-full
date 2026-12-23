import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { connectedRoads, getMetrics, neighbors } from "../sim/engine.js";
import { useCityStore } from "../store/cityStore.js";

const COLORS = ["#e5484d", "#f5f1e8", "#f2b84b", "#4aa3df"];
const point = (id) => id.split(",").map((n) => n * 2.5);

function Road({ id, cells }) {
  const [x, z] = point(id);
  return (
    <group position={[x, 0.02, z]}>
      <mesh receiveShadow>
        <boxGeometry args={[2, 0.04, 2]} />
        <meshStandardMaterial color="#2b2f38" />
      </mesh>
      {neighbors(cells, id).map((next) => {
        const [nx, nz] = point(next);
        const dx = Math.sign(nx - x);
        const dz = Math.sign(nz - z);
        return (
          <mesh key={next} position={[dx * 1.125, 0, dz * 1.125]} receiveShadow>
            <boxGeometry args={[dx ? 0.25 : 2, 0.04, dz ? 0.25 : 2]} />
            <meshStandardMaterial color="#2b2f38" />
          </mesh>
        );
      })}
    </group>
  );
}

function Car({ index, cells, network, speed }) {
  const ref = useRef();
  const trip = useRef({ from: null, to: null, t: 0, turns: 0 });
  useFrame((_, delta) => {
    const c = trip.current;
    if (!network.has(c.from) || !network.has(c.to)) {
      const ids = [...network];
      c.from = ids[(index * 7) % ids.length];
      c.to = neighbors(cells, c.from)[0];
      c.t = (index % 5) / 5;
    }
    ref.current.visible = Boolean(c.to);
    if (!c.to) return;
    c.t += (Math.min(delta, 0.1) * speed) / 2.5;
    if (c.t >= 1) {
      const options = neighbors(cells, c.to).filter((id) => id !== c.from);
      const next = options.length ? options[(index + c.turns++) % options.length] : c.from;
      c.from = c.to;
      c.to = next;
      c.t = 0;
    }
    const [ax, az] = point(c.from);
    const [bx, bz] = point(c.to);
    const dx = Math.sign(bx - ax);
    const dz = Math.sign(bz - az);
    // Offset to the left of the direction of travel.
    ref.current.position.set(ax + (bx - ax) * c.t + dz * 0.5, 0.2, az + (bz - az) * c.t - dx * 0.5);
    ref.current.rotation.y = Math.atan2(dx, dz);
  });
  return (
    <mesh ref={ref}>
      <boxGeometry args={[0.35, 0.25, 0.7]} />
      <meshStandardMaterial color={COLORS[index % 4]} emissive={COLORS[index % 4]} emissiveIntensity={0.35} />
    </mesh>
  );
}

export default function Traffic() {
  const city = useCityStore((s) => s.city);
  const running = useCityStore((s) => s.running);
  const { congestion } = getMetrics(city);
  const network = connectedRoads(city.cells);
  // More congestion: more cars, moving more slowly.
  const count = network.size > 1 ? Math.round(6 + congestion * 0.4) : 0;
  const speed = running ? 3 * (1 - congestion / 120) : 0;
  return (
    <>
      {Object.keys(city.cells)
        .filter((id) => city.cells[id] === "road")
        .map((id) => <Road key={id} id={id} cells={city.cells} />)}
      {Array.from({ length: count }, (_, i) => (
        <Car key={i} index={i} cells={city.cells} network={network} speed={speed} />
      ))}
    </>
  );
}