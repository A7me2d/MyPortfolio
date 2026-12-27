/** Distance from the viewer to the blob's centre, in blob radii. */
const VIEW_DISTANCE = '6.0';

export const CRUMB_CLUSTERS = 9;

/** Moves every grain one step; the results are written back into buffers, nothing is drawn. */
export const moveShader = `#version 300 es
precision highp float;
precision highp int;

in vec4 seed;    // direction from the centre, depth inside the blob
in vec4 traits;  // size, tone, a random number, crumb it belongs to (-1 for none)
in vec4 place;   // position, how open to the light it is
in vec4 motion;  // velocity, looseness: 0 in place, above that how long it still drifts, HELD in the hand
in vec4 shapePlace;   // position in the shape, tone there
in vec3 shapeNormal;

uniform float time;
uniform float delta;
uniform bool settleNow;
uniform vec4 pointer;    // position, velocity
uniform bool brushing;
uniform vec3 grabAt;     // position, 1 when it happens in this step
uniform vec3 releaseAt;  // speed of the hand, 1 when it happens in this step
uniform vec3 burstAt;    // position, 1 when it happens in this step
uniform vec4 crumbs[${CRUMB_CLUSTERS}];  // position, size
uniform mat3 turn;
uniform mat3 sway;
uniform float shaped;  // 0 for the lump, 1 for the finished shape

out vec4 newPlace;
out vec4 newMotion;
out vec4 newNormal;  // where it faces, tone

const float HELD = 100.0;
const float BRUSH_RADIUS = 0.27;
const float GRAB_RADIUS = 0.42;
const float BURST_RADIUS = 0.95;
/** Below this looseness a grain is drawn firmly into its place. */
const float SETTLING = 0.3;

uvec3 scramble(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}

/** Three numbers from -1 to 1. */
vec3 randoms(ivec3 cell) {
  return vec3(scramble(uvec3(cell + 1000)) >> 16u) / 32767.5 - 1.0;
}

/** Smooth noise, mostly between -0.6 and 0.6. */
float noise(vec3 p) {
  vec3 cell = floor(p), f = p - cell;
  ivec3 i = ivec3(cell);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define CORNER(x, y, z) dot(randoms(i + ivec3(x, y, z)), f - vec3(x, y, z))
  return mix(
    mix(mix(CORNER(0, 0, 0), CORNER(1, 0, 0), u.x), mix(CORNER(0, 1, 0), CORNER(1, 1, 0), u.x), u.y),
    mix(mix(CORNER(0, 0, 1), CORNER(1, 0, 1), u.x), mix(CORNER(0, 1, 1), CORNER(1, 1, 1), u.x), u.y), u.z);
}

/** The slowly changing surface: big swells, folds, crumbly detail and arms reaching out. */
float surface(vec3 u) {
  float swell = noise(u * 1.25 + vec3(0.0, time * 0.09, 4.0));
  float fold = noise(u * 2.3 + vec3(time * 0.07, 9.0, 0.6 * swell));
  float detail = noise(u * 6.0 + vec3(3.0, 0.0, time * 0.1));
  float arm = max(0.0, noise(u * 1.9 + vec3(20.0, 0.0, time * 0.08)) - 0.2);
  return 0.98 + 0.85 * swell + 0.42 * (0.34 - 2.0 * abs(fold)) + 0.16 * detail + 4.5 * arm * arm;
}

void main() {
  vec3 u = seed.xyz;
  vec3 home, normal;
  float bulge;
  int crumb = int(traits.w);
  if (crumb >= 0) {
    home = crumbs[crumb].xyz + u * crumbs[crumb].w * (0.7 + 0.9 * noise(u * 30.0 + float(crumb)));
    normal = normalize(u + 0.001);
    bulge = 1.25;
  } else {
    bulge = surface(u);
    home = u * bulge * seed.w;
    // The slope of the surface, from two neighbouring points.
    vec3 side = normalize(cross(u, abs(u.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 a = normalize(u + side * 0.09), b = normalize(u + cross(u, side) * 0.09);
    normal = normalize(cross(a * surface(a) - u * bulge, b * surface(b) - u * bulge));
    normal *= sign(dot(normal, u));
  }
  home = turn * home;
  normal = turn * normal;
  float open = smoothstep(0.55, 1.3, bulge) * smoothstep(0.45, 0.98, seed.w);
  float tone = traits.y;

  if (shaped > 0.0) {
    // Grains leave one after another and swirl on their way.
    float late = 0.45 * traits.z;
    float part = smoothstep(late, late + 0.55, shaped);
    vec3 swirl = cross(home, vec3(0.3, 1.0, 0.2)) + 0.8 * vec3(noise(u * 3.0), noise(u * 3.0 + 7.0), noise(u * 3.0 + 13.0));
    home = mix(home, sway * shapePlace.xyz, part) + swirl * 0.45 * part * (1.0 - part);
    normal = normalize(mix(normal, sway * shapeNormal, part) + 0.0001);
    open = mix(open, 0.8, part);
    tone = mix(tone, shapePlace.w, part);
  }

  vec3 position = place.xyz, velocity = motion.xyz;
  float loose = motion.w;
  vec3 chance = randoms(ivec3(gl_VertexID, 7, int(time * 60.0)));

  // The cursor is a line going away from the viewer, so its offset depends on the grain's depth.
  float depth = (${VIEW_DISTANCE} - position.z) / ${VIEW_DISTANCE};

  if (releaseAt.z > 0.5 && loose >= HELD) {
    velocity += vec3(releaseAt.xy * 0.5, 0.0) + chance * 0.2;
    loose = 1.5 + 0.3 * chance.x;
  }
  if (grabAt.z > 0.5 && length(position.xy - grabAt.xy * depth) < GRAB_RADIUS * (0.9 + 0.2 * chance.x)) loose = HELD;
  if (burstAt.z > 0.5) {
    vec2 away = position.xy - burstAt.xy * depth;
    float distance = length(away), strength = 1.0 - distance / (BURST_RADIUS * (0.85 + 0.25 * chance.y));
    if (strength > 0.0) {
      float force = strength * (3.2 + 2.6 * chance.x);
      velocity += vec3(away / (distance + 0.02) * force, (0.15 + 0.5 * chance.z) * force) + chance * 0.4;
      loose = 1.35 + 0.35 * chance.y;
    }
  }

  if (loose == 0.0) position = home;

  if (brushing && loose < HELD) {
    float speed = min(1.0, length(pointer.zw) / 3.0);
    float radius = BRUSH_RADIUS * (0.7 + 0.5 * speed) * (0.8 + 0.4 * traits.z);
    vec2 away = position.xy - pointer.xy * depth;
    float distance = length(away);
    if (distance < radius) {
      float force = (1.0 - distance / radius) * delta;
      velocity.xy += away * (9.0 + 26.0 * speed) * force / (distance + 0.05) + pointer.zw * 11.0 * force * (0.4 + traits.z);
      velocity.z += (traits.z - 0.3) * 6.0 * force * (1.0 + 3.0 * speed);
      loose = max(loose, 0.55 + 0.6 * speed + 0.4 * traits.z);
    }
  }

  if (loose > 0.0) {
    vec3 goal = home;
    float pull, friction;
    if (loose >= HELD) {
      goal = vec3(pointer.xy, 0.5) + u * (0.2 + 0.5 * abs(noise(u * 2.5))) * seed.w;
      pull = 60.0 + 60.0 * traits.z;
      friction = 11.0;
    } else {
      loose = max(0.0001, loose - delta * 0.42);
      float recovered = max(0.0, 1.0 - loose);
      pull = 24.0 * recovered * recovered * recovered;
      friction = 0.9 + 6.5 * recovered * recovered;
    }
    velocity = (velocity + (goal - position) * pull * delta) * exp(-friction * delta);
    position += velocity * delta;
    position.z = min(position.z, ${VIEW_DISTANCE} * 0.5);
    if (loose < SETTLING) {
      // The place itself moves, and a spring alone would trail behind it forever.
      position = mix(home, position, exp(-14.0 * (1.0 - loose / SETTLING) * delta));
      if (loose <= 0.0001 && distance(position, home) < 0.03) loose = 0.0;
    }
  }

  if (settleNow || loose == 0.0) {
    position = home;
    velocity = vec3(0.0);
    loose = 0.0;
  }
  newPlace = vec4(position, open);
  newMotion = vec4(velocity, loose);
  newNormal = vec4(normal, tone);
}`;

/** Moving needs no picture, but a program must have a fragment shader. */
export const emptyShader = `#version 300 es
precision mediump float;
out vec4 result;
void main() { result = vec4(0.0); }`;

export const grainVertexShader = `#version 300 es
in vec4 traits;
in vec4 place;
in vec4 normal;
uniform vec2 centre;
uniform vec2 unit;
uniform float pixels;
uniform float grainScale;
uniform vec3 base;
uniform vec3 hot;
uniform vec3 dark;
out vec3 color;

void main() {
  float nearness = ${VIEW_DISTANCE} / (${VIEW_DISTANCE} - place.z);
  gl_Position = vec4(centre + place.xy * nearness * unit, -place.z * 0.15, 1.0);
  gl_PointSize = max(1.5, traits.x * grainScale * 2.0 * pixels * nearness);

  // Light from the upper left and a little from below. Folds and the inside stay dark.
  float light = max(0.0, dot(normal.xyz, normalize(vec3(-0.5, 0.62, 0.6))));
  float rim = max(0.0, dot(normal.xyz, normalize(vec3(0.5, -0.75, 0.35))));
  float open = place.w;
  float lit = 0.1 + 0.16 * open + (1.05 * light + 0.35 * rim) * (0.3 + 0.7 * open);
  lit *= 0.65 + 0.7 * traits.z;
  // Multiplying a colour by itself gives a deeper shade of it for the shadows.
  vec3 bright = mix(base * base * 0.5, base, smoothstep(0.05, 0.6, lit)) * (0.4 + 0.8 * min(lit, 1.0));
  bright = mix(bright, hot, smoothstep(0.6, 1.4, lit) * 0.85);
  color = mix(dark * (0.35 + 1.1 * lit), bright, normal.w);
}`;

export const grainFragmentShader = `#version 300 es
precision mediump float;
in vec3 color;
out vec4 result;

void main() {
  // Shade each square point as a small ball.
  vec2 spot = gl_PointCoord * 2.0 - 1.0;
  float edge = dot(spot, spot);
  if (edge > 1.0) discard;
  float light = max(0.0, dot(vec3(spot.x, -spot.y, sqrt(1.0 - edge)), vec3(-0.48, 0.6, 0.64)));
  result = vec4(color * (0.6 + 0.6 * light), 1.0);
}`;
