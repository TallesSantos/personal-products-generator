import { Injectable } from '@angular/core';
import {
  Engine,
  Scene,
  ArcRotateCamera,
  Vector3,
  MeshBuilder,
  HemisphericLight,
  PhysicsAggregate,
  PhysicsShapeType,
  TransformNode,
  HavokPlugin
} from '@babylonjs/core';
import HavokPhysics from '@babylonjs/havok';

@Injectable({ providedIn: 'root' })
export class FisicalEngine {

  engine!: Engine;
  scene!: Scene;
  camera!: ArcRotateCamera;

  players: Record<string, { root: TransformNode; rb: PhysicsAggregate }> = {};

  async init(canvas: HTMLCanvasElement) {
    this.engine = new Engine(canvas, true);
    this.scene = new Scene(this.engine);

    const havok = await HavokPhysics({ locateFile: p => `/havok/${p}` });
    const plugin = new HavokPlugin(true, havok);
    this.scene.enablePhysics(new Vector3(0, -9.81, 0), plugin);

    new HemisphericLight('light', new Vector3(0, 1, 0), this.scene);

    this.camera = new ArcRotateCamera(
      'cam',
      -Math.PI / 2,
      Math.PI / 2.5,
      10,
      new Vector3(0, 1, 0),
      this.scene
    );
    this.camera.attachControl(canvas, true);

    const ground = MeshBuilder.CreateGround('ground', {
      width: 100,
      height: 100
    });
    new PhysicsAggregate(ground, PhysicsShapeType.BOX, { mass: 0 }, this.scene);

    this.engine.runRenderLoop(() => this.scene.render());
    window.addEventListener('resize', () => this.engine.resize());
  }

  async createPlayer(id: string, pos: Vector3) {
    const root = new TransformNode(id, this.scene);

    const mesh = MeshBuilder.CreateCapsule(id + '_col', {
      height: 2,
      radius: 0.5
    });
    mesh.position.copyFrom(pos);
    mesh.parent = root;

    const rb = new PhysicsAggregate(
      mesh,
      PhysicsShapeType.CAPSULE,
      { mass: 3 },
      this.scene
    );

    this.players[id] = { root, rb };
  }

  syncRemotePlayer(data: any) {
    if (!this.players[data.id]) {
      this.createPlayer(
        data.id,
        new Vector3(data.pos.x, data.pos.y, data.pos.z)
      );
    } else {
      this.players[data.id].root.position.set(
        data.pos.x,
        data.pos.y,
        data.pos.z
      );
    }
  }

  dispose() {
    this.engine?.dispose();
  }

 createMug() {
    return MeshBuilder.CreateCylinder(
      'mug',
      {
        height: 1.2,
        diameter: 1,
        tessellation: 64
      },
      this.scene
    );
  }
}
