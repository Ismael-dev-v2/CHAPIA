import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Ability } from "@shared/schema";
import { useAbilityAudio } from "@/hooks/use-ability-audio";

interface AbilityViewer3DProps {
  ability: Ability;
  isMuted?: boolean;
}

export function AbilityViewer3D({ ability, isMuted = false }: AbilityViewer3DProps) {
  // Audio for 3D mode
  useAbilityAudio(ability, !isMuted);
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationRef = useRef<number>(0);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const visualEffect = ability.visualEffect as any;
    const color = visualEffect.color || "#a855f7";
    const intensity = parseFloat(visualEffect.intensity) || 0.5;
    const pattern = visualEffect.pattern || "pulse";

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / 300,
      0.1,
      1000
    );
    camera.position.z = 5;

    let renderer: THREE.WebGLRenderer;
    
    try {
      renderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true,
        failIfMajorPerformanceCaveat: false
      });
      
      const gl = renderer.getContext();
      if (!gl) {
        throw new Error("WebGL context is null");
      }
      
      renderer.setSize(mountRef.current.clientWidth, 300);
      renderer.setClearColor(0x000000, 0);
      rendererRef.current = renderer;
      mountRef.current.appendChild(renderer.domElement);
    } catch (error) {
      console.warn("WebGL not available, 3D viewer disabled:", error);
      setWebglError("WebGL no está disponible en este navegador. Por favor usa el modo 2D.");
      return;
    }

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(parseInt(color.replace('#', '0x')), intensity * 2, 100);
    pointLight.position.set(0, 0, 5);
    scene.add(pointLight);

    let mainGeometry: THREE.BufferGeometry;
    
    if (pattern === "pulse") {
      mainGeometry = new THREE.SphereGeometry(1, 32, 32);
    } else if (pattern === "burst") {
      mainGeometry = new THREE.IcosahedronGeometry(1, 0);
    } else if (pattern === "spiral") {
      mainGeometry = new THREE.TorusGeometry(1, 0.3, 16, 100);
    } else if (pattern === "wave") {
      mainGeometry = new THREE.PlaneGeometry(3, 3, 32, 32);
    } else {
      mainGeometry = new THREE.SphereGeometry(1, 32, 32);
    }

    const material = new THREE.MeshPhongMaterial({
      color: parseInt(color.replace('#', '0x')),
      emissive: parseInt(color.replace('#', '0x')),
      emissiveIntensity: intensity * 0.5,
      transparent: true,
      opacity: 0.8,
      shininess: 100,
    });

    const mainMesh = new THREE.Mesh(mainGeometry, material);
    scene.add(mainMesh);

    const particles = new THREE.Group();
    const particleCount = 50;
    const particleGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const particleMaterial = new THREE.MeshBasicMaterial({
      color: parseInt(color.replace('#', '0x')),
      transparent: true,
      opacity: 0.6,
    });

    for (let i = 0; i < particleCount; i++) {
      const particle = new THREE.Mesh(particleGeometry, particleMaterial.clone());
      const radius = 2 + Math.random() * 2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      
      particle.position.x = radius * Math.sin(phi) * Math.cos(theta);
      particle.position.y = radius * Math.sin(phi) * Math.sin(theta);
      particle.position.z = radius * Math.cos(phi);
      
      particle.userData = {
        orbitSpeed: 0.001 + Math.random() * 0.002,
        orbitRadius: radius,
        angle: theta,
      };
      
      particles.add(particle);
    }
    scene.add(particles);

    let time = 0;
    const animate = () => {
      time += 0.01;

      if (pattern === "pulse") {
        const scale = 1 + Math.sin(time * 3) * 0.2;
        mainMesh.scale.set(scale, scale, scale);
        mainMesh.rotation.y += 0.005;
        pointLight.intensity = intensity * 2 + Math.sin(time * 3) * intensity;
      } else if (pattern === "burst") {
        mainMesh.rotation.x += 0.01;
        mainMesh.rotation.y += 0.02;
        const scale = 1 + Math.abs(Math.sin(time * 2)) * 0.3;
        mainMesh.scale.set(scale, scale, scale);
      } else if (pattern === "spiral") {
        mainMesh.rotation.x += 0.01;
        mainMesh.rotation.y += 0.03;
        mainMesh.rotation.z += 0.005;
      } else if (pattern === "wave") {
        mainMesh.rotation.z = Math.sin(time) * 0.2;
        const positions = (mainMesh.geometry as THREE.PlaneGeometry).attributes.position;
        for (let i = 0; i < positions.count; i++) {
          const x = positions.getX(i);
          const y = positions.getY(i);
          positions.setZ(i, Math.sin(x * 2 + time * 2) * Math.cos(y * 2 + time * 2) * 0.3);
        }
        positions.needsUpdate = true;
      }

      particles.children.forEach((particle) => {
        const userData = particle.userData;
        userData.angle += userData.orbitSpeed;
        
        particle.position.x = userData.orbitRadius * Math.cos(userData.angle);
        particle.position.z = userData.orbitRadius * Math.sin(userData.angle);
        particle.position.y += Math.sin(time * 2 + userData.angle) * 0.01;
        
        particle.rotation.y += 0.05;
      });

      particles.rotation.y += 0.002;

      renderer.render(scene, camera);
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      camera.aspect = mountRef.current.clientWidth / 300;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, 300);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationRef.current);
      
      if (mountRef.current && rendererRef.current) {
        mountRef.current.removeChild(rendererRef.current.domElement);
      }
      
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      
      renderer.dispose();
    };
  }, [ability]);

  if (webglError) {
    return (
      <div className="w-full h-[300px] flex items-center justify-center bg-muted/20 border border-border rounded">
        <div className="text-center px-6">
          <p className="text-sm text-muted-foreground">{webglError}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-[300px] relative"
      style={{ background: 'transparent' }}
    />
  );
}
