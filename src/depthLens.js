import * as T from "three";

// Only the reveal pays for an extra pass. The depth buffer keeps near shoulders
// soft while the lens settles on the second actor several metres away.
export function depthLens(engine, width, height, camera) {
  const scale = Math.min(1, 1280 / Math.max(width, height));
  width = Math.round(width * scale);
  height = Math.round(height * scale);
  const target = new T.WebGLRenderTarget(width, height, {
    depthTexture: new T.DepthTexture(width, height),
    type: T.UnsignedByteType,
  });
  const mat = new T.ShaderMaterial({
    uniforms: {
      colorMap: { value: target.texture },
      depthMap: { value: target.depthTexture },
      plane: { value: new T.Vector2(camera.near, camera.far) },
      distanceToSubject: { value: 3 },
      radius: {
        value: new T.Vector2(
          Math.min(12, width * 0.012) / width,
          Math.min(12, width * 0.012) / height,
        ),
      },
    },
    vertexShader: `varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `uniform sampler2D colorMap,depthMap;
    varying vec2 vUv;
    uniform float distanceToSubject;
    uniform vec2 radius, plane;
    void main(){
      float z=texture2D(depthMap,vUv).x;
      float depth=plane.x*plane.y/(plane.y-z*(plane.y-plane.x));
      float blur=smoothstep(.09,.58,abs(1.-depth/distanceToSubject));
      vec3 rgb=texture2D(colorMap,vUv).rgb;
      if(blur>.01){
       for(int i=1;i<=14;i++){
        float a=float(i)*2.39996323;
        vec2 d=vec2(cos(a),sin(a))*sqrt(float(i)/14.);
        rgb+=texture2D(colorMap,vUv+blur*radius*d).rgb;
       }
       rgb/=15.;
      }
      gl_FragColor=vec4(rgb,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat);
  const screen = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  screen.add(quad);
  return {
    render(scene, distance) {
      mat.uniforms.distanceToSubject.value = distance;
      engine.setRenderTarget(target);
      try {
        engine.render(scene, camera);
      } finally {
        engine.setRenderTarget(null);
      }
      engine.render(screen, lens);
    },
    dispose() {
      target.dispose();
      quad.geometry.dispose();
      mat.dispose();
    },
  };
}

export function roomLife(k, scene, s) {
  const cafe = ["Cafe", "Restaurant"].includes(s.place);
  const steam = [],
    specks = [];
  if (
    cafe &&
    ![
      "Toast",
      "Drink",
      "Freeze",
      "Stand",
      "Walk",
      "Run",
      "Take seat",
      "Get up",
    ].includes(s.action) &&
    s.focus === "Performance" &&
    s.context?.posture !== "Stand"
  ) {
    for (let i = 0; i < 8; i++) {
      const mat = new T.MeshBasicMaterial({
        transparent: true,
        color: "#ffe9ce",
        depthWrite: false,
      });
      const part = k.ball(scene, mat, 0.525, 1.088, 0.868, 0.03);
      steam.push(part);
    }
  }
  if (s.light === "Warm" || s.light === "Dramatic") {
    const mt = new T.MeshBasicMaterial({
      color: "#ffdb99",
      transparent: true,
      opacity: 0.33,
      depthWrite: false,
    });
    for (let j = 0; j < 16; j++) {
      const x = (k.random() - 0.5) * 5,
        y = 0.8 + k.random() * 2.6;
      specks.push({
        o: k.ball(
          scene,
          mt,
          x,
          y,
          -k.random() * 1.3 - 0.65,
          0.006 + k.random() * 0.006,
        ),
        x,
        y,
      });
    }
  }
  if (cafe && s.lens === "Reveal") {
    for (const [x, z] of [
      [1.22, 2.1],
      [-1.22, 3.46],
    ]) {
      k.drum(scene, "#8a4931", x, 0.82, z, 0.83, 0.104);
      k.drum(scene, "#162735", x, 0.41, z, 0.07, 0.82);
      k.cup(scene, x * 0.66, 0.96, z);
      k.drum(scene, "#f1c39f", x, 0.98, z, 0.08, 0.22);
      for (const side of [-1, 0, 1]) {
        const a = k.ball(
          scene,
          "#427766",
          x + side * 0.057,
          1.14,
          z,
          0.043,
          0.12,
          0.05,
        );
        a.rotation.z = -side * 0.67;
      }
    }
  }
  return (t) => {
    const time = t + (s.start || 0);
    steam.forEach((p, i) => {
      const u = (time * 0.53 + i / steam.length) % 1;
      p.position.set(
        0.525 + 0.036 * Math.sin(u * 6 + time),
        1.049 + u * 0.39,
        0.868,
      );
      p.scale.setScalar(0.016 + u * 0.04);
      p.material.opacity = 0.105 * Math.sin(u * Math.PI);
    });
    specks.forEach(({ o, x, y }, i) =>
      o.position.set(
        x + Math.sin(i + time * 0.57) * 0.129,
        y + Math.cos(i + time * 0.65) * 0.138,
        o.position.z,
      ),
    );
  };
}
