
import { Canvas } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Float,
  OrbitControls
} from '@react-three/drei'
import * as THREE from 'three'

const gold = new THREE.MeshStandardMaterial({
  color: '#d8b45e',
  metalness: 0.96,
  roughness: 0.19
})

const brightGold = new THREE.MeshStandardMaterial({
  color: '#f5d88b',
  metalness: 0.95,
  roughness: 0.16
})

const darkGold = new THREE.MeshStandardMaterial({
  color: '#76501e',
  metalness: 0.9,
  roughness: 0.25
})

const sapphire = new THREE.MeshPhysicalMaterial({
  color: '#0754c7',
  metalness: 0.35,
  roughness: 0.1,
  clearcoat: 1,
  clearcoatRoughness: 0.05
})

const glass = new THREE.MeshPhysicalMaterial({
  color: '#17201c',
  metalness: 0.15,
  roughness: 0.1,
  transmission: 0.35,
  thickness: 0.5,
  transparent: true
})

const wine = new THREE.MeshPhysicalMaterial({
  color: '#430b20',
  metalness: 0.2,
  roughness: 0.2
})

const maskMaterial = new THREE.MeshStandardMaterial({
  color: '#101014',
  metalness: 0.75,
  roughness: 0.23
})

// Сапфировые камни
function SapphireStone({
  position,
  size = 0.07
}: {
  position: [number, number, number]
  size?: number
}) {
  return (
    <group position={position}>
      <mesh material={darkGold}>
        <cylinderGeometry args={[size * 1.25, size * 1.25, size * 0.5, 16]} />
      </mesh>
      <mesh position={[0, size * 0.4, 0]} material={sapphire}>
        <octahedronGeometry args={[size, 1]} />
      </mesh>
    </group>
  )
}

// Буквы AV из сапфирового металла
function SapphireLetters() {
  const letterA = new THREE.Shape()
  letterA.moveTo(-0.2, -0.25)
  letterA.lineTo(-0.035, 0.25)
  letterA.lineTo(0.035, 0.25)
  letterA.lineTo(0.2, -0.25)
  letterA.lineTo(0.11, -0.25)
  letterA.lineTo(0.065, -0.09)
  letterA.lineTo(-0.065, -0.09)
  letterA.lineTo(-0.11, -0.25)
  letterA.closePath()

  const letterV = new THREE.Shape()
  letterV.moveTo(-0.2, 0.25)
  letterV.lineTo(-0.1, 0.25)
  letterV.lineTo(0, -0.12)
  letterV.lineTo(0.1, 0.25)
  letterV.lineTo(0.2, 0.25)
  letterV.lineTo(0.055, -0.25)
  letterV.lineTo(-0.055, -0.25)
  letterV.closePath()

  const settings = {
    depth: 0.045,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.018,
    bevelThickness: 0.018
  }

  return (
    <group position={[0, -0.2, 0.94]}>
      <mesh position={[-0.13, 0, 0]} material={sapphire}>
        <extrudeGeometry args={[letterA, settings]} />
      </mesh>
      <mesh position={[0.24, 0, 0]} material={sapphire}>
        <extrudeGeometry args={[letterV, settings]} />
      </mesh>

      <SapphireStone position={[-0.43, 0.23, 0.02]} size={0.045} />
      <SapphireStone position={[0.51, 0.23, 0.02]} size={0.045} />
    </group>
  )
}

// Королевская золотая корона
function Crown() {
  const points = 11

  return (
    <group>
      {/* Основной обод */}
      <mesh position={[0, -0.37, 0]} material={gold}>
        <cylinderGeometry args={[0.95, 0.9, 0.34, 96, 1, true]} />
      </mesh>

      {/* Нижняя декоративная окантовка */}
      <mesh position={[0, -0.55, 0]} material={darkGold}>
        <torusGeometry args={[0.92, 0.065, 16, 96]} />
      </mesh>

      <mesh position={[0, -0.18, 0]} material={brightGold}>
        <torusGeometry args={[0.95, 0.045, 16, 96]} />
      </mesh>

      {/* Орнамент на ободе */}
      {Array.from({ length: 32 }, (_, i) => {
        const a = (i / 32) * Math.PI * 2

        return (
          <SapphireStone
            key={i}
            position={[
              Math.cos(a) * 0.94,
              -0.37,
              Math.sin(a) * 0.94
            ]}
            size={0.035}
          />
        )
      })}

      {/* Золотые пики */}
      {Array.from({ length: points }, (_, i) => {
        const a = (i / points) * Math.PI * 2
        const r = 0.87

        return (
          <group
            key={i}
            position={[Math.cos(a) * r, -0.13, Math.sin(a) * r]}
            rotation={[0, -a, 0]}
          >
            <mesh position={[0, 0.34, 0]} material={gold}>
              <coneGeometry args={[0.19, 0.76, 5]} />
            </mesh>

            <SapphireStone position={[0, 0.12, 0.08]} size={0.085} />

            <mesh position={[0, 0.7, 0]} material={brightGold}>
              <sphereGeometry args={[0.055, 20, 20]} />
            </mesh>
          </group>
        )
      })}

      {/* Верхний декоративный обод */}
      <mesh position={[0, 0.03, 0]} material={brightGold}>
        <torusGeometry args={[0.49, 0.035, 12, 64]} />
      </mesh>

      <mesh position={[0, 0.1, 0]} material={darkGold}>
        <octahedronGeometry args={[0.15, 1]} />
      </mesh>

      {/* Надпись AV */}
      <SapphireLetters />
    </group>
  )
}

// Бутылка вина внутри короны
function Bottle() {
  return (
    <group
      position={[0, 0.08, 0]}
      rotation={[0.03, 0, -0.25]}
      scale={0.82}
    >
      {/* Корпус бутылки */}
      <mesh position={[0, -0.03, 0]} material={glass}>
        <cylinderGeometry args={[0.23, 0.29, 0.92, 48]} />
      </mesh>

      {/* Вино внутри */}
      <mesh position={[0, -0.22, 0]} material={wine}>
        <cylinderGeometry args={[0.232, 0.235, 0.47, 48]} />
      </mesh>

      {/* Плечи */}
      <mesh position={[0, 0.47, 0]} material={glass}>
        <cylinderGeometry args={[0.12, 0.23, 0.24, 48]} />
      </mesh>

      {/* Горлышко */}
      <mesh position={[0, 0.68, 0]} material={glass}>
        <cylinderGeometry args={[0.105, 0.12, 0.25, 32]} />
      </mesh>

      {/* Золотая фольга */}
      <mesh position={[0, 0.83, 0]} material={brightGold}>
        <cylinderGeometry args={[0.11, 0.11, 0.13, 32]} />
      </mesh>

      {/* Пробка */}
      <mesh position={[0, 0.94, 0]} material={darkGold}>
        <cylinderGeometry args={[0.075, 0.085, 0.1, 24]} />
      </mesh>

      {/* Этикетка */}
      <mesh position={[0, -0.02, 0.245]} material={gold}>
        <boxGeometry args={[0.29, 0.34, 0.025]} />
      </mesh>

      <mesh position={[0, -0.02, 0.261]} material={darkGold}>
        <boxGeometry args={[0.23, 0.27, 0.012]} />
      </mesh>

      <SapphireStone position={[0, -0.02, 0.28]} size={0.065} />
    </group>
  )
}

// Самостоятельная маска шута
function JesterMask() {
  const shape = new THREE.Shape()

  shape.moveTo(-0.72, 0.22)
  shape.quadraticCurveTo(-0.83, 0.65, -0.35, 0.59)
  shape.quadraticCurveTo(0, 0.72, 0.35, 0.59)
  shape.quadraticCurveTo(0.83, 0.65, 0.72, 0.22)
  shape.quadraticCurveTo(0.62, -0.35, 0, -0.55)
  shape.quadraticCurveTo(-0.62, -0.35, -0.72, 0.22)

  const leftEye = new THREE.Path()
  leftEye.absellipse(-0.31, 0.12, 0.19, 0.105, 0, Math.PI * 2, true, 0)
  shape.holes.push(leftEye)

  const rightEye = new THREE.Path()
  rightEye.absellipse(0.31, 0.12, 0.19, 0.105, 0, Math.PI * 2, true, 0)
  shape.holes.push(rightEye)

  return (
    <group position={[1.65, -0.34, 0.1]} rotation={[0, -0.12, 0.04]} scale={0.78}>
      <mesh material={maskMaterial}>
        <extrudeGeometry
          args={[
            shape,
            {
              depth: 0.12,
              bevelEnabled: true,
              bevelSegments: 4,
              bevelSize: 0.04,
              bevelThickness: 0.035
            }
          ]}
        />
      </mesh>

      {/* Левый рожок */}
      <mesh
        position={[-0.68, 0.55, 0]}
        rotation={[0, 0, 0.4]}
        material={gold}
      >
        <coneGeometry args={[0.16, 0.7, 6]} />
      </mesh>

      {/* Правый рожок */}
      <mesh
        position={[0.68, 0.55, 0]}
        rotation={[0, 0, -0.4]}
        material={gold}
      >
        <coneGeometry args={[0.16, 0.7, 6]} />
      </mesh>

      <SapphireStone position={[-0.68, 0.9, 0.02]} size={0.09} />
      <SapphireStone position={[0.68, 0.9, 0.02]} size={0.09} />

      {/* Центральное украшение */}
      <SapphireStone position={[0, -0.25, 0.13]} size={0.08} />

      {/* Золотая окантовка */}
      <mesh position={[0, 0, -0.015]} material={darkGold}>
        <torusGeometry args={[0.56, 0.018, 8, 64]} />
      </mesh>
    </group>
  )
}

function Relic() {
  return (
    <Float
      speed={0.8}
      rotationIntensity={0.04}
      floatIntensity={0.1}
    >
      <group rotation={[0.03, -0.12, 0]} scale={0.94}>
        <Crown />
        <Bottle />
        <JesterMask />
      </group>
    </Float>
  )
}

export default function CrownScene() {
  return (
    <div
      className="crown-scene"
      aria-label="Золотая корона AV с сапфирами, бутылкой вина и отдельной маской шута"
    >
      <Canvas
        camera={{ position: [0.35, 0.65, 5.7], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.8} />

        <directionalLight
          position={[3, 5, 5]}
          intensity={3.5}
          color="#ffe7b0"
        />

        <pointLight
          position={[-3, 1, 3]}
          intensity={2.5}
          color="#3977db"
        />

        <pointLight
          position={[2, 2, -3]}
          intensity={2}
          color="#d5a34b"
        />

        <Relic />

        <ContactShadows
          position={[0, -1.35, 0]}
          opacity={0.35}
          scale={5}
          blur={2.5}
        />

        <Environment preset="city" />

        <OrbitControls
          enablePan={false}
          minDistance={4.5}
          maxDistance={7}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 1.8}
          autoRotate
          autoRotateSpeed={0.35}
        />
      </Canvas>

      <span className="scene-hint">
        DRAG TO ROTATE · AV
      </span>
    </div>
  )
}
