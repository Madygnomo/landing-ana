const THREE = AFRAME.THREE

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = `
uniform sampler2D tDiffuse;
uniform vec2 resolution;
uniform float gridSize;
uniform float pixelSizeRatio;
uniform float grayscaleOnly;
uniform float time;

varying vec2 vUv;

bool getValue(float brightness, vec2 pos) {
  if (brightness > 16.0 / 17.0) return false;
  if (brightness < 1.0 / 17.0) return true;

  vec2 pixel = floor(mod(pos.xy / gridSize, 4.0));
  int x = int(pixel.x);
  int y = int(pixel.y);

  if (x == 0) {
    if (y == 0) return brightness < 16.0 / 17.0;
    if (y == 1) return brightness < 5.0 / 17.0;
    if (y == 2) return brightness < 13.0 / 17.0;
    return brightness < 1.0 / 17.0;
  }
  else if (x == 1) {
    if (y == 0) return brightness < 8.0 / 17.0;
    if (y == 1) return brightness < 12.0 / 17.0;
    if (y == 2) return brightness < 4.0 / 17.0;
    return brightness < 9.0 / 17.0;
  }
  else if (x == 2) {
    if (y == 0) return brightness < 14.0 / 17.0;
    if (y == 1) return brightness < 2.0 / 17.0;
    if (y == 2) return brightness < 15.0 / 17.0;
    return brightness < 3.0 / 17.0;
  }
  else {
    if (y == 0) return brightness < 6.0 / 17.0;
    if (y == 1) return brightness < 10.0 / 17.0;
    if (y == 2) return brightness < 7.0 / 17.0;
    return brightness < 11.0 / 17.0;
  }
}

void main() {
  vec2 fragCoord = vUv * resolution;
  vec3 baseColor;

  float pixelSize = gridSize * pixelSizeRatio;
  vec2 pixelatedUV = floor(fragCoord / pixelSize) * pixelSize / resolution;
  baseColor = texture2D(tDiffuse, pixelatedUV).rgb;

  float luminance = dot(baseColor, vec3(1.0, 1.0, 1.0));

  if (grayscaleOnly > 0.0) {
    baseColor = vec3(luminance);
  }

  bool dithered = getValue(luminance, fragCoord);
  vec3 ditherColor = dithered ? vec3(0.0) : baseColor;

  vec2 currentPixel = floor(fragCoord / pixelSize);
  vec2 originalPixel = floor(vUv * resolution / pixelSize);

  baseColor = (currentPixel == originalPixel) ? ditherColor : baseColor;

  gl_FragColor = vec4(baseColor, 1.0);
}
`

export class DitheringPass {
  constructor(options = {}) {
    this.uniforms = {
      tDiffuse: { value: null },
      resolution: { value: new THREE.Vector2(1, 1) },
      gridSize: { value: options.gridSize ?? 3 },
      pixelSizeRatio: { value: options.pixelSizeRatio ?? 1 },
      grayscaleOnly: { value: options.grayscaleOnly ? 1 : 0 },
      time: { value: 0 },
    }

    this.material = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader,
      fragmentShader,
      depthWrite: false,
      depthTest: false,
    })

    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.scene = new THREE.Scene()

    const geometry = new THREE.PlaneGeometry(2, 2)
    this.mesh = new THREE.Mesh(geometry, this.material)
    this.scene.add(this.mesh)
  }

  setSize(width, height) {
    this.uniforms.resolution.value.set(width, height)
  }

  render(renderer, inputTexture, deltaTime) {
    this.uniforms.tDiffuse.value = inputTexture
    this.uniforms.time.value += deltaTime
    renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.material.dispose()
    this.mesh.geometry.dispose()
  }
}
