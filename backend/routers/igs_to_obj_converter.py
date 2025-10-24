import os
import FreeCAD
import Part
import Mesh


def get_unique_output_filename(output_file):
    """
    Generate a unique output filename if the file already exists

    Args:
        output_file (str): The initial output file path

    Returns:
        str: A unique output file path
    """
    if not os.path.exists(output_file):
        return output_file

    base, ext = os.path.splitext(output_file)
    counter = 1

    while os.path.exists(f"{base}_{counter}{ext}"):
        counter += 1

    return f"{base}_{counter}{ext}"


def convert_igs_to_obj(input_file, output_dir, mesh_deviation=0.1):
    """
    Convert an IGES/IGS file to OBJ format using FreeCAD.

    Args:
        input_file (str): Path to the input IGES/IGS file.
        output_dir (str): Directory where the output OBJ file should be saved.
        mesh_deviation (float, optional): Mesh deviation factor for the conversion quality (lower is better but slower). Defaults to 0.1.

    Returns:
        str: Path to the generated OBJ file if successful, None otherwise.
    """
    if not os.path.exists(input_file):
        print(f"Error: Input file '{input_file}' does not exist")
        return None

    # Extract the input filename without extension
    input_filename = os.path.basename(input_file)
    input_name_without_ext = os.path.splitext(input_filename)[0]

    # Define the output file path within the specified output directory
    output_file = os.path.join(output_dir, input_name_without_ext + ".obj")

    # Ensure the output filename is unique
    output_file = get_unique_output_filename(output_file)

    # Ensure the output directory exists
    os.makedirs(output_dir, exist_ok=True)

    try:
        print(f"Converting {input_file} to {output_file}...")

        # Import the IGES file
        shape = Part.Shape()
        shape.read(input_file)

        # Check if the shape is valid
        if not shape or shape.isNull():
            print(f"Error: Failed to read IGES file or shape is invalid")
            return None

        # Create a mesh from the shape
        mesh = Mesh.Mesh()
        mesh.addFacets(shape.tessellate(mesh_deviation))

        # Check if mesh has data
        if len(mesh.Facets) == 0:
            print(f"Error: No mesh data generated from IGES file")
            return None

        # Save the mesh as OBJ
        mesh.write(output_file)

        print(f"Conversion completed successfully: {output_file}")
        return output_file  # Return the path to the created file

    except Exception as e:
        print(f"Error during conversion: {str(e)}")
        # Clean up potentially partially created output file on error
        if os.path.exists(output_file):
            try:
                os.remove(output_file)
            except OSError as oe:
                print(f"Error removing partial output file {output_file}: {oe}")
        return None