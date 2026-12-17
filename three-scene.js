
import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

// ============================================
// 1. SCENE
// ============================================

const mount = document.getElementById("threeMount");

if (!mount) {
    throw new Error("Three.js mount element not found!");
}

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
camera.position.set(0, 0, 7);

const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;

mount.appendChild(renderer.domElement);


// ============================================
// 2. LIGHTING
// ============================================

scene.add(new THREE.AmbientLight(0xffd99b, 1.5));

const goldLight = new THREE.DirectionalLight(0xffd27d, 5);
goldLight.position.set(-3, 4, 6);
scene.add(goldLight);

const fillLight = new THREE.DirectionalLight(0xffffff, 2.5);
fillLight.position.set(3, -2, 5);
scene.add(fillLight);

const greenLight = new THREE.PointLight(0x00ff55, 0, 8);
greenLight.position.set(0, 0, 2);
scene.add(greenLight);


// ============================================
// 3. MATERIALS
// ============================================

const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xd4a64e,
    metalness: 0.95,
    roughness: 0.22
});

const brightGoldMaterial = new THREE.MeshStandardMaterial({
    color: 0xffdf91,
    metalness: 1,
    roughness: 0.16
});

const darkGoldMaterial = new THREE.MeshStandardMaterial({
    color: 0x76501d,
    metalness: 0.95,
    roughness: 0.3
});

const engravedGoldMaterial = new THREE.MeshStandardMaterial({
    color: 0xa8792e,
    metalness: 0.92,
    roughness: 0.28
});

const greenMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x00e85c,
    metalness: 0.1,
    roughness: 0.12,
    transmission: 0.15,
    thickness: 1,
    emissive: 0x00a52e,
    emissiveIntensity: 1.2,
    clearcoat: 1,
    clearcoatRoughness: 0.08
});


// ============================================
// 4. MAIN PENDANT
// ============================================

const pendant = new THREE.Group();
scene.add(pendant);


// ============================================
// 5. RING CREATION
// ============================================

function createRing(radius, tube, material, scaleY = 1) {

    const geometry = new THREE.TorusGeometry(
        radius,
        tube,
        16,
        120
    );

    const ring = new THREE.Mesh(geometry, material);

    ring.scale.y = scaleY;

    pendant.add(ring);

    return ring;
}

createRing(1.5, 0.11, goldMaterial, 0.65);
createRing(1.38, 0.045, brightGoldMaterial, 0.65);
createRing(1.23, 0.025, darkGoldMaterial, 0.65);
createRing(0.95, 0.035, brightGoldMaterial, 0.7);


// ============================================
// 6. RADIAL ORNAMENTAL STUDS
// ============================================

for (let i = 0; i < 24; i++) {

    const angle = (i / 24) * Math.PI * 2;

    const x = Math.cos(angle) * 1.46;
    const y = Math.sin(angle) * 0.95;

    const stud = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 12, 12),
        brightGoldMaterial
    );

    stud.position.set(x, y, 0.11);
    stud.scale.z = 0.5;

    pendant.add(stud);
}


// ============================================
// 7. ENGRAVED CONCENTRIC DETAILS
// ============================================

function createEngravedCircle(radius, material) {

    const points = [];

    const segments = 180;

    for (let i = 0; i <= segments; i++) {

        const angle = (i / segments) * Math.PI * 2;

        points.push(
            new THREE.Vector3(
                Math.cos(angle) * radius,
                Math.sin(angle) * radius * 0.65,
                0.15
            )
        );
    }

    const geometry = new THREE.BufferGeometry()
        .setFromPoints(points);

    const line = new THREE.Line(
        geometry,
        material
    );

    pendant.add(line);
}

createEngravedCircle(1.42, brightGoldMaterial);
createEngravedCircle(1.32, engravedGoldMaterial);
createEngravedCircle(1.10, brightGoldMaterial);
createEngravedCircle(0.82, engravedGoldMaterial);


// ============================================
// 8. DECORATIVE RADIAL LINES
// ============================================

const lineMaterial = new THREE.LineBasicMaterial({
    color: 0xffd889
});

for (let i = 0; i < 32; i++) {

    const angle = (i / 32) * Math.PI * 2;

    const outerRadius = 1.32;
    const innerRadius = 1.17;

    const points = [
        new THREE.Vector3(
            Math.cos(angle) * innerRadius,
            Math.sin(angle) * innerRadius * 0.65,
            0.17
        ),

        new THREE.Vector3(
            Math.cos(angle) * outerRadius,
            Math.sin(angle) * outerRadius * 0.65,
            0.17
        )
    ];

    const geometry = new THREE.BufferGeometry()
        .setFromPoints(points);

    const line = new THREE.Line(
        geometry,
        lineMaterial
    );

    pendant.add(line);
}


// ============================================
// 9. DECORATIVE GOLDEN LEAF SHAPES
// ============================================

function createLeaf(x, y, rotation) {

    const shape = new THREE.Shape();

    shape.moveTo(0, 0);

    shape.quadraticCurveTo(
        0.13, 0.16,
        0, 0.34
    );

    shape.quadraticCurveTo(
        -0.13, 0.16,
        0, 0
    );

    const geometry = new THREE.ShapeGeometry(shape);

    const leaf = new THREE.Mesh(
        geometry,
        brightGoldMaterial
    );

    leaf.position.set(x, y, 0.2);
    leaf.rotation.z = rotation;

    pendant.add(leaf);
}

for (let i = 0; i < 8; i++) {

    const angle = (i / 8) * Math.PI * 2;

    createLeaf(
        Math.cos(angle) * 1.02,
        Math.sin(angle) * 0.68,
        angle
    );
}


// ============================================
// 10. MECHANICAL EYE LIDS
// ============================================

function createLid(isUpper) {

    const shape = new THREE.Shape();

    if (isUpper) {

        shape.moveTo(-1.38, 0);

        shape.quadraticCurveTo(0, 0.95, 1.38, 0);

        shape.lineTo(0.85, 0.06);

        shape.quadraticCurveTo(0, 0.30, -0.85, 0.06);

    } else {

        shape.moveTo(-1.38, 0);

        shape.quadraticCurveTo(0, -0.95, 1.38, 0);

        shape.lineTo(0.85, -0.06);

        shape.quadraticCurveTo(0, -0.30, -0.85, -0.06);

    }

    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.045,
        bevelThickness: 0.045
    });

    const lid = new THREE.Mesh(
        geometry,
        brightGoldMaterial
    );

    lid.position.z = 0.24;

    pendant.add(lid);

    return lid;
}

const upperLid = createLid(true);
const lowerLid = createLid(false);


// ============================================
// 11. TIME STONE
// ============================================

const stoneGroup = new THREE.Group();
pendant.add(stoneGroup);

const stone = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.48, 2),
    greenMaterial
);

stoneGroup.add(stone);

const stoneCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.25, 1),
    new THREE.MeshBasicMaterial({
        color: 0x9bffb4
    })
);

stoneCore.scale.setScalar(0.65);
stoneGroup.add(stoneCore);

const stoneSetting = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.065, 12, 64),
    brightGoldMaterial
);

stoneSetting.position.z = -0.12;
stoneGroup.add(stoneSetting);

stoneGroup.scale.setScalar(0.001);


// ============================================
// 12. CENTRAL GOLDEN DETAILS
// ============================================

for (let i = 0; i < 8; i++) {

    const angle = (i / 8) * Math.PI * 2;

    const detail = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 12, 12),
        brightGoldMaterial
    );

    detail.position.set(
        Math.cos(angle) * 0.62,
        Math.sin(angle) * 0.62,
        0.3
    );

    pendant.add(detail);
}


// ============================================
// 13. MOUSE INTERACTION
// ============================================

let targetRotationX = 0;
let targetRotationY = 0;

renderer.domElement.addEventListener("pointermove", function(event) {

    const rect = renderer.domElement.getBoundingClientRect();

    const mouseX =
        ((event.clientX - rect.left) / rect.width) * 2 - 1;

    const mouseY =
        ((event.clientY - rect.top) / rect.height) * 2 - 1;

    targetRotationY = mouseX * 0.22;
    targetRotationX = -mouseY * 0.15;

});


// ============================================
// 14. OPENING CONTROL
// ============================================

let eyeOpen = false;
let openingProgress = 0;

window.setEye3DOpen = function(state) {
    eyeOpen = state;
};


// ============================================
// 15. RESPONSIVE CANVAS
// ============================================

function resizeScene() {

    const width = mount.clientWidth;
    const height = mount.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

const resizeObserver = new ResizeObserver(resizeScene);

resizeObserver.observe(mount);

resizeScene();


// ============================================
// 16. ANIMATION
// ============================================

const clock3D = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const elapsed = clock3D.getElapsedTime();

    const targetProgress = eyeOpen ? 1 : 0;

    openingProgress = THREE.MathUtils.lerp(
        openingProgress,
        targetProgress,
        0.045
    );

    upperLid.position.y = openingProgress * 0.78;
    lowerLid.position.y = -openingProgress * 0.78;

    upperLid.rotation.z = -openingProgress * 0.08;
    lowerLid.rotation.z = openingProgress * 0.08;

    const stoneScale = THREE.MathUtils.lerp(
        0.001,
        1,
        openingProgress
    );

    stoneGroup.scale.setScalar(stoneScale);

    greenLight.intensity = openingProgress * 3;

    stone.rotation.y = elapsed * 0.35;
    stone.rotation.x = Math.sin(elapsed * 0.5) * 0.12;

    stoneCore.rotation.y = -elapsed * 0.5;

    pendant.rotation.y = THREE.MathUtils.lerp(
        pendant.rotation.y,
        targetRotationY,
        0.04
    );

    pendant.rotation.x = THREE.MathUtils.lerp(
        pendant.rotation.x,
        targetRotationX,
        0.04
    );

    pendant.position.y = Math.sin(elapsed * 1.2) * 0.045;

    renderer.render(scene, camera);
}

animate();

console.log("THE EYE OF AGAMOTTO - PHASE 7B INITIALIZED");
