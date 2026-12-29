'use client';
import React, { useState, useCallback, useRef } from 'react';
import * as THREE from 'three';
import { GlobeClientLocations, LagosHubConfig } from '@/webContents/aboutPage';
import {
    latLngToVector3,
    computeTargetQuaternion,
    clamp01,
    smoothRange,
    easeInOutCubic,
    buildMergedSphericalLines,
    buildSphericalPolygonGeometry,
    buildGeodesicArcCurve,
    buildSphericalCirclePoints,
} from './globeMath';
import style from '../about.module.css';

const EARTH_VERTEX_SHADER = `
    varying vec2 vUv;
    varying vec3 vNormalWorld;
    varying vec3 vPositionWorld;
    varying vec3 vLocalNormal;

    void main() {
        vUv = uv;
        vLocalNormal = normalize(normal);
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vPositionWorld = worldPos.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
`;

const EARTH_FRAGMENT_SHADER = `
    uniform sampler2D uDayMap;
    uniform sampler2D uNightMap;
    uniform sampler2D uWaterMap;
    uniform sampler2D uTopoMap;
    uniform vec3 uSunDir;
    uniform vec3 uLagosLocal;
    uniform float uZoomProgress;
    uniform float uIsLightTheme;

    varying vec2 vUv;
    varying vec3 vNormalWorld;
    varying vec3 vPositionWorld;
    varying vec3 vLocalNormal;

    void main() {
        vec2 texStep = vec2(1.0 / 2048.0, 1.0 / 1024.0);
        float hL = texture2D(uTopoMap, vUv - vec2(texStep.x, 0.0)).r;
        float hR = texture2D(uTopoMap, vUv + vec2(texStep.x, 0.0)).r;
        float hD = texture2D(uTopoMap, vUv - vec2(0.0, texStep.y)).r;
        float hU = texture2D(uTopoMap, vUv + vec2(0.0, texStep.y)).r;

        vec3 N = normalize(vNormalWorld);
        vec3 upVec = abs(N.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
        vec3 T = normalize(cross(upVec, N));
        vec3 B = normalize(cross(N, T));
        vec3 bumpedN = normalize(N + (T * (hL - hR) + B * (hD - hU)) * 2.5);

        vec3 V = normalize(cameraPosition - vPositionWorld);
        vec3 L = normalize(uSunDir);

        vec3 dayColor = texture2D(uDayMap, vUv).rgb;
        vec3 nightLights = texture2D(uNightMap, vUv).rgb;
        float waterMask = texture2D(uWaterMap, vUv).r;

        dayColor = pow(dayColor, vec3(1.06)) * 1.12;

        float ndotl = dot(bumpedN, L);
        float dayFactor = smoothstep(-0.22, 0.36, ndotl);
        float diffuse = mix(0.20, 1.06, smoothstep(-0.35, 0.85, ndotl));

        // Cool crisp silver-ice ocean specular reflection (zero gold)
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(bumpedN, H), 0.0), 42.0) * waterMask * 0.56 * dayFactor;
        vec3 specColor = vec3(0.86, 0.93, 1.0) * spec;

        // Cool silver-violet night city lights
        float nightMask = 1.0 - smoothstep(-0.18, 0.34, ndotl);
        float twilightBoost = 0.18 * (1.0 - waterMask);
        vec3 coolCity = pow(nightLights, vec3(1.3)) * vec3(0.82, 0.87, 1.0) * (nightMask * 1.65 + twilightBoost);

        vec3 surface = dayColor * diffuse + specColor + coolCity;

        // Cool atmospheric Sky-Ice & Royal Violet (#AC32CB) Fresnel rim glow (no gold)
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.1);
        float sideMix = clamp(N.x * 0.5 + 0.5, 0.0, 1.0);
        vec3 iceRim = vec3(0.42, 0.72, 1.0);
        vec3 purpleRim = vec3(0.675, 0.196, 0.796);
        vec3 rimColor = mix(iceRim, purpleRim, sideMix) * fresnel * (uIsLightTheme > 0.5 ? 0.45 : 0.72);
        surface += rimColor;

        // Deepen contrast into sleek 3D slate-obsidian terrain around Lagos as the 3D map highlights
        float tacticalMix = smoothstep(0.20, 0.48, uZoomProgress);
        if (tacticalMix > 0.001) {
            float lum = dot(dayColor, vec3(0.299, 0.587, 0.114));
            float topo = texture2D(uTopoMap, vUv).r;
            vec3 slateLand = mix(
                vec3(0.035, 0.038, 0.055) + vec3(0.09, 0.10, 0.15) * (lum + topo * 0.5),
                vec3(0.012, 0.018, 0.034),
                waterMask
            );
            float distToLagos = distance(normalize(vLocalNormal), normalize(uLagosLocal));
            float lagosSpot = 1.0 - smoothstep(0.0, 0.15, distToLagos);
            slateLand += vec3(0.09, 0.07, 0.16) * lagosSpot * (1.0 - waterMask * 0.5);
            surface = mix(surface, slateLand + rimColor * 0.85, tacticalMix * 0.90);
        }

        gl_FragColor = vec4(surface, 1.0);
    }
`;

const ATMOSPHERE_VERTEX_SHADER = `
    varying vec3 vNormalWorld;
    varying vec3 vPositionWorld;

    void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vPositionWorld = worldPos.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
`;

const ATMOSPHERE_FRAGMENT_SHADER = `
    uniform float uOpacity;
    varying vec3 vNormalWorld;
    varying vec3 vPositionWorld;

    void main() {
        vec3 V = normalize(cameraPosition - vPositionWorld);
        vec3 N = normalize(vNormalWorld);
        float ndotv = clamp(-dot(N, V), 0.0, 1.0);
        float rim = smoothstep(0.0, 0.42, ndotv) * pow(ndotv * 1.45, 2.2);
        float sideMix = clamp(N.x * 0.5 + 0.5, 0.0, 1.0);
        vec3 iceBlue = vec3(0.42, 0.72, 1.0);
        vec3 violet = vec3(0.68, 0.22, 0.82);
        vec3 col = mix(iceBlue, violet, sideMix);
        gl_FragColor = vec4(col, clamp(rim, 0.0, 1.0) * uOpacity);
    }
`;

const LAGOS_CLOSEUP_LAT = 6.478;
const LAGOS_CLOSEUP_LNG = 3.406;

export default function AboutGlobeCanvas({ scrollYProgress }) {
    const [hoveredCountry, setHoveredCountry] = useState(null);
    const [webglSupported, setWebglSupported] = useState(true);
    const progressRef = useRef(0);
    const hudProgressBarRef = useRef(null);
    const focusQuatRef = useRef(null);

    const mountStageRef = useCallback(
        (stageEl) => {
            if (!stageEl) return;

            const canvas = stageEl.querySelector('canvas');
            if (!canvas) return;

            let renderer;
            try {
                renderer = new THREE.WebGLRenderer({
                    canvas,
                    antialias: true,
                    alpha: true,
                    powerPreference: 'high-performance',
                });
            } catch {
                setWebglSupported(false);
                return;
            }

            const disposables = [];
            const trackGeometry = (g) => {
                if (g) disposables.push(g);
                return g;
            };
            const trackMaterial = (m) => {
                if (m) disposables.push(m);
                return m;
            };
            const trackTexture = (t) => {
                if (t) disposables.push(t);
                return t;
            };

            const prefersReducedMotion =
                typeof window !== 'undefined' &&
                window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

            const colorSchemeMql =
                typeof window !== 'undefined'
                    ? window.matchMedia?.('(prefers-color-scheme: light)')
                    : null;

            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.outputColorSpace = THREE.SRGBColorSpace;

            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(38, 1, 0.005, 50);

            const getBaseCameraZ = (width, height) => {
                const aspect = width / Math.max(height, 1);
                if (aspect < 0.68) return 3.65;
                if (aspect < 0.95) return 3.25;
                return 2.78;
            };

            let baseCameraZ = getBaseCameraZ(
                stageEl.clientWidth || window.innerWidth,
                stageEl.clientHeight || window.innerHeight
            );
            camera.position.set(0, 0, baseCameraZ);

            const globeGroup = new THREE.Group();
            scene.add(globeGroup);

            const initialQuat = computeTargetQuaternion(
                LagosHubConfig.initialView.lat,
                LagosHubConfig.initialView.lng
            );
            const lagosTargetQuat = computeTargetQuaternion(
                LAGOS_CLOSEUP_LAT,
                LAGOS_CLOSEUP_LNG
            );

            const userQuat = initialQuat.clone();
            const zoomOffsetQuat = new THREE.Quaternion();
            const map3DSweepQuat = new THREE.Quaternion();
            const identityQuat = new THREE.Quaternion();
            const workingQuat = new THREE.Quaternion();
            const cameraTarget = new THREE.Vector3(0, 0, 0);
            const axisZ = new THREE.Vector3(0, 0, 1);
            globeGroup.quaternion.copy(userQuat);

            const loader = new THREE.TextureLoader();
            const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
            const loadTex = (url, isColor = false) => {
                const tex = trackTexture(
                    loader.load(url, () => {
                        needsRender = true;
                    })
                );
                tex.anisotropy = maxAniso;
                if (isColor) {
                    tex.colorSpace = THREE.SRGBColorSpace;
                }
                return tex;
            };

            const dayMap = loadTex('/images/globe/earth-blue-marble.webp', true);
            const nightMap = loadTex('/images/globe/earth-night.webp', true);
            const topoMap = loadTex('/images/globe/earth-topology.webp', false);
            const waterMap = loadTex('/images/globe/earth-water.webp', false);
            const cloudsMap = loadTex('/images/globe/earth-clouds.webp', false);

            const lagosLocalVec = latLngToVector3(
                LagosHubConfig.lat,
                LagosHubConfig.lng,
                1
            ).normalize();

            const earthMat = trackMaterial(
                new THREE.ShaderMaterial({
                    vertexShader: EARTH_VERTEX_SHADER,
                    fragmentShader: EARTH_FRAGMENT_SHADER,
                    uniforms: {
                        uDayMap: { value: dayMap },
                        uNightMap: { value: nightMap },
                        uWaterMap: { value: waterMap },
                        uTopoMap: { value: topoMap },
                        uSunDir: {
                            value: new THREE.Vector3(-0.75, 0.42, 0.95).normalize(),
                        },
                        uLagosLocal: { value: lagosLocalVec },
                        uZoomProgress: { value: 0 },
                        uIsLightTheme: {
                            value: colorSchemeMql?.matches ? 1.0 : 0.0,
                        },
                    },
                })
            );

            const earthMesh = new THREE.Mesh(
                trackGeometry(new THREE.SphereGeometry(1, 96, 96)),
                earthMat
            );
            globeGroup.add(earthMesh);

            const cloudsMat = trackMaterial(
                new THREE.MeshBasicMaterial({
                    map: cloudsMap,
                    transparent: true,
                    opacity: 0.28,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                })
            );
            const cloudsMesh = new THREE.Mesh(
                trackGeometry(new THREE.SphereGeometry(1.007, 64, 64)),
                cloudsMat
            );
            globeGroup.add(cloudsMesh);

            const atmosphereMat = trackMaterial(
                new THREE.ShaderMaterial({
                    vertexShader: ATMOSPHERE_VERTEX_SHADER,
                    fragmentShader: ATMOSPHERE_FRAGMENT_SHADER,
                    uniforms: {
                        uOpacity: { value: colorSchemeMql?.matches ? 0.52 : 0.82 },
                    },
                    side: THREE.BackSide,
                    transparent: true,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                })
            );
            const atmosphereMesh = new THREE.Mesh(
                trackGeometry(new THREE.SphereGeometry(1.09, 64, 64)),
                atmosphereMat
            );
            scene.add(atmosphereMesh);

            const countriesGroup = new THREE.Group();
            const arcsGroup = new THREE.Group();
            const beaconsGroup = new THREE.Group();
            const lagosBaseMapGroup = new THREE.Group();
            // Elevated 3D architectural/bridge/reticle group that lifts off the sphere in 3D on scroll
            const lagosElevated3DGroup = new THREE.Group();
            globeGroup.add(
                countriesGroup,
                arcsGroup,
                beaconsGroup,
                lagosBaseMapGroup,
                lagosElevated3DGroup
            );

            const interactiveTargets = [];
            const countryVisualMap = new Map();
            const locationByIso = new Map(
                GlobeClientLocations.map((loc) => [loc.isoA3, loc])
            );

            const pulseRings = [];
            const beaconCoreMats = [];
            const arcMaterials = [];

            for (const loc of GlobeClientLocations) {
                const pos = latLngToVector3(loc.lat, loc.lng, 1.006);
                const normal = pos.clone().normalize();
                const accentColor = new THREE.Color(loc.accent);

                const coreMat = trackMaterial(
                    new THREE.MeshBasicMaterial({
                        color: loc.isHQ ? '#FFFFFF' : loc.accent,
                        transparent: true,
                        opacity: 1,
                    })
                );
                const coreMesh = new THREE.Mesh(
                    trackGeometry(
                        new THREE.SphereGeometry(loc.isHQ ? 0.015 : 0.011, 18, 18)
                    ),
                    coreMat
                );
                coreMesh.position.copy(pos);
                beaconsGroup.add(coreMesh);
                beaconCoreMats.push(coreMat);

                const ringCount = loc.isHQ ? 2 : 1;
                for (let r = 0; r < ringCount; r++) {
                    const ringMat = trackMaterial(
                        new THREE.MeshBasicMaterial({
                            color: accentColor,
                            transparent: true,
                            opacity: loc.isHQ ? 0.85 : 0.65,
                            side: THREE.DoubleSide,
                            blending: THREE.AdditiveBlending,
                            depthWrite: false,
                        })
                    );
                    const ringMesh = new THREE.Mesh(
                        trackGeometry(new THREE.RingGeometry(0.016, 0.023, 36)),
                        ringMat
                    );
                    ringMesh.position.copy(pos);
                    ringMesh.quaternion.setFromUnitVectors(
                        new THREE.Vector3(0, 0, 1),
                        normal
                    );
                    beaconsGroup.add(ringMesh);
                    pulseRings.push({
                        mesh: ringMesh,
                        mat: ringMat,
                        phase: r * 0.5 + (loc.isHQ ? 0 : 0.25),
                        isHQ: loc.isHQ,
                    });
                }

                const hitMesh = new THREE.Mesh(
                    trackGeometry(new THREE.SphereGeometry(0.068, 12, 12)),
                    trackMaterial(
                        new THREE.MeshBasicMaterial({
                            transparent: true,
                            opacity: 0,
                            depthWrite: false,
                        })
                    )
                );
                hitMesh.position.copy(pos);
                hitMesh.userData = { location: loc };
                beaconsGroup.add(hitMesh);
                interactiveTargets.push(hitMesh);

                if (!loc.isHQ) {
                    const curve = buildGeodesicArcCurve(
                        LagosHubConfig.lat,
                        LagosHubConfig.lng,
                        loc.lat,
                        loc.lng,
                        1.004,
                        0.21
                    );

                    const tubeGeom = trackGeometry(
                        new THREE.TubeGeometry(curve, 72, 0.0028, 6, false)
                    );
                    const arcMat = trackMaterial(
                        new THREE.ShaderMaterial({
                            transparent: true,
                            blending: THREE.AdditiveBlending,
                            depthWrite: false,
                            uniforms: {
                                uTime: { value: 0 },
                                uOpacity: { value: 0.9 },
                                uStartColor: { value: new THREE.Color('#F8FAFC') },
                                uEndColor: { value: accentColor },
                            },
                            vertexShader: `
                                varying vec2 vUv;
                                void main() {
                                    vUv = uv;
                                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                                }
                            `,
                            fragmentShader: `
                                uniform float uTime;
                                uniform float uOpacity;
                                uniform vec3 uStartColor;
                                uniform vec3 uEndColor;
                                varying vec2 vUv;

                                void main() {
                                    vec3 baseCol = mix(uStartColor, uEndColor, vUv.x);
                                    float head = fract(uTime * 0.34);
                                    float dist = abs(vUv.x - head);
                                    dist = min(dist, 1.0 - dist);
                                    float pulse = exp(-dist * 14.0);
                                    float alpha = (0.34 + pulse * 0.85) * sin(vUv.x * 3.14159265) * uOpacity;
                                    gl_FragColor = vec4(baseCol + vec3(0.32) * pulse, alpha);
                                }
                            `,
                        })
                    );
                    const arcMesh = new THREE.Mesh(tubeGeom, arcMat);
                    arcsGroup.add(arcMesh);
                    arcMaterials.push(arcMat);
                }
            }

            // Load 6 glowing client countries GeoJSON (NGA, GBR, USA, NLD, QAT, NAM) with cool white/violet/ice accents
            let isDisposed = false;

            fetch('/geo/client-countries.geo.json')
                .then((r) => (r.ok ? r.json() : null))
                .then((geo) => {
                    if (!geo || isDisposed) return;

                    for (const feature of geo.features || []) {
                        const isoA3 = feature.properties?.isoA3;
                        const loc = locationByIso.get(isoA3);
                        if (!loc || !feature.geometry) continue;

                        const accent = new THREE.Color(loc.accent);
                        const polygons =
                            feature.geometry.type === 'Polygon'
                                ? [feature.geometry.coordinates]
                                : feature.geometry.coordinates;

                        const borderRings = [];

                        const fillMat = trackMaterial(
                            new THREE.MeshBasicMaterial({
                                color: accent,
                                transparent: true,
                                opacity: loc.isHQ ? 0.32 : 0.24,
                                side: THREE.DoubleSide,
                                blending: THREE.AdditiveBlending,
                                depthWrite: false,
                            })
                        );

                        for (const poly of polygons) {
                            if (poly[0]) borderRings.push(poly[0]);
                            const polyGeom = trackGeometry(
                                buildSphericalPolygonGeometry(poly, 1.0025)
                            );
                            if (polyGeom) {
                                const mesh = new THREE.Mesh(polyGeom, fillMat);
                                mesh.userData = { location: loc };
                                countriesGroup.add(mesh);
                                interactiveTargets.push(mesh);
                            }
                        }

                        const borderGeom = trackGeometry(
                            buildMergedSphericalLines(borderRings, 1.0042, 0.5)
                        );
                        const borderMat = trackMaterial(
                            new THREE.LineBasicMaterial({
                                color: loc.isHQ ? '#FFFFFF' : loc.accent,
                                transparent: true,
                                opacity: loc.isHQ ? 0.98 : 0.90,
                                blending: THREE.AdditiveBlending,
                                depthWrite: false,
                            })
                        );
                        countriesGroup.add(
                            new THREE.LineSegments(borderGeom, borderMat)
                        );

                        countryVisualMap.set(loc.id, {
                            loc,
                            fillMat,
                            borderMat,
                            baseFillOpacity: loc.isHQ ? 0.32 : 0.24,
                            baseBorderOpacity: loc.isHQ ? 0.98 : 0.90,
                        });
                    }
                    needsRender = true;
                })
                .catch(() => {});

            // Multi-tier 3D Lagos Vector Map (cool silver-white, ice-blue waterways, and violet bridges/elevations)
            const lagosLayerMaterials = [];

            // Stacked 3D holographic elevation rings at stepped altitudes above Lagos
            const radarRadii = [
                { deg: 0.13, color: '#FFFFFF', baseOpacity: 0.9, radius: 1.0065, elevated: true },
                { deg: 0.34, color: '#C166D8', baseOpacity: 0.62, radius: 1.0045, elevated: true },
                { deg: 0.72, color: '#93C5FD', baseOpacity: 0.38, radius: 1.0026, elevated: false },
            ];

            for (const ringCfg of radarRadii) {
                const circleGeom = trackGeometry(
                    buildSphericalCirclePoints(
                        LAGOS_CLOSEUP_LAT,
                        LAGOS_CLOSEUP_LNG,
                        ringCfg.deg,
                        ringCfg.radius,
                        108
                    )
                );
                const circleMat = trackMaterial(
                    new THREE.LineBasicMaterial({
                        color: ringCfg.color,
                        transparent: true,
                        opacity: 0,
                        blending: THREE.AdditiveBlending,
                        depthWrite: false,
                    })
                );
                const targetGrp = ringCfg.elevated
                    ? lagosElevated3DGroup
                    : lagosBaseMapGroup;
                targetGrp.add(new THREE.LineSegments(circleGeom, circleMat));
                lagosLayerMaterials.push({
                    mat: circleMat,
                    maxOpacity: ringCfg.baseOpacity,
                    fadeStart: 0.24,
                    fadeEnd: 0.44,
                });
            }

            // Vertical 3D elevation beacon pillars across key Lagos nodes (Marina, VI, Ikoyi, Ikeja, Lekki, Yaba)
            const lagos3DPillars = [
                [6.4541, 3.3947, 0.016], // Lagos Island / Marina
                [6.4281, 3.4219, 0.014], // Victoria Island
                [6.4549, 3.4346, 0.013], // Ikoyi
                [6.4474, 3.4723, 0.011], // Lekki Phase 1
                [6.5158, 3.3898, 0.012], // Yaba Tech Corridor
                [6.6018, 3.3515, 0.013], // Ikeja
            ];
            const pillarPositions = [];
            for (const [pLat, pLng, pHeight] of lagos3DPillars) {
                const basePt = latLngToVector3(pLat, pLng, 1.0022);
                const topPt = latLngToVector3(pLat, pLng, 1.0022 + pHeight);
                pillarPositions.push(
                    basePt.x,
                    basePt.y,
                    basePt.z,
                    topPt.x,
                    topPt.y,
                    topPt.z
                );
            }
            const pillarGeom = trackGeometry(new THREE.BufferGeometry());
            pillarGeom.setAttribute(
                'position',
                new THREE.Float32BufferAttribute(pillarPositions, 3)
            );
            const pillarMat = trackMaterial(
                new THREE.LineBasicMaterial({
                    color: '#E9D5FF',
                    transparent: true,
                    opacity: 0,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                })
            );
            lagosElevated3DGroup.add(new THREE.LineSegments(pillarGeom, pillarMat));
            lagosLayerMaterials.push({
                mat: pillarMat,
                maxOpacity: 0.88,
                fadeStart: 0.28,
                fadeEnd: 0.48,
            });

            fetch('/geo/lagos-map.geo.json')
                .then((r) => (r.ok ? r.json() : null))
                .then((geo) => {
                    if (!geo || isDisposed) return;

                    const buckets = {
                        context: [],
                        coastline: [],
                        waterway: [],
                        islandRings: [],
                        bridge: [],
                        arterial: [],
                    };

                    for (const feat of geo.features || []) {
                        const layer =
                            feat.properties?.layer ||
                            feat.properties?.role ||
                            'context';
                        const geom = feat.geometry;
                        if (!geom) continue;

                        if (layer === 'island' && geom.type === 'Polygon') {
                            buckets.islandRings.push(geom.coordinates[0]);
                            const islandFillGeom = trackGeometry(
                                buildSphericalPolygonGeometry(
                                    geom.coordinates,
                                    1.0036
                                )
                            );
                            if (islandFillGeom) {
                                const islandFillMat = trackMaterial(
                                    new THREE.MeshBasicMaterial({
                                        color: '#C166D8',
                                        transparent: true,
                                        opacity: 0,
                                        side: THREE.DoubleSide,
                                        blending: THREE.AdditiveBlending,
                                        depthWrite: false,
                                    })
                                );
                                lagosElevated3DGroup.add(
                                    new THREE.Mesh(islandFillGeom, islandFillMat)
                                );
                                lagosLayerMaterials.push({
                                    mat: islandFillMat,
                                    maxOpacity: 0.34,
                                    fadeStart: 0.24,
                                    fadeEnd: 0.44,
                                });
                            }
                        } else if (geom.type === 'LineString') {
                            if (buckets[layer]) {
                                buckets[layer].push(geom.coordinates);
                            } else {
                                buckets.context.push(geom.coordinates);
                            }
                        } else if (geom.type === 'Polygon') {
                            buckets.context.push(geom.coordinates[0]);
                        } else if (geom.type === 'MultiPolygon') {
                            for (const poly of geom.coordinates) {
                                if (poly[0]) buckets.context.push(poly[0]);
                            }
                        }
                    }

                    const addLineLayer = (
                        targetGroup,
                        lines,
                        color,
                        maxOpacity,
                        stepDeg,
                        fadeStart,
                        fadeEnd,
                        radius = 1.0026
                    ) => {
                        if (!lines.length) return;
                        const geom = trackGeometry(
                            buildMergedSphericalLines(lines, radius, stepDeg)
                        );
                        const mat = trackMaterial(
                            new THREE.LineBasicMaterial({
                                color,
                                transparent: true,
                                opacity: 0,
                                blending: THREE.AdditiveBlending,
                                depthWrite: false,
                            })
                        );
                        targetGroup.add(new THREE.LineSegments(geom, mat));
                        lagosLayerMaterials.push({
                            mat,
                            maxOpacity,
                            fadeStart,
                            fadeEnd,
                        });
                    };

                    // Base terrain & cool ice-cyan lagoon waterways
                    addLineLayer(lagosBaseMapGroup, buckets.context, '#64748B', 0.44, 0.45, 0.18, 0.38, 1.0020);
                    addLineLayer(lagosBaseMapGroup, buckets.coastline, '#F8FAFC', 0.98, 0.015, 0.22, 0.42, 1.0026);
                    addLineLayer(lagosBaseMapGroup, buckets.waterway, '#7DD3FC', 0.92, 0.012, 0.24, 0.44, 1.0024);

                    // Elevated 3D islands, arterials, and bridges floating with parallax relief above the lagoon
                    addLineLayer(lagosElevated3DGroup, buckets.islandRings, '#FFFFFF', 1.0, 0.006, 0.26, 0.45, 1.0040);
                    addLineLayer(lagosElevated3DGroup, buckets.arterial, '#CBD5E1', 0.82, 0.012, 0.26, 0.46, 1.0036);
                    addLineLayer(lagosElevated3DGroup, buckets.bridge, '#D599E5', 1.0, 0.005, 0.28, 0.48, 1.0052);

                    needsRender = true;
                })
                .catch(() => {});

            const raycaster = new THREE.Raycaster();
            const pointerNdc = new THREE.Vector2();

            let isDragging = false;
            let dragMoved = false;
            let lastPointerX = 0;
            let lastPointerY = 0;
            let velX = 0;
            let velY = prefersReducedMotion ? 0 : 0.0014;
            let hoveredId = null;
            let isVisible = true;
            let needsRender = true;

            const axisY = new THREE.Vector3(0, 1, 0);
            const axisX = new THREE.Vector3(1, 0, 0);
            const qDeltaYaw = new THREE.Quaternion();
            const qDeltaPitch = new THREE.Quaternion();

            const applyTrackballDelta = (targetQ, dx, dy, sensitivity) => {
                qDeltaYaw.setFromAxisAngle(axisY, dx * sensitivity);
                qDeltaPitch.setFromAxisAngle(axisX, dy * sensitivity);
                targetQ.premultiply(qDeltaYaw).premultiply(qDeltaPitch).normalize();
            };

            const updateRaycast = (clientX, clientY, isTap = false) => {
                const progress = progressRef.current;
                if (progress > 0.26) {
                    if (hoveredId !== null) {
                        hoveredId = null;
                        setHoveredCountry(null);
                    }
                    return;
                }

                const rect = canvas.getBoundingClientRect();
                if (rect.width <= 0 || rect.height <= 0) return;

                pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
                pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

                raycaster.setFromCamera(pointerNdc, camera);

                const earthHits = raycaster.intersectObject(earthMesh, false);
                const maxHitDist =
                    earthHits.length > 0 ? earthHits[0].distance + 0.08 : Infinity;

                const hits = raycaster.intersectObjects(interactiveTargets, false);
                const frontHit = hits.find((h) => h.distance <= maxHitDist);

                if (frontHit && frontHit.object?.userData?.location) {
                    const loc = frontHit.object.userData.location;
                    const x = clientX - rect.left;
                    const y = clientY - rect.top;
                    hoveredId = loc.id;
                    setHoveredCountry({
                        ...loc,
                        x: Math.max(165, Math.min(rect.width - 165, x)),
                        y: Math.max(110, Math.min(rect.height - 110, y)),
                    });
                } else if (!isTap && hoveredId !== null) {
                    hoveredId = null;
                    setHoveredCountry(null);
                } else if (isTap) {
                    hoveredId = null;
                    setHoveredCountry(null);
                }
            };

            const onPointerDown = (e) => {
                if (progressRef.current > 0.70) return;
                isDragging = true;
                dragMoved = false;
                lastPointerX = e.clientX;
                lastPointerY = e.clientY;
                velX = 0;
                velY = 0;
                focusQuatRef.current = null;
                if (canvas.setPointerCapture && e.pointerType === 'mouse') {
                    try {
                        canvas.setPointerCapture(e.pointerId);
                    } catch {}
                }
            };

            const onPointerMove = (e) => {
                if (isDragging) {
                    const dx = e.clientX - lastPointerX;
                    const dy = e.clientY - lastPointerY;
                    if (Math.hypot(dx, dy) > 3) {
                        dragMoved = true;
                    }
                    lastPointerX = e.clientX;
                    lastPointerY = e.clientY;

                    const p = progressRef.current;
                    const zoomSensitivityScale = THREE.MathUtils.lerp(
                        1.0,
                        0.16,
                        smoothRange(p, 0.14, 0.62)
                    );
                    const sensitivity = 0.0052 * zoomSensitivityScale;

                    if (p < 0.16) {
                        applyTrackballDelta(userQuat, dx, dy, sensitivity);
                    } else {
                        applyTrackballDelta(zoomOffsetQuat, dx, dy, sensitivity);
                    }

                    velY = dx * sensitivity;
                    velX = dy * sensitivity;
                    needsRender = true;
                } else if (e.pointerType === 'mouse') {
                    updateRaycast(e.clientX, e.clientY, false);
                }
            };

            const endDrag = (e) => {
                if (!isDragging) return;
                isDragging = false;
                if (!dragMoved && e) {
                    updateRaycast(e.clientX, e.clientY, true);
                }
                if (
                    e &&
                    canvas.releasePointerCapture &&
                    e.pointerType === 'mouse'
                ) {
                    try {
                        canvas.releasePointerCapture(e.pointerId);
                    } catch {}
                }
            };

            const onPointerLeave = () => {
                if (!isDragging && hoveredId !== null) {
                    hoveredId = null;
                    setHoveredCountry(null);
                }
            };

            canvas.addEventListener('pointerdown', onPointerDown);
            window.addEventListener('pointermove', onPointerMove, { passive: true });
            window.addEventListener('pointerup', endDrag, { passive: true });
            canvas.addEventListener('pointercancel', endDrag);
            canvas.addEventListener('pointerleave', onPointerLeave);

            const syncSize = () => {
                const w = stageEl.clientWidth || window.innerWidth;
                const h = stageEl.clientHeight || window.innerHeight;
                if (w <= 0 || h <= 0) return;
                renderer.setSize(w, h, false);
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                baseCameraZ = getBaseCameraZ(w, h);
                needsRender = true;
            };
            syncSize();

            const resizeObserver = new ResizeObserver(syncSize);
            resizeObserver.observe(stageEl);

            const intersectionObserver = new IntersectionObserver(
                (entries) => {
                    isVisible = entries[0]?.isIntersecting ?? true;
                },
                { threshold: 0.01 }
            );
            intersectionObserver.observe(stageEl);

            const onThemeChange = (ev) => {
                earthMat.uniforms.uIsLightTheme.value = ev.matches ? 1.0 : 0.0;
                atmosphereMat.uniforms.uOpacity.value = ev.matches ? 0.52 : 0.82;
                needsRender = true;
            };
            colorSchemeMql?.addEventListener?.('change', onThemeChange);

            const syncDomHud = (p) => {
                const stageAlpha = 1 - smoothRange(p, 0.58, 0.72);
                stageEl.style.opacity = stageAlpha.toFixed(3);
                stageEl.style.visibility = p >= 0.725 ? 'hidden' : 'visible';
                stageEl.style.pointerEvents = p >= 0.70 ? 'none' : 'auto';

                if (hudProgressBarRef.current) {
                    hudProgressBarRef.current.style.transform = `scaleX(${clamp01(p / 0.70).toFixed(3)})`;
                }
                if (p > 0.25 && hoveredId !== null) {
                    hoveredId = null;
                    setHoveredCountry(null);
                }
            };

            let unsubscribeScroll = null;
            if (scrollYProgress) {
                progressRef.current = scrollYProgress.get() || 0;
                syncDomHud(progressRef.current);
                unsubscribeScroll = scrollYProgress.on('change', (latest) => {
                    progressRef.current = latest;
                    syncDomHud(latest);
                    needsRender = true;
                });
            }

            let rafId = 0;
            const clock = new THREE.Clock();

            const tick = () => {
                rafId = requestAnimationFrame(tick);

                const p = progressRef.current;
                if (!isVisible && !needsRender) return;
                if (p >= 0.735 && !needsRender) return;

                const elapsed = clock.getElapsedTime();

                if (!isDragging) {
                    if (p < 0.16 && focusQuatRef.current) {
                        userQuat.slerp(focusQuatRef.current, 0.085);
                        if (userQuat.angleTo(focusQuatRef.current) < 0.004) {
                            userQuat.copy(focusQuatRef.current);
                            focusQuatRef.current = null;
                        }
                    } else if (p < 0.16) {
                        const idleSpin =
                            prefersReducedMotion || hoveredId !== null
                                ? 0
                                : 0.0013 * (1 - smoothRange(p, 0.04, 0.16));
                        velY = velY * 0.93 + idleSpin * 0.07;
                        velX *= 0.92;
                        if (Math.abs(velY) > 1e-5 || Math.abs(velX) > 1e-5) {
                            applyTrackballDelta(userQuat, velY, velX, 1.0);
                        }
                    } else {
                        velY *= 0.91;
                        velX *= 0.91;
                        if (Math.abs(velY) > 1e-5 || Math.abs(velX) > 1e-5) {
                            applyTrackballDelta(zoomOffsetQuat, velY, velX, 1.0);
                        }
                        const relax = smoothRange(p, 0.52, 0.70) * 0.15;
                        if (relax > 0.001) {
                            zoomOffsetQuat.slerp(identityQuat, relax);
                        }
                    }
                }

                // Homing rotation onto Lagos, Nigeria + cinematic 3D map azimuth sweep on scroll
                const homingT = easeInOutCubic(smoothRange(p, 0.08, 0.48));
                if (homingT <= 0.0001) {
                    zoomOffsetQuat.slerp(identityQuat, 0.15);
                }

                // 3D Map Scroll Animation: oblique perspective pitch + gentle orbital heading sweep across Lagos Lagoon
                const map3DTilt = prefersReducedMotion
                    ? 0
                    : easeInOutCubic(smoothRange(p, 0.24, 0.64));
                map3DSweepQuat.setFromAxisAngle(axisZ, -0.22 * map3DTilt);

                workingQuat.copy(userQuat).slerp(lagosTargetQuat, homingT);
                workingQuat.premultiply(map3DSweepQuat);
                workingQuat.premultiply(zoomOffsetQuat).normalize();
                globeGroup.quaternion.copy(workingQuat);

                // Lift elevated 3D Lagos bridges, islands, pillars, and rings radially on scroll for 3D relief parallax
                const reliefScale = 1 + map3DTilt * 0.0065;
                lagosElevated3DGroup.scale.setScalar(reliefScale);

                // Camera zooms in while pitching into an oblique 3D map flyover angle over Lagos
                const zoomApproach = easeInOutCubic(smoothRange(p, 0.06, 0.56));
                const portalDive = Math.pow(smoothRange(p, 0.54, 0.72), 1.5);
                const midZ = 1.145;
                const diveZ = 1.032;
                const currentZ = THREE.MathUtils.lerp(
                    THREE.MathUtils.lerp(baseCameraZ, midZ, zoomApproach),
                    diveZ,
                    portalDive
                );

                camera.position.set(
                    0.035 * map3DTilt,
                    -0.165 * map3DTilt,
                    currentZ
                );
                cameraTarget.set(
                    0,
                    0.028 * map3DTilt,
                    THREE.MathUtils.lerp(0, 0.96, map3DTilt)
                );
                camera.lookAt(cameraTarget);

                earthMat.uniforms.uZoomProgress.value = p;
                cloudsMesh.rotation.y = elapsed * 0.014;
                cloudsMat.opacity = 0.28 * (1 - smoothRange(p, 0.16, 0.42));

                const globalFadeOut = 1 - smoothRange(p, 0.58, 0.72);
                atmosphereMat.uniforms.uOpacity.value =
                    (colorSchemeMql?.matches ? 0.52 : 0.82) *
                    (1 - smoothRange(p, 0.48, 0.70));

                // 1) Fade out pulse rings, beacon dots, and geodesic arcs FIRST as globe grows (0.04 -> 0.24)
                const pulseAndArcFade = 1 - smoothRange(p, 0.04, 0.24);
                beaconsGroup.visible = pulseAndArcFade > 0.002;
                arcsGroup.visible = pulseAndArcFade > 0.002;

                for (const coreMat of beaconCoreMats) {
                    coreMat.opacity = pulseAndArcFade;
                }
                for (const pr of pulseRings) {
                    const cycle = (elapsed * 0.65 + pr.phase) % 1;
                    const scale = 1 + cycle * (pr.isHQ ? 2.6 : 1.9);
                    pr.mesh.scale.setScalar(scale);
                    pr.mat.opacity =
                        (1 - cycle) * (pr.isHQ ? 0.9 : 0.7) * pulseAndArcFade;
                }
                for (const arcMat of arcMaterials) {
                    arcMat.uniforms.uTime.value = elapsed;
                    arcMat.uniforms.uOpacity.value = 0.9 * pulseAndArcFade;
                }

                const macroCountryFade = 1 - smoothRange(p, 0.10, 0.30);
                countriesGroup.visible = macroCountryFade > 0.002;
                for (const [id, vis] of countryVisualMap.entries()) {
                    const isHover = hoveredId === id;
                    vis.fillMat.opacity =
                        (isHover ? vis.baseFillOpacity * 1.9 : vis.baseFillOpacity) *
                        macroCountryFade;
                    vis.borderMat.opacity =
                        (isHover ? 1.0 : vis.baseBorderOpacity) * macroCountryFade;
                }

                // 2) Highlight 3D Lagos vector map (0.22 -> 0.58), then fade out completely by 0.72
                for (const item of lagosLayerMaterials) {
                    const alphaIn = smoothRange(p, item.fadeStart, item.fadeEnd);
                    item.mat.opacity = item.maxOpacity * alphaIn * globalFadeOut;
                }

                renderer.render(scene, camera);
                needsRender = false;
            };

            rafId = requestAnimationFrame(tick);

            return () => {
                isDisposed = true;
                cancelAnimationFrame(rafId);
                unsubscribeScroll?.();
                resizeObserver.disconnect();
                intersectionObserver.disconnect();
                colorSchemeMql?.removeEventListener?.('change', onThemeChange);
                canvas.removeEventListener('pointerdown', onPointerDown);
                window.removeEventListener('pointermove', onPointerMove);
                window.removeEventListener('pointerup', endDrag);
                canvas.removeEventListener('pointercancel', endDrag);
                canvas.removeEventListener('pointerleave', onPointerLeave);

                for (const item of disposables) {
                    item?.dispose?.();
                }
                renderer.dispose();
            };
        },
        [scrollYProgress]
    );

    return (
        <div ref={mountStageRef} className={`${style.globe__stage} drag`}>
            {webglSupported ? (
                <canvas
                    className={style.globe__canvas}
                    aria-label="Interactive 3D Earth showing Adekoye Adewale's client footprint across Nigeria, the United Kingdom, the United States, the Netherlands, Qatar, and Namibia, zooming into a 3D map of Lagos, Nigeria on scroll"
                />
            ) : (
                <div className={style.globe__fallback}>
                    <p>{LagosHubConfig.coordinatesLabel}</p>
                    <p>
                        Nigeria · United Kingdom · United States · Netherlands ·
                        Qatar · Namibia
                    </p>
                </div>
            )}

            {/* Top-left Longitude & Latitude Coordinates */}
            <div className={style.globe__hud__top}>
                <span className={style.globe__hud__dot} />
                <span className={style.globe__hud__eyebrow}>
                    {LagosHubConfig.coordinatesLabel}
                </span>
            </div>

            {/* Interactive Country Floating Glassmorphic Tooltip */}
            {hoveredCountry && (
                <div
                    className={style.globe__tooltip}
                    style={{
                        left: `${hoveredCountry.x}px`,
                        top: `${hoveredCountry.y}px`,
                    }}
                >
                    <div className={style.globe__tooltip__head}>
                        <span
                            className={style.globe__tooltip__dot}
                            style={{ backgroundColor: hoveredCountry.accent }}
                        />
                        <span
                            className={style.globe__tooltip__tag}
                            style={{ color: hoveredCountry.accent }}
                        >
                            {hoveredCountry.tag}
                        </span>
                    </div>
                    <strong className={style.globe__tooltip__country}>
                        {hoveredCountry.country} · {hoveredCountry.city}
                    </strong>
                    <p className={style.globe__tooltip__summary}>
                        {hoveredCountry.summary}
                    </p>
                    <span className={style.globe__tooltip__highlights}>
                        {hoveredCountry.highlights}
                    </span>
                </div>
            )}

            {/* Bottom Corner Minimal HUD: Plain Vertical Country List + Scroll Cue */}
            <div className={style.globe__hud__bottom}>
                <ul className={style.globe__countries__list}>
                    {GlobeClientLocations.map((loc) => (
                        <li key={loc.id}>
                            <button
                                type="button"
                                className={`${style.globe__country__item} ${
                                    hoveredCountry?.id === loc.id
                                        ? style.globe__country__item__active
                                        : ''
                                }`}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    focusQuatRef.current =
                                        computeTargetQuaternion(
                                            loc.lat,
                                            loc.lng
                                        );
                                    setHoveredCountry((prev) =>
                                        prev?.id === loc.id
                                            ? null
                                            : {
                                                  ...loc,
                                                  x: 260,
                                                  y: 190,
                                              }
                                    );
                                }}
                            >
                                {loc.country}
                            </button>
                        </li>
                    ))}
                </ul>

                <div className={style.globe__hud__cue}>
                    <span>DRAG TO ROTATE · SCROLL TO ENTER LAGOS ↓</span>
                    <div className={style.globe__hud__track}>
                        <div
                            ref={hudProgressBarRef}
                            className={style.globe__hud__bar}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
