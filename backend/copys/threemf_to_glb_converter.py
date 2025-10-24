import os


def get_unique_output_filename(output_file):
    """Generate a unique output filename if the file already exists"""
    if not os.path.exists(output_file):
        return output_file

    base, ext = os.path.splitext(output_file)
    counter = 1

    while os.path.exists(f"{base}_{counter}{ext}"):
        counter += 1

    return f"{base}_{counter}{ext}"


def convert_3mf_to_glb(input_file, output_dir):
    """
    Convert 3MF file directly to GLB using trimesh library.
    This preserves more data than going through OBJ intermediate format.
    
    Args:
        input_file (str): Path to the input 3MF file.
        output_dir (str): Directory where the output GLB file should be saved.

    Returns:
        str: Path to the generated GLB file if successful, None otherwise.
    """
    if not os.path.exists(input_file):
        return None

    if os.path.getsize(input_file) == 0:
        return None

    input_filename = os.path.basename(input_file)
    input_name_without_ext = os.path.splitext(input_filename)[0]

    output_file = os.path.join(output_dir, input_name_without_ext + ".glb")
    output_file = get_unique_output_filename(output_file)
    os.makedirs(output_dir, exist_ok=True)

    try:
        import trimesh
        
        # Load the 3MF file
        mesh = trimesh.load(input_file)
        
        # Export directly to GLB
        # If it's a Scene (multiple objects), it will preserve the structure
        # If it's a single mesh, it will export that
        with open(output_file, 'wb') as f:
            f.write(mesh.export(file_type='glb'))
        
        # Verify output
        if os.path.exists(output_file) and os.path.getsize(output_file) > 0:
            return output_file
        else:
            if os.path.exists(output_file):
                os.remove(output_file)
            return None

    except Exception:
        # Cleanup failed output
        if os.path.exists(output_file):
            try:
                os.remove(output_file)
            except:
                pass
        
        return None