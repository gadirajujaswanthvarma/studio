import * as THREE from 'three';
import { GRAVITY, PLAYER_JUMP_VELOCITY, PLAYER_SLIDE_DURATION, PLAYER_TURN_DURATION, LANES, CHARACTER_COLORS } from './constants';
import type { PlayerAction } from './types';
import type { Sfx } from './sfx';

export class Player {
  public mesh: THREE.Mesh;
  private material: THREE.MeshStandardMaterial;
  private boundingBox: THREE.Box3;
  private velocity = new THREE.Vector3();
  private currentLane = 1;
  private isJumping = false;
  private isSliding = false;
  private isTurning = false;
  private slideTimer = 0;
  private turnProgress = 0;
  private turnDirection: 'left' | 'right' | null = null;
  private sfx: Sfx;

  constructor(sfx: Sfx) {
    this.sfx = sfx;
    const geometry = new THREE.BoxGeometry(0.8, 1.8, 0.8);
    this.material = new THREE.MeshStandardMaterial({ color: CHARACTER_COLORS.default });
    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.castShadow = true;
    this.mesh.position.y = 0.9;
    
    this.boundingBox = new THREE.Box3().setFromObject(this.mesh);
  }
  
  public reset() {
    this.mesh.position.set(LANES[1], 0.9, 0);
    this.mesh.scale.set(1, 1, 1);
    this.velocity.set(0, 0, 0);
    this.currentLane = 1;
    this.isJumping = false;
    this.isSliding = false;
    this.isTurning = false;
    this.turnProgress = 0;
  }

  public do(action: PlayerAction) {
    switch (action) {
      case 'jump':
        if (!this.isJumping) {
          this.isJumping = true;
          this.velocity.y = PLAYER_JUMP_VELOCITY;
          this.sfx.playJump();
        }
        break;
      case 'slide':
        if (!this.isJumping && !this.isSliding) {
          this.isSliding = true;
          this.slideTimer = PLAYER_SLIDE_DURATION;
          this.mesh.scale.y = 0.5;
          this.mesh.position.y = 0.45;
          this.sfx.playSlide();
        }
        break;
      case 'left':
        if (!this.isTurning && this.currentLane > 0) {
          this.currentLane--;
          this.isTurning = true;
          this.turnDirection = 'left';
          this.turnProgress = 0;
        }
        break;
      case 'right':
        if (!this.isTurning && this.currentLane < LANES.length - 1) {
          this.currentLane++;
          this.isTurning = true;
          this.turnDirection = 'right';
          this.turnProgress = 0;
        }
        break;
    }
  }

  public update(deltaTime: number) {
    // Gravity and jumping
    if (this.mesh.position.y > 0.9 || this.isJumping) {
      this.velocity.y += GRAVITY * deltaTime;
      this.mesh.position.y += this.velocity.y * deltaTime;
    }

    if (this.mesh.position.y <= 0.9) {
      this.mesh.position.y = 0.9;
      this.isJumping = false;
      this.velocity.y = 0;
    }

    // Sliding
    if (this.isSliding) {
      this.slideTimer -= deltaTime;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
        this.mesh.scale.y = 1;
        this.mesh.position.y = 0.9;
      }
    }
    
    // Turning
    if (this.isTurning) {
        const turnSpeed = 1 / PLAYER_TURN_DURATION;
        this.turnProgress += turnSpeed * deltaTime;
        const targetX = LANES[this.currentLane];
        const startX = this.turnDirection === 'left' ? LANES[this.currentLane + 1] : LANES[this.currentLane - 1];
        
        if (this.turnProgress >= 1) {
            this.mesh.position.x = targetX;
            this.isTurning = false;
            this.turnProgress = 0;
            this.turnDirection = null;
        } else {
            this.mesh.position.x = THREE.MathUtils.lerp(startX, targetX, this.turnProgress);
        }
    }

    this.mesh.updateMatrixWorld();
    this.boundingBox.setFromObject(this.mesh);
  }

  public getBoundingBox(): THREE.Box3 {
    return this.boundingBox;
  }
  
  public updateAppearance(characterName: string) {
    const color = CHARACTER_COLORS[characterName] ?? CHARACTER_COLORS.default;
    this.material.color.set(color);
  }
}
