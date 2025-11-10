import * as THREE from 'three';
import { TRACK_SEGMENT_LENGTH, VISIBLE_SEGMENTS, LANES, LANE_WIDTH } from './constants';
import type { LevelParameters } from './types';
import type { Sfx } from './sfx';

type Obstacle = THREE.Mesh & { type: 'jump' | 'slide' };
type Coin = THREE.Mesh;

interface TrackSegment {
  mesh: THREE.Group;
  obstacles: Obstacle[];
  coins: Coin[];
}

export class TrackManager {
  private container: THREE.Group;
  private activeSegments: TrackSegment[] = [];
  private sfx: Sfx;
  private scene: THREE.Scene;
  private levelParams: LevelParameters = {
    turnFrequency: 0,
    obstacleDensity: 0,
    coinDensity: 0,
    trackLength: 100 // fallback
  };
  private playerZ: number = 0;
  private nextSegmentZ: number = 0;

  private obstacleGeometry = new THREE.BoxGeometry(LANE_WIDTH * 0.8, 1, 0.5);
  private obstacleMaterial = new THREE.MeshStandardMaterial({ color: 0xcc3333 });

  private coinGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.1, 16);
  private coinMaterial = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xaaaa00 });
  
  private floorMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });

  constructor(sfx: Sfx, scene: THREE.Scene) {
    this.sfx = sfx;
    this.scene = scene;
    this.container = new THREE.Group();
    this.scene.add(this.container);
  }
  
  public getContainer() {
    return this.container;
  }

  public generate(levelParams: LevelParameters) {
    this.levelParams = levelParams;
    this.reset();
    for (let i = 0; i < VISIBLE_SEGMENTS; i++) {
      this.addSegment();
    }
  }

  private addSegment() {
    const segmentGroup = new THREE.Group();
    segmentGroup.position.z = this.nextSegmentZ;

    const floorGeometry = new THREE.PlaneGeometry(LANE_WIDTH * 3.5, TRACK_SEGMENT_LENGTH);
    const floor = new THREE.Mesh(floorGeometry, this.floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    segmentGroup.add(floor);

    const segment: TrackSegment = {
      mesh: segmentGroup,
      obstacles: [],
      coins: [],
    };
    
    // Add obstacles
    if (Math.random() < this.levelParams.obstacleDensity) {
      const laneIndex = Math.floor(Math.random() * LANES.length);
      const obstacleType = Math.random() > 0.5 ? 'jump' : 'slide';
      
      const obstacle = new THREE.Mesh(this.obstacleGeometry, this.obstacleMaterial) as Obstacle;
      obstacle.type = obstacleType;
      obstacle.castShadow = true;

      if(obstacleType === 'jump') {
        obstacle.scale.set(1, 1.5, 1);
        obstacle.position.set(LANES[laneIndex], 0.75, -(TRACK_SEGMENT_LENGTH / 2) * Math.random());
      } else { // slide
        obstacle.scale.set(1, 1.2, 1);
        obstacle.position.set(LANES[laneIndex], 1.5, -(TRACK_SEGMENT_LENGTH / 2) * Math.random());
      }
      segment.obstacles.push(obstacle);
      segmentGroup.add(obstacle);
    }
    
    // Add coins
    if (Math.random() < this.levelParams.coinDensity) {
      const laneIndex = Math.floor(Math.random() * LANES.length);
      for(let i = 0; i < 3; i++) {
        const coin = new THREE.Mesh(this.coinGeometry, this.coinMaterial);
        coin.rotation.x = -Math.PI / 2;
        coin.position.set(LANES[laneIndex], 1, -i * 1.5 - 2);
        segment.coins.push(coin);
        segmentGroup.add(coin);
      }
    }

    this.container.add(segmentGroup);
    this.activeSegments.push(segment);
    this.nextSegmentZ -= TRACK_SEGMENT_LENGTH;
  }

  public update(playerPosition: THREE.Vector3) {
    this.playerZ = playerPosition.z;
    
    // Recycle segments
    const oldestSegment = this.activeSegments[0];
    if (oldestSegment && oldestSegment.mesh.position.z - TRACK_SEGMENT_LENGTH / 2 > this.playerZ) {
      this.container.remove(oldestSegment.mesh);
      this.activeSegments.shift();
      this.addSegment();
    }
    
    // Animate coins
    this.activeSegments.forEach(seg => {
        seg.coins.forEach(coin => {
            coin.rotation.z += 0.1;
        });
    });
  }

  public checkCollision(playerBox: THREE.Box3, playerPosition: THREE.Vector3): boolean {
    for (const segment of this.activeSegments) {
      // Check obstacles
      for (const obstacle of segment.obstacles) {
        const obstacleBox = new THREE.Box3().setFromObject(obstacle);
        if (playerBox.intersectsBox(obstacleBox)) {
          return true;
        }
      }

      // Check coins
      const coinsToRemove: Coin[] = [];
      for (const coin of segment.coins) {
        const coinBox = new THREE.Box3().setFromObject(coin);
        if (playerBox.intersectsBox(coinBox)) {
          this.sfx.playCoin();
          coinsToRemove.push(coin);
          segment.mesh.remove(coin);
        }
      }
      segment.coins = segment.coins.filter(c => !coinsToRemove.includes(c));
    }

    // Check if player fell off the sides
    if (playerPosition.x > LANE_WIDTH * 1.5 || playerPosition.x < -LANE_WIDTH * 1.5) {
        return true;
    }

    return false;
  }

  private reset() {
    this.activeSegments.forEach(segment => this.container.remove(segment.mesh));
    this.activeSegments = [];
    this.playerZ = 0;
    this.nextSegmentZ = 0;
  }

  public dispose() {
    this.reset();
    this.obstacleGeometry.dispose();
    this.obstacleMaterial.dispose();
    this.coinGeometry.dispose();
    this.coinMaterial.dispose();
    this.floorMaterial.dispose();
  }
}
