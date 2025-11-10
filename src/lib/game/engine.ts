import * as THREE from 'three';
import { Player } from './player';
import { TrackManager } from './track-manager';
import { Sfx } from './sfx';
import type { GameOptions, GameState, PlayerAction, LevelParameters } from './types';
import { PLAYER_SPEED, LANES } from './constants';

export class GameEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private player: Player;
  private trackManager: TrackManager;
  private sfx: Sfx;

  private state: GameState = 'stopped';
  private score: number = 0;
  private clock: THREE.Clock;
  private animationFrameId: number = -1;

  private onGameOver: (score: number) => void;
  private onScoreUpdate: (score: number) => void;

  constructor(options: GameOptions) {
    this.container = options.container;
    this.onGameOver = options.onGameOver;
    this.onScoreUpdate = options.onScoreUpdate;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf5f5dc);
    this.scene.fog = new THREE.Fog(0xf5f5dc, 10, 100);

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.sfx = new Sfx();
    this.player = new Player(this.sfx);
    this.scene.add(this.player.mesh);
    
    this.trackManager = new TrackManager(this.sfx, this.scene);

    this.clock = new THREE.Clock();

    this.setupLights();
    window.addEventListener('resize', this.onWindowResize);
  }

  private setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 10, 7.5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    this.scene.add(dirLight);
  }

  public start(levelParams: LevelParameters) {
    this.score = 0;
    this.onScoreUpdate(0);
    this.player.reset();
    this.trackManager.generate(levelParams);
    this.state = 'playing';
    this.sfx.playBgMusic();
    this.animate();
  }

  public stop() {
    this.state = 'stopped';
    cancelAnimationFrame(this.animationFrameId);
    this.sfx.stopBgMusic();
  }

  public onInput(action: PlayerAction) {
    if (this.state !== 'playing') return;
    this.player.do(action);
  }

  public updateCharacter(characterName: string) {
    this.player.updateAppearance(characterName);
  }

  private animate = () => {
    this.animationFrameId = requestAnimationFrame(this.animate);
    if (this.state !== 'playing') return;

    const deltaTime = this.clock.getDelta();
    const forwardMovement = PLAYER_SPEED * deltaTime;

    this.player.update(deltaTime);
    this.player.mesh.position.z -= forwardMovement;
    this.trackManager.update(this.player.mesh.position);

    const newScore = Math.floor(-this.player.mesh.position.z);
    if (newScore > this.score) {
      this.score = newScore;
      this.onScoreUpdate(this.score);
    }
    
    this.updateCamera();

    if (this.trackManager.checkCollision(this.player.getBoundingBox(), this.player.mesh.position)) {
      this.sfx.playCrash();
      this.stop();
      this.state = 'gameOver';
      this.onGameOver(this.score);
    } else if (this.player.mesh.position.y < -5) { // Fell off
        this.sfx.playCrash();
        this.stop();
        this.state = 'gameOver';
        this.onGameOver(this.score);
    }

    this.renderer.render(this.scene, this.camera);
  };

  private updateCamera() {
    this.camera.position.x = this.player.mesh.position.x * 0.5;
    this.camera.position.y = this.player.mesh.position.y + 5;
    this.camera.position.z = this.player.mesh.position.z + 7;
    this.camera.lookAt(this.player.mesh.position.x, this.player.mesh.position.y + 1, this.player.mesh.position.z);
  }

  private onWindowResize = () => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  public dispose() {
    this.stop();
    window.removeEventListener('resize', this.onWindowResize);
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
    this.trackManager.dispose();
    this.sfx.dispose();
  }
}
