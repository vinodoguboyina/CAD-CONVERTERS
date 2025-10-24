import os
import time
import subprocess
from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename

# Import converters
from routers.step_to_obj_converter import convert_step_to_obj
from routers.igs_to_obj_converter import convert_igs_to_obj
from routers.sldprt_to_step_converter import convert_sldprt_to_step
from routers.dxf_to_glb_converter import convert_dxf_to_glb
from routers.stl_to_glb_converter import convert_stl_to_glb
from routers.obj_to_glb_converter import convert_obj_to_glb
from routers.wrl_to_glb_converter_blender import convert_wrl_to_glb
from routers.threemf_to_glb_converter import convert_3mf_to_glb
from routers.ply_to_glb_converter import convert_ply_to_glb
from routers.fbx_to_glb_converter import convert_fbx_to_glb
from routers.dae_to_glb_converter import convert_dae_to_glb

UPLOAD_FOLDER = 'input'
OUTPUT_FOLDER = 'output'
ALLOWED_EXTENSIONS = {'step', 'stp', 'stl', 'sldprt', 'igs', 'iges', 'dxf', 'obj', 'wrl', '3mf', 'ply', 'fbx', 'dae'}

app = Flask(__name__)
CORS(app)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def obj_to_glb_fast(obj_path: str, glb_path: str) -> bool:
    """Convert OBJ to GLB using obj2gltf or trimesh"""
    try:
        result = subprocess.run(
            ['obj2gltf', '-i', obj_path, '-o', glb_path],
            capture_output=True,
            text=True,
            timeout=60
        )

        if result.returncode == 0 and os.path.exists(glb_path):
            return True

    except (FileNotFoundError, subprocess.TimeoutExpired):
        pass

    try:
        import trimesh

        mesh = trimesh.load(obj_path, process=False, maintain_order=True)

        with open(glb_path, 'wb') as f:
            f.write(mesh.export(file_type='glb'))

        if os.path.exists(glb_path):
            return True

    except Exception:
        pass

    return False


def process_single_file(file):
    """Process a single file and return result"""
    input_path = None
    step_path = None
    obj_path = None
    conversion_start_time = time.time()

    try:
        filename = secure_filename(file.filename)
        timestamp = str(int(time.time() * 1000))
        unique_filename = f"{timestamp}_{filename}"
        input_path = os.path.join(UPLOAD_FOLDER, unique_filename)

        file.save(input_path)

        file_ext = filename.rsplit('.', 1)[1].lower()

        glb_filename = f"{timestamp}_{os.path.splitext(filename)[0]}.glb"
        glb_path = os.path.join(OUTPUT_FOLDER, glb_filename)


        # DXF → GLB direct conversion
        if file_ext == 'dxf':
            glb_result = convert_dxf_to_glb(
                input_path,
                OUTPUT_FOLDER,
                mesh_deviation=0.3,
                extrusion_height=50.0
            )

            if not glb_result or not os.path.exists(glb_result):
                raise Exception("DXF conversion failed. File may be empty or corrupted.")

            if glb_result != glb_path:
                import shutil
                shutil.move(glb_result, glb_path)

        # STL → GLB direct conversion
        elif file_ext == 'stl':
            glb_result = convert_stl_to_glb(input_path, OUTPUT_FOLDER)

            if not glb_result or not os.path.exists(glb_result):
                raise Exception("STL conversion failed. File may be empty or corrupted.")

            if glb_result != glb_path:
                import shutil
                shutil.move(glb_result, glb_path)

        # DAE (COLLADA) → GLB direct conversion
        elif file_ext == 'dae':
            glb_result = convert_dae_to_glb(input_path, OUTPUT_FOLDER)

            if not glb_result or not os.path.exists(glb_result):
                raise Exception("DAE conversion failed. File may be empty or corrupted.")

            if glb_result != glb_path:
                import shutil
                shutil.move(glb_result, glb_path)

        # FBX → GLB direct conversion
        elif file_ext == 'fbx':
            glb_result = convert_fbx_to_glb(input_path, OUTPUT_FOLDER)

            if not glb_result or not os.path.exists(glb_result):
                raise Exception("FBX conversion failed. File may be empty or corrupted.")

            if glb_result != glb_path:
                import shutil
                shutil.move(glb_result, glb_path)

        # PLY → GLB direct conversion
        elif file_ext == 'ply':
            glb_result = convert_ply_to_glb(input_path, OUTPUT_FOLDER)

            if not glb_result or not os.path.exists(glb_result):
                raise Exception("PLY conversion failed. File may be empty or corrupted.")

            if glb_result != glb_path:
                import shutil
                shutil.move(glb_result, glb_path)

        # OBJ → GLB direct conversion
        elif file_ext == 'obj':
            glb_result = convert_obj_to_glb(input_path, OUTPUT_FOLDER)

            if not glb_result or not os.path.exists(glb_result):
                raise Exception("OBJ conversion failed. File may be empty or corrupted.")

            if glb_result != glb_path:
                import shutil
                shutil.move(glb_result, glb_path)
        # 3 MF → GLB pipeline
        elif file_ext == '3mf':
            print(f"[Flask] Processing 3MF file: {filename}")
            print(f"[Flask] Input path: {input_path}")
            print(f"[Flask] Input file size: {os.path.getsize(input_path)} bytes")

            glb_result = convert_3mf_to_glb(input_path, OUTPUT_FOLDER)

            print(f"[Flask] Conversion result: {glb_result}")

            if not glb_result or not os.path.exists(glb_result):
                error_msg = "3MF conversion failed."
                if not glb_result:
                    error_msg += " Converter returned None."
                elif not os.path.exists(glb_result):
                    error_msg += f" Output file not found: {glb_result}"

                print(f"[Flask] ERROR: {error_msg}")
                raise Exception(error_msg)

            if glb_result != glb_path:
                import shutil
                print(f"[Flask] Moving {glb_result} to {glb_path}")
                shutil.move(glb_result, glb_path)
        # WRL →  GLB pipeline
        elif file_ext == 'wrl':
            glb_result = convert_wrl_to_glb(input_path, OUTPUT_FOLDER)

            if not glb_result or not os.path.exists(glb_result):
                raise Exception("WRL conversion failed. File may be empty or corrupted.")

            if glb_result != glb_path:
                import shutil
                shutil.move(glb_result, glb_path)

        # IGES → OBJ → GLB pipeline
        elif file_ext in ['igs', 'iges']:
            obj_path = convert_igs_to_obj(input_path, OUTPUT_FOLDER, mesh_deviation=0.3)

            if not obj_path or not os.path.exists(obj_path):
                raise Exception("IGES to OBJ conversion failed")

            if not obj_to_glb_fast(obj_path, glb_path):
                raise Exception("OBJ to GLB conversion failed")

        # SLDPRT → STEP → OBJ → GLB pipeline
        elif file_ext == 'sldprt':
            step_filename = f"{timestamp}_{os.path.splitext(filename)[0]}.step"
            step_path = os.path.join(UPLOAD_FOLDER, step_filename)

            step_path = convert_sldprt_to_step(input_path, step_path)

            if not step_path or not os.path.exists(step_path):
                raise Exception("SLDPRT conversion failed. Please export as STEP instead.")

            obj_path = convert_step_to_obj(step_path, OUTPUT_FOLDER, mesh_deviation=0.3)

            if not obj_path or not os.path.exists(obj_path):
                raise Exception("STEP to OBJ conversion failed")

            if not obj_to_glb_fast(obj_path, glb_path):
                raise Exception("OBJ to GLB conversion failed")

        # STEP/STP → OBJ → GLB pipeline
        else:
            obj_path = convert_step_to_obj(input_path, OUTPUT_FOLDER, mesh_deviation=0.3)

            if not obj_path or not os.path.exists(obj_path):
                raise Exception(f"{file_ext.upper()} to OBJ conversion failed")

            if not obj_to_glb_fast(obj_path, glb_path):
                raise Exception("OBJ to GLB conversion failed")

        conversion_time = time.time() - conversion_start_time

        # Clean up temporary files
        try:
            if input_path and os.path.exists(input_path):
                os.remove(input_path)
            if step_path and os.path.exists(step_path):
                os.remove(step_path)
            if obj_path and os.path.exists(obj_path):
                os.remove(obj_path)
        except Exception:
            pass

        return {
            "success": True,
            "model_id": glb_filename,
            "filename": filename,
            "conversion_time": f"{conversion_time:.2f}s"
        }

    except Exception as e:
        import traceback
        traceback.print_exc()

        for path in [input_path, step_path, obj_path]:
            if path and os.path.exists(path):
                try:
                    os.remove(path)
                except:
                    pass

        return {
            "success": False,
            "filename": file.filename,
            "error": str(e)
        }


@app.route('/convert', methods=['POST'])
def handle_conversion():
    if 'files' not in request.files and 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400

    files = request.files.getlist('files') if 'files' in request.files else [request.files['file']]

    files = [f for f in files if f.filename != '']

    if not files:
        return jsonify({"error": "No selected files"}), 400

    for file in files:
        if not allowed_file(file.filename):
            return jsonify({"error": f"File type not allowed: {file.filename}"}), 400

    results = []
    overall_start_time = time.time()

    for file in files:
        result = process_single_file(file)
        results.append(result)

    overall_time = time.time() - overall_start_time

    successful = [r for r in results if r.get('success')]
    failed = [r for r in results if not r.get('success')]

    if not successful:
        return jsonify({
            "error": "All conversions failed",
            "results": results
        }), 500

    return jsonify({
        "success": True,
        "message": f"Converted {len(successful)} of {len(files)} file(s)",
        "results": results,
        "total_time": f"{overall_time:.2f}s"
    })


@app.route('/view/<model_id>', methods=['GET'])
def view_model(model_id):
    """Serve GLB file for viewing"""
    try:
        glb_path = os.path.join(OUTPUT_FOLDER, model_id)

        if not os.path.exists(glb_path):
            return jsonify({"error": "Model not found"}), 404

        return send_file(
            glb_path,
            mimetype='model/gltf-binary',
            as_attachment=False
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/download/<model_id>', methods=['GET'])
def download_model(model_id):
    """Download GLB file"""
    try:
        glb_path = os.path.join(OUTPUT_FOLDER, model_id)

        if not os.path.exists(glb_path):
            return jsonify({"error": "Model not found"}), 404

        original_name = '_'.join(model_id.split('_')[1:])

        return send_file(
            glb_path,
            mimetype='model/gltf-binary',
            as_attachment=True,
            download_name=original_name
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "ok",
        "message": "CAD to GLB Converter API is running",
        "supported_formats": list(ALLOWED_EXTENSIONS)
    }), 200


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)