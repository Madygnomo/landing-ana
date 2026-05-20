const THREE = AFRAME.THREE
import gsap from 'gsap'

const VIMEO_URL = 'https://player.vimeo.com/video/1165275804?autoplay=1&byline=0&portrait=0&title=0'
const TV_TARGET = new THREE.Vector3(0, 1.2, -2.5)

AFRAME.registerComponent('tv-interaction', {
  init() {
    this.el.addEventListener('click', this.onClick.bind(this))

    this.el.addEventListener('mouseenter', () => {
      document.body.style.cursor = 'pointer'
    })
    this.el.addEventListener('mouseleave', () => {
      document.body.style.cursor = 'default'
    })
  },

  onClick() {
    const scene = this.el.sceneEl
    const camera = scene.camera
    const fadeOverlay = document.getElementById('fade-overlay')
    const theater = document.getElementById('theater')
    const closeBtn = document.getElementById('close-theater')
    const iframe = document.getElementById('vimeo-player')

    if (!fadeOverlay || !theater || !closeBtn || !iframe) return

    const orbitComp = document.getElementById('camera-rig')
    const controls = orbitComp?.components['orbit-controls']?.controls

    if (controls) {
      controls.enabled = false
    }

    // Dirección cámara → TV, para zoom desde cualquier ángulo
    const dir = new THREE.Vector3().copy(TV_TARGET).sub(camera.position).normalize()
    const zoomPos = TV_TARGET.clone().add(dir.clone().multiplyScalar(0.8))

    const origPos = camera.position.clone()

    gsap.to(camera.position, {
      x: zoomPos.x,
      y: zoomPos.y,
      z: zoomPos.z,
      duration: 1.2,
      ease: 'power3.inOut',
      onComplete() {
        gsap.to(fadeOverlay, {
          opacity: 1,
          duration: 0.5,
          ease: 'power2.inOut',
          onComplete() {
            iframe.src = VIMEO_URL
            theater.classList.add('active')
            closeBtn.classList.add('visible')

            camera.position.copy(origPos)

            gsap.to(fadeOverlay, {
              opacity: 0,
              duration: 0.4,
              onComplete() {
                if (controls) controls.enabled = true
              },
            })
          },
        })
      },
    })

    const closeHandler = () => {
      iframe.src = ''
      theater.classList.remove('active')
      closeBtn.classList.remove('visible')
      closeBtn.removeEventListener('click', closeHandler)
    }
    closeBtn.addEventListener('click', closeHandler)
  },

  remove() {
    this.el.removeEventListener('click', this.onClick)
  },
})
