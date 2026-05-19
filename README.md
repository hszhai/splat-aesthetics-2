# Aesthetic Point Placement & Stroke-Based Rendering for 3D Gaussian Splatting

Interactive exploration of how point distribution, splat sizing, brush textures, and stroke generation affect the visual quality and aesthetic character of Gaussian splat rendering.

Bridges three research communities: NPR mark placement, 3D Gaussian Splatting, and painterly rendering.

## Demos (in order of development)

### 1. Teapot — Density vs Coverage
`src/TeapotSplatting.jsx`

Utah teapot demonstrating why Bezier control meshes (~170 vertices) are insufficient for Gaussian splatting. You need 40-90x more surface-sampled points for solid coverage. Includes coverage percentage metric and gap visualization.

**Key insight:** The rule of thumb for splatting — splat center spacing must be <= ~1.5x the effective Gaussian radius for full surface coverage.

### 2. Head Model — Distribution Strategies
`src/HeadSplatAesthetics.jsx`

ZBrush female head (12,466 vertices) rendered with six different point placement strategies:
Uniform, Blue Noise (FPS), Curvature-Adaptive, Hatching, Cross-Hatch, Ink Wash.

**Key insight:** At sparse point counts (~1500), the distribution strategy *is* the aesthetic. Blue noise is neutral; curvature-adaptive is efficient; hatching implies form through direction; ink wash uses voids expressively.

### 3. Head Model — Variable Splat Sizing + Brush Textures
`src/HeadVariableSplats.jsx`

Nine size strategies combined with:
- Surface-aligned elliptical splats (tangent frame projection, proper foreshortening)
- Three shape modes (circle, surface-aligned, stroke)
- Six procedural brush textures (Gaussian, ink wash, oil/impasto, dry brush, splatter, swirl)
- Ink wash render style (rice paper background, monochrome tones)
- Region visualization for facial feature classification

**Key insight:** Polygon modeling enforces even topology for subdivision/deformation. Splats have no topology — size, shape, and texture are all free parameters that become compositional tools.

**Brush texture approach** follows BrushGaussian (Xiang et al., 2025): each Gaussian primitive gets a brush alpha mask texture-mapped onto its projected ellipse.

### 4. Head Model — Surface Strokes (Ray Casting)
`src/HeadStrokes.jsx`

**The main conceptual contribution.** Instead of treating each splat as one stroke (BrushGaussian approach), we connect groups of surface points into flowing brush strokes.

Algorithm: tangent-plane ray marching.
1. Pick start point (low-curvature regions first for big sweeping strokes)
2. Compute random direction in the tangent plane
3. March forward at fixed stride (mesh-density-independent)
4. Snap to nearest surface vertex at each step
5. Re-project direction onto local tangent plane — strokes follow surface curvature naturally
6. Adaptive length: shorter strokes at high-curvature features, longer on smooth planes

**Key insight:** BrushGaussian treats each Gaussian as one stroke — this produces a mosaic of tiny textured tiles. But a real brushstroke (Sargent, Fechin, Zorn) sweeps across a region, connecting many points. The stroke *is* the grouping. 30 strokes can already convey a recognizable face — that is the economy a painter achieves.

## Data

- `data/Female_Average_Head.obj` — ZBrush sculpted female head mesh (12,466 vertices)
- `data/Female_Average_Head.mtl` — Material file

## Preprocessing

`preprocess_mesh.py` converts any OBJ mesh to base64-encoded int16 arrays for JSX embedding:
```
python preprocess_mesh.py data/Female_Average_Head.obj
```

## Running

React (JSX) components. Run in:
- Claude.ai artifacts (paste JSX directly)
- Any React environment with the component as default export

Mesh data is base64-encoded in each JSX file (~230KB) — no external loading needed.

## Session Progress / TODO

### Done
- [x] Teapot: coverage analysis, density vs quality
- [x] Head: 6 point distribution strategies
- [x] Head: 9 variable size strategies
- [x] Head: surface-aligned elliptical splats from tangent frame projection
- [x] Head: 6 procedural brush textures (BrushGaussian-style texture mapping)
- [x] Head: ink wash render style
- [x] Head: surface strokes via tangent-plane ray marching
- [x] Head: adaptive stroke length by curvature
- [x] Head: tapered strokes with pressure simulation
- [x] OBJ preprocessing pipeline

### Potential Next Steps
- [ ] Curvature-aligned stroke direction (follow principal curvature rather than random tangent)
- [ ] Multi-pass strokes: underpainting (big smooth) then detail (short feature strokes) then accents
- [ ] Color variation along stroke length (not just uniform average)
- [ ] Stroke width that varies with surface curvature along the path
- [ ] Side-by-side comparison view: splats vs strokes at same point count
- [ ] Export stroke data as SVG paths
- [ ] Connection to actual 3DGS pipeline (PLY import, covariance-based ellipses)

## Related Work

- Kerbl et al., "3D Gaussian Splatting" (SIGGRAPH 2023)
- Xiang et al., "BrushGaussian: Brushstroke-Based Stylization for 3DGS" (Applied Sciences 2025)
- Perceptual-GS (ICML 2025)
- Hertzmann, "Painterly Rendering with Curved Brush Strokes" (SIGGRAPH 1998)
- Deussen, "Aesthetic Placement of Points"
- Blue noise / Poisson disk sampling literature

## License

Research / educational use. Head mesh from public ZBrush average head model.
