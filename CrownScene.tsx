import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Float, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

const gold = new THREE.MeshStandardMaterial({ color: '#c5a45e', metalness: .92, roughness: .2 })
const darkGold = new THREE.MeshStandardMaterial({ color: '#72552a', metalness: .88, roughness: .28 })
const glass = new THREE.MeshPhysicalMaterial({ color: '#171d19', metalness: .35, roughness: .12, transmission: .12, thickness: .5 })
const ruby = new THREE.MeshPhysicalMaterial({ color: '#8d1828', metalness: .35, roughness: .13, clearcoat: 1 })
const maskMat = new THREE.MeshStandardMaterial({ color: '#17171a', metalness: .65, roughness: .26 })

function Crown() {
  const points = 9
  return <group position={[0, -.05, 0]}>
    <mesh position={[0, -.2, 0]} material={gold}><cylinderGeometry args={[.92, .86, .32, 64, 1, true]} /></mesh>
    <mesh position={[0, -.36, 0]} material={darkGold}><torusGeometry args={[.88, .055, 12, 64]} /></mesh>
    <mesh position={[0, -.02, 0]} material={gold}><torusGeometry args={[.9, .045, 12, 64]} /></mesh>
    {Array.from({ length: points }, (_, i) => { const a = i / points * Math.PI * 2; const r = .83; return <group key={i} position={[Math.cos(a)*r,.12,Math.sin(a)*r]} rotation={[0,-a,0]}>
      <mesh material={gold} position={[0,.24,0]}><coneGeometry args={[.17,.62,4]} /></mesh>
      <mesh material={ruby} position={[0,.02,.025]}><sphereGeometry args={[.105,20,20]} /></mesh>
      <mesh material={gold} position={[0,.02,.12]}><sphereGeometry args={[.12,16,16]} /></mesh>
    </group> })}
    <mesh position={[0,.02,0]} material={darkGold}><torusGeometry args={[.48,.035,10,48]} /></mesh>
    <mesh position={[0,.22,0]} material={ruby}><octahedronGeometry args={[.2,1]} /></mesh>
  </group>
}

function Bottle() {
  return <group position={[.42,.63,.1]} rotation={[0,0,-.72]}>
    <mesh material={glass}><cylinderGeometry args={[.22,.25,.95,40]} /></mesh>
    <mesh position={[0,.57,0]} material={glass}><cylinderGeometry args={[.105,.16,.32,32]} /></mesh>
    <mesh position={[0,.78,0]} material={darkGold}><cylinderGeometry args={[.11,.11,.18,32]} /></mesh>
    <mesh position={[0,.1,.222]} material={gold}><boxGeometry args={[.29,.3,.018]} /></mesh>
    <mesh position={[0,.1,.238]} material={ruby}><boxGeometry args={[.22,.22,.012]} /></mesh>
    <mesh position={[0,.1,.248]} material={gold}><torusGeometry args={[.065,.012,8,24]} /></mesh>
  </group>
}

function JesterMask() {
  const shape = new THREE.Shape()
  shape.moveTo(-.78,.22); shape.quadraticCurveTo(-.85,.65,-.35,.58); shape.quadraticCurveTo(0,.72,.35,.58); shape.quadraticCurveTo(.85,.65,.78,.22); shape.quadraticCurveTo(.66,-.32,0,-.55); shape.quadraticCurveTo(-.66,-.32,-.78,.22)
  const left = new THREE.Path(); left.absellipse(-.34,.13,.2,.11,0,Math.PI*2,true,0); shape.holes.push(left)
  const right = new THREE.Path(); right.absellipse(.34,.13,.2,.11,0,Math.PI*2,true,0); shape.holes.push(right)
  return <group position={[0,-.68,.82]} rotation={[-.08,0,.02]}>
    <mesh material={maskMat}><extrudeGeometry args={[shape,{depth:.1,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.045,bevelThickness:.035}]} /></mesh>
    <mesh position={[-.72,.55,0]} rotation={[0,0,.35]} material={gold}><coneGeometry args={[.18,.68,5]} /></mesh>
    <mesh position={[.72,.55,0]} rotation={[0,0,-.35]} material={gold}><coneGeometry args={[.18,.68,5]} /></mesh>
    <mesh position={[-.72,.88,0]} material={ruby}><sphereGeometry args={[.1,16,16]} /></mesh>
    <mesh position={[.72,.88,0]} material={ruby}><sphereGeometry args={[.1,16,16]} /></mesh>
    <mesh position={[0,-.24,.07]} material={gold}><sphereGeometry args={[.055,16,16]} /></mesh>
  </group>
}

function Relic() {
  return <Float speed={1.1} rotationIntensity={.13} floatIntensity={.18}>
    <group rotation={[.05,-.25,-.04]} scale={1.04}>
      <Crown /><Bottle /><JesterMask />
    </group>
  </Float>
}

export default function CrownScene() {
  return <div className="crown-scene" aria-label="Интерактивная 3D-композиция: золотая корона, наклонённая бутылка и маска шута">
    <Canvas camera={{ position:[0,1.1,4.5], fov:38 }} dpr={[1,1.7]} gl={{ alpha:true, antialias:true }}>
      <ambientLight intensity={1.25}/><directionalLight position={[3,4,5]} intensity={3.2} color="#ffe2a3"/><pointLight position={[-3,1,2]} intensity={2.2} color="#9c7339"/>
      <Relic/><ContactShadows position={[0,-1.55,0]} opacity={.38} scale={4} blur={2.5}/><Environment preset="city"/>
      <OrbitControls enablePan={false} minDistance={3.1} maxDistance={6} minPolarAngle={Math.PI/3.2} maxPolarAngle={Math.PI/1.8} autoRotate autoRotateSpeed={.55}/>
    </Canvas>
    <span className="scene-hint">DRAG TO ROTATE · AV</span>
  </div>
}
