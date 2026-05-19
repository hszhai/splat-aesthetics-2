"""
Preprocess OBJ head mesh → base64-encoded int16 arrays for JSX embedding.

Usage:
    python preprocess_mesh.py data/Female_Average_Head.obj

Outputs base64 strings for vertices, normals, and curvature that can be
pasted into the React component. Also saves intermediate JSON files.
"""

import numpy as np
import json
import base64
import struct
import sys
from collections import defaultdict


def parse_obj(path):
    """Parse OBJ file, return vertices and triangulated faces."""
    verts, faces = [], []
    with open(path, 'r') as f:
        for line in f:
            line = line.strip()
            if line.startswith('v '):
                parts = line.split()
                verts.append([float(parts[1]), float(parts[2]), float(parts[3])])
            elif line.startswith('f '):
                indices = []
                for p in line.split()[1:]:
                    indices.append(int(p.split('/')[0]) - 1)
                if len(indices) == 4:
                    faces.append([indices[0], indices[1], indices[2]])
                    faces.append([indices[0], indices[2], indices[3]])
                elif len(indices) == 3:
                    faces.append(indices)
    return np.array(verts, dtype=np.float32), np.array(faces, dtype=np.int32)


def compute_normals(verts, faces):
    """Compute per-vertex normals from face normals."""
    normals = np.zeros_like(verts)
    for tri in faces:
        v0, v1, v2 = verts[tri[0]], verts[tri[1]], verts[tri[2]]
        n = np.cross(v1 - v0, v2 - v0)
        for i in tri:
            normals[i] += n
    lens = np.linalg.norm(normals, axis=1, keepdims=True)
    lens[lens == 0] = 1
    return normals / lens


def compute_curvature(verts, normals, faces):
    """Estimate per-vertex curvature from normal variation."""
    adj = defaultdict(set)
    for tri in faces:
        for i in range(3):
            for j in range(3):
                if i != j:
                    adj[tri[i]].add(tri[j])

    curvatures = np.zeros(len(verts))
    for i in range(len(verts)):
        if not adj[i]:
            continue
        max_angle = 0
        for nb in adj[i]:
            dot = np.clip(np.abs(np.dot(normals[i], normals[nb])), 0, 1)
            max_angle = max(max_angle, np.arccos(dot))
        curvatures[i] = max_angle

    mx = curvatures.max()
    if mx > 0:
        curvatures /= mx
    return curvatures


def to_base64_int16(arr, scale=10000):
    """Convert float array to int16 base64 string."""
    i16 = np.clip(arr * scale, -32768, 32767).astype(np.int16)
    return base64.b64encode(i16.tobytes()).decode()


def main(obj_path):
    print(f"Parsing {obj_path}...")
    verts, faces = parse_obj(obj_path)
    print(f"  {len(verts)} vertices, {len(faces)} triangles")

    # Center and normalize
    center = verts.mean(axis=0)
    verts -= center
    scale = np.abs(verts).max()
    verts /= scale
    print(f"  Centered, scaled to [-1, 1]")

    print("Computing normals...")
    normals = compute_normals(verts, faces)

    print("Computing curvature...")
    curvatures = compute_curvature(verts, normals, faces)

    print("Encoding to base64 int16...")
    v_b64 = to_base64_int16(verts.flatten())
    n_b64 = to_base64_int16(normals.flatten())
    c_b64 = to_base64_int16(curvatures)

    print(f"  Vertices:   {len(v_b64):,} chars")
    print(f"  Normals:    {len(n_b64):,} chars")
    print(f"  Curvature:  {len(c_b64):,} chars")
    print(f"  Total:      {(len(v_b64)+len(n_b64)+len(c_b64))/1024:.0f} KB")

    # Save for reference
    with open('v_b64.txt', 'w') as f: f.write(v_b64)
    with open('n_b64.txt', 'w') as f: f.write(n_b64)
    with open('c_b64.txt', 'w') as f: f.write(c_b64)

    print(f"\nPaste into JSX:")
    print(f'  const V_B64 = "<contents of v_b64.txt>";')
    print(f'  const N_B64 = "<contents of n_b64.txt>";')
    print(f'  const C_B64 = "<contents of c_b64.txt>";')
    print(f'  const VERT_COUNT = {len(verts)};')


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python preprocess_mesh.py <path_to_obj>")
        sys.exit(1)
    main(sys.argv[1])
