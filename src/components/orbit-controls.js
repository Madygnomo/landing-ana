import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

AFRAME.registerComponent('orbit-controls', {
  schema: {
    target: { type: 'vec3', default: { x: 0, y: -0.8, z: -2.5 } },
    minAzimuthAngle: { type: 'number', default: -1 },
    maxAzimuthAngle: { type: 'number', default: 0.75 },
    minPolarAngle: { type: 'number', default: 1.37 },
    maxPolarAngle: { type: 'number', default: 1.57 },
    enableDamping: { type: 'boolean', default: true },
    dampingFactor: { type: 'number', default: 0.25 },
    rotateSpeed: { type: 'number', default: 1 },
    autoRotate: { type: 'boolean', default: false },
    enabled: { type: 'boolean', default: true },
  },

  init() {
    this.controls = null
  },

  play() {
    const scene = this.el.sceneEl
    const camera = scene.camera
    const renderer = scene.renderer

    this.controls = new OrbitControls(camera, renderer.domElement)
    this.controls.target.set(this.data.target.x, this.data.target.y, this.data.target.z)
    this.controls.minAzimuthAngle = this.data.minAzimuthAngle
    this.controls.maxAzimuthAngle = this.data.maxAzimuthAngle
    this.controls.minPolarAngle = this.data.minPolarAngle
    this.controls.maxPolarAngle = this.data.maxPolarAngle
    this.controls.enableDamping = this.data.enableDamping
    this.controls.dampingFactor = this.data.dampingFactor
    this.controls.rotateSpeed = this.data.rotateSpeed
    this.controls.autoRotate = this.data.autoRotate
    this.controls.enableZoom = false
    this.controls.enablePan = false
    this.controls.update()
  },

  tick() {
    if (this.controls && this.data.enabled) {
      this.controls.update()
    }
  },

  pause() {
    if (this.controls) {
      this.controls.dispose()
      this.controls = null
    }
  },
})
