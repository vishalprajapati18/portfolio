"use client";
import { useEffect, useRef } from "react";
import styles from "./tin.module.css";

const vertex = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

// Thin bright lines where a few warped wave fronts meet, like light on the
// floor of a shallow pool.
const fragment = `precision highp float;
uniform vec2 res;uniform float t;uniform float y;
float web(vec2 p,float s){
  p+=vec2(sin(p.y*1.3+t*.35+s),cos(p.x*1.1-t*.3+s))*.55;
  p+=vec2(sin(p.y*2.4-t*.28),cos(p.x*2.7+t*.33+s))*.28;
  float a=sin(p.x*1.7+sin(p.y*1.2+t*.2));
  float b=sin(p.y*1.9+sin(p.x*1.4-t*.22)+s);
  return pow(1.-abs(a*b+.18*sin(p.x*3.+p.y*2.6+t*.3)),9.);
}
void main(){
  vec2 p=(gl_FragCoord.xy+vec2(0.,-y))/min(res.x,res.y*1.3)*4.2;
  float l=web(p,0.)*.7+web(p*1.35+4.,2.1)*.5;
  float soft=.5+.5*sin(p.x*.7+t*.12)*cos(p.y*.8-t*.1);
  vec3 c=mix(vec3(.735,.86,.895),vec3(.83,.925,.94),soft);
  c=mix(c,vec3(.985,.99,.93),clamp(l,0.,1.)*.62);
  gl_FragColor=vec4(c,1.);
}`;

export default function Water() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    const [res, t, y] = ["res", "t", "y"].map((n) => gl.getUniformLocation(program, n));

    const scale = 0.6;
    const draw = (now) => {
      gl.uniform2f(res, canvas.width, canvas.height);
      gl.uniform1f(t, 20 + now / 1000);
      gl.uniform1f(y, window.scrollY * scale * 0.6);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      canvas.width = Math.ceil(canvas.clientWidth * scale);
      canvas.height = Math.ceil(canvas.clientHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(still ? 0 : performance.now());
    };
    resize();
    canvas.dataset.ready = "true";
    window.addEventListener("resize", resize);

    let frame;
    let last = 0;
    const loop = (now) => {
      frame = requestAnimationFrame(loop);
      if (now - last < 30) return;
      last = now;
      draw(now);
    };
    if (!still) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className={styles.water} aria-hidden="true" />;
}
