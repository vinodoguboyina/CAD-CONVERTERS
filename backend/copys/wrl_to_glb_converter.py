import os
import sys


def convert_wrl_to_obj(input_file, output_dir):
    """
    Convert VRML (.wrl) file to OBJ format.

    Args:
        input_file (str): Path to the input WRL file.
        output_dir (str): Directory where the output OBJ file should be saved.

    Returns:
        str: Path to the generated OBJ file if successful, None otherwise.
    """
    if not os.path.exists(input_file):
        print(f"[WRL Converter] Error: Input file does not exist")
        return None

    if os.path.getsize(input_file) == 0:
        print(f"[WRL Converter] Error: Input file is empty")
        return None

    # Prepare output path
    input_filename = os.path.basename(input_file)
    input_name_without_ext = os.path.splitext(input_filename)[0]
    output_file = os.path.join(output_dir, input_name_without_ext + ".obj")

    os.makedirs(output_dir, exist_ok=True)

    try:
        print(f"[WRL Converter] Converting {input_filename}...")

        # Method 1: Try meshio
        try:
            import meshio
            mesh = meshio.read(input_file)
            meshio.write(output_file, mesh)

            if os.path.exists(output_file) and os.path.getsize(output_file) > 0:
                print(f"[WRL Converter] ✓ Success (meshio): {output_file}")
                return output_file
        except Exception as e:
            print(f"[WRL Converter] meshio failed: {e}")
            if os.path.exists(output_file):
                os.remove(output_file)

        # Method 2: Try pywavefront
        try:
            import trimesh
            from pywavefront import Wavefront

            scene = Wavefront(input_file, parse=True, create_materials=True)

            vertices = []
            faces = []
            vertex_offset = 0

            for mesh_name, mesh_data in scene.meshes.items():
                for material_name in mesh_data.materials:
                    material = scene.materials[material_name]
                    verts = material.vertices

                    num_vertices = len(verts) // material.vertex_size

                    for i in range(num_vertices):
                        idx = i * material.vertex_size
                        vertices.append([verts[idx], verts[idx + 1], verts[idx + 2]])

                    for i in range(0, num_vertices, 3):
                        faces.append([vertex_offset + i, vertex_offset + i + 1, vertex_offset + i + 2])

                    vertex_offset += num_vertices

            if vertices and faces:
                mesh = trimesh.Trimesh(vertices=vertices, faces=faces)
                mesh.export(output_file)

                if os.path.exists(output_file) and os.path.getsize(output_file) > 0:
                    print(f"[WRL Converter] ✓ Success (pywavefront): {output_file}")
                    return output_file
        except Exception as e:
            print(f"[WRL Converter] pywavefront failed: {e}")
            if os.path.exists(output_file):
                os.remove(output_file)

        # Method 3: Manual VRML parsing
        try:
            import trimesh
            import re

            with open(input_file, 'r') as f:
                content = f.read()

            # Extract vertices from VRML
            coord_match = re.search(r'point\s*\[(.*?)\]', content, re.DOTALL)
            if coord_match:
                coords_str = coord_match.group(1)
                coords = re.findall(r'([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)', coords_str)
                vertices = [[float(x), float(y), float(z)] for x, y, z in coords]

            # Extract faces from VRML
            faces = []
            coord_index_match = re.search(r'coordIndex\s*\[(.*?)\]', content, re.DOTALL)
            if coord_index_match:
                indices_str = coord_index_match.group(1)
                indices = [int(x) for x in re.findall(r'(-?\d+)', indices_str)]

                current_face = []
                for idx in indices:
                    if idx == -1:
                        if len(current_face) >= 3:
                            # Triangulate if needed
                            for i in range(1, len(current_face) - 1):
                                faces.append([current_face[0], current_face[i], current_face[i + 1]])
                        current_face = []
                    else:
                        current_face.append(idx)

            if vertices and faces:
                mesh = trimesh.Trimesh(vertices=vertices, faces=faces)
                mesh.export(output_file)

                if os.path.exists(output_file) and os.path.getsize(output_file) > 0:
                    print(f"[WRL Converter] ✓ Success (manual parse): {output_file}")
                    return output_file
        except Exception as e:
            print(f"[WRL Converter] manual parsing failed: {e}")
            if os.path.exists(output_file):
                os.remove(output_file)

        print("[WRL Converter] ✗ Error: All conversion methods failed")
        return None

    except Exception as e:
        print(f"[WRL Converter] ✗ Error: {e}")
        import traceback
        traceback.print_exc()

        if os.path.exists(output_file):
            try:
                os.remove(output_file)
            except:
                pass

        return None


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python wrl_to_glb_converter.py <input.wrl> <output_dir>")
        sys.exit(1)

    result = convert_wrl_to_obj(sys.argv[1], sys.argv[2])
    sys.exit(0 if result else 1)