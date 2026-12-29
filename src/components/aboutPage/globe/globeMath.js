import * as THREE from 'three';

const DEG2RAD = Math.PI / 180;

/**
 * Converts geographic latitude/longitude (degrees) into a 3D Cartesian point
 * aligned with Three.js SphereGeometry equirectangular UV projection.
 */
export function latLngToVector3(lat, lng, radius = 1) {
    const latRad = lat * DEG2RAD;
    const lngRad = lng * DEG2RAD;
    const cosLat = Math.cos(latRad);

    const x = radius * cosLat * Math.cos(lngRad);
    const y = radius * Math.sin(latRad);
    const z = -radius * cosLat * Math.sin(lngRad);

    return new THREE.Vector3(x, y, z);
}

/**
 * Computes the exact globe rotation quaternion that places (lat, lng)
 * dead-center facing the +Z camera axis with North (+Y) pointing upright.
 */
export function computeTargetQuaternion(lat, lng) {
    const latRad = lat * DEG2RAD;
    const lngRad = lng * DEG2RAD;

    const qY = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        -Math.PI / 2 - lngRad
    );
    const qX = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(1, 0, 0),
        latRad
    );

    return new THREE.Quaternion().multiplyQuaternions(qX, qY).normalize();
}

export function clamp01(v) {
    return Math.max(0, Math.min(1, v));
}

export function smoothRange(value, edge0, edge1) {
    const t = clamp01((value - edge0) / Math.max(edge1 - edge0, 0.0001));
    return t * t * (3 - 2 * t);
}

export function easeInOutCubic(t) {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Subdivides a [lng, lat] polyline/ring along the sphere so long segments
 * hug the curvature cleanly without cutting chord tunnels inside the Earth.
 */
export function densifyRingPoints(coords, radius, maxStepDeg = 1.1) {
    const points = [];
    if (!coords || coords.length < 2) return points;

    for (let i = 0; i < coords.length - 1; i++) {
        const [lng0, lat0] = coords[i];
        const [lng1, lat1] = coords[i + 1];
        const dLng = lng1 - lng0;
        const dLat = lat1 - lat0;
        const dist = Math.hypot(dLng, dLat);
        const steps = Math.max(1, Math.ceil(dist / maxStepDeg));

        for (let s = 0; s < steps; s++) {
            const f = s / steps;
            points.push(
                latLngToVector3(lat0 + dLat * f, lng0 + dLng * f, radius)
            );
        }
    }

    const last = coords[coords.length - 1];
    points.push(latLngToVector3(last[1], last[0], radius));
    return points;
}

/**
 * Builds a single merged LineSegments BufferGeometry from an array of coordinate rings/lines.
 */
export function buildMergedSphericalLines(lineArrays, radius, maxStepDeg = 0.9) {
    const positions = [];

    for (const coords of lineArrays) {
        const pts = densifyRingPoints(coords, radius, maxStepDeg);
        for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i];
            const b = pts[i + 1];
            positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
    );
    return geometry;
}

/**
 * Triangulates a 2D [lng, lat] polygon (outer ring + optional holes) using Three.js ShapeUtils
 * with subtle interior subdivision if large, then projects each vertex onto the 3D sphere.
 */
export function buildSphericalPolygonGeometry(polygonRings, radius) {
    if (!polygonRings || !polygonRings[0] || polygonRings[0].length < 4) {
        return null;
    }

    const cleanRing = (ring) => {
        const out = [];
        for (let i = 0; i < ring.length; i++) {
            const [lng, lat] = ring[i];
            if (
                out.length > 0 &&
                Math.abs(out[out.length - 1].x - lng) < 1e-6 &&
                Math.abs(out[out.length - 1].y - lat) < 1e-6
            ) {
                continue;
            }
            out.push(new THREE.Vector2(lng, lat));
        }
        if (
            out.length > 2 &&
            Math.abs(out[0].x - out[out.length - 1].x) < 1e-6 &&
            Math.abs(out[0].y - out[out.length - 1].y) < 1e-6
        ) {
            out.pop();
        }
        return out;
    };

    const contour = cleanRing(polygonRings[0]);
    if (contour.length < 3) return null;

    const holes = polygonRings
        .slice(1)
        .map(cleanRing)
        .filter((h) => h.length >= 3);

    const faces = THREE.ShapeUtils.triangulateShape(contour, holes);
    const all2D = [...contour];
    for (const h of holes) {
        all2D.push(...h);
    }

    // Subdivide large triangles in (lng, lat) space so large countries like USA curve smoothly over the sphere
    const positions = [];
    const normals = [];

    const emitTriangle = (a, b, c, depth = 0) => {
        const maxEdge = Math.max(
            Math.hypot(a.x - b.x, a.y - b.y),
            Math.hypot(b.x - c.x, b.y - c.y),
            Math.hypot(c.x - a.x, c.y - a.y)
        );

        if (maxEdge > 3.5 && depth < 4) {
            const ab = new THREE.Vector2((a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
            const bc = new THREE.Vector2((b.x + c.x) * 0.5, (b.y + c.y) * 0.5);
            const ca = new THREE.Vector2((c.x + a.x) * 0.5, (c.y + a.y) * 0.5);
            emitTriangle(a, ab, ca, depth + 1);
            emitTriangle(ab, b, bc, depth + 1);
            emitTriangle(ca, bc, c, depth + 1);
            emitTriangle(ab, bc, ca, depth + 1);
            return;
        }

        const va = latLngToVector3(a.y, a.x, radius);
        const vb = latLngToVector3(b.y, b.x, radius);
        const vc = latLngToVector3(c.y, c.x, radius);

        // Ensure outward counter-clockwise winding relative to sphere normal
        const e1 = new THREE.Vector3().subVectors(vb, va);
        const e2 = new THREE.Vector3().subVectors(vc, va);
        const cross = new THREE.Vector3().crossVectors(e1, e2);

        if (cross.dot(va) < 0) {
            positions.push(va.x, va.y, va.z, vc.x, vc.y, vc.z, vb.x, vb.y, vb.z);
            const na = va.clone().normalize();
            const nc = vc.clone().normalize();
            const nb = vb.clone().normalize();
            normals.push(na.x, na.y, na.z, nc.x, nc.y, nc.z, nb.x, nb.y, nb.z);
        } else {
            positions.push(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
            const na = va.clone().normalize();
            const nb = vb.clone().normalize();
            const nc = vc.clone().normalize();
            normals.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z);
        }
    };

    for (const [i0, i1, i2] of faces) {
        emitTriangle(all2D[i0], all2D[i1], all2D[i2], 0);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    return geom;
}

/**
 * Builds a smooth elevated 3D geodesic curve between two (lat, lng) endpoints.
 */
export function buildGeodesicArcCurve(startLat, startLng, endLat, endLng, radius = 1, peakLift = 0.22) {
    const vStart = latLngToVector3(startLat, startLng, 1).normalize();
    const vEnd = latLngToVector3(endLat, endLng, 1).normalize();
    const angle = vStart.angleTo(vEnd);
    const segments = 72;
    const points = [];

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        // Spherical linear interpolation of unit vectors
        const sinTotal = Math.sin(angle);
        let dir;
        if (sinTotal < 1e-5) {
            dir = vStart.clone().lerp(vEnd, t).normalize();
        } else {
            const w0 = Math.sin((1 - t) * angle) / sinTotal;
            const w1 = Math.sin(t * angle) / sinTotal;
            dir = vStart
                .clone()
                .multiplyScalar(w0)
                .add(vEnd.clone().multiplyScalar(w1))
                .normalize();
        }
        const arch = Math.sin(Math.PI * t) * peakLift * Math.min(1.3, angle / 1.1);
        points.push(dir.multiplyScalar(radius + arch));
    }

    return new THREE.CatmullRomCurve3(points);
}

/**
 * Builds a concentric radar circle projected onto the sphere around (centerLat, centerLng).
 */
export function buildSphericalCirclePoints(centerLat, centerLng, angularRadiusDeg, sphereRadius, segments = 96) {
    const centerNormal = latLngToVector3(centerLat, centerLng, 1).normalize();
    const upRef = Math.abs(centerNormal.y) > 0.9
        ? new THREE.Vector3(1, 0, 0)
        : new THREE.Vector3(0, 1, 0);
    const tangentU = new THREE.Vector3().crossVectors(upRef, centerNormal).normalize();
    const tangentV = new THREE.Vector3().crossVectors(centerNormal, tangentU).normalize();

    const angRad = angularRadiusDeg * DEG2RAD;
    const cosA = Math.cos(angRad);
    const sinA = Math.sin(angRad);
    const positions = [];

    for (let i = 0; i < segments; i++) {
        const theta0 = (i / segments) * Math.PI * 2;
        const theta1 = ((i + 1) / segments) * Math.PI * 2;

        const p0 = centerNormal
            .clone()
            .multiplyScalar(cosA)
            .addScaledVector(tangentU, sinA * Math.cos(theta0))
            .addScaledVector(tangentV, sinA * Math.sin(theta0))
            .normalize()
            .multiplyScalar(sphereRadius);

        const p1 = centerNormal
            .clone()
            .multiplyScalar(cosA)
            .addScaledVector(tangentU, sinA * Math.cos(theta1))
            .addScaledVector(tangentV, sinA * Math.sin(theta1))
            .normalize()
            .multiplyScalar(sphereRadius);

        positions.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geom;
}
