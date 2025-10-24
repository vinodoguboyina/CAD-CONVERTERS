RUN echo '#!/bin/bash\n\
echo "=== FreeCAD Environment Setup ==="\n\
FREECAD_PATH=$(find /usr -type d -path "*/freecad*/lib" | head -n 1)\n\
MOD_PATH=$(find /usr -type d -path "*/freecad*/Mod" | head -n 1)\n\
if [ -n "$FREECAD_PATH" ]; then\n\
  export PYTHONPATH=${FREECAD_PATH}:${MOD_PATH}:${PYTHONPATH}\n\
  export LD_LIBRARY_PATH=${FREECAD_PATH}:${LD_LIBRARY_PATH}\n\
  echo "✅ Found FreeCAD at: $FREECAD_PATH"\n\
else\n\
  echo "❌ FreeCAD not found in standard paths"\n\
fi\n\
echo "PYTHONPATH: $PYTHONPATH"\n\
echo "LD_LIBRARY_PATH: $LD_LIBRARY_PATH"\n\
echo ""\n\
echo "Testing FreeCAD import..."\n\
python3 -c "import sys; print(\"Python paths:\"); [print(p) for p in sys.path]; import FreeCAD; print(\"✅ FreeCAD version:\", FreeCAD.Version()); import Part; print(\"✅ Part module loaded\"); import Mesh; print(\"✅ Mesh module loaded\")" || echo "❌ FreeCAD import failed"\n\
echo ""\n\
echo "=== Starting Flask App ==="\n\
exec python3 app.py\n\
' > /app/start.sh && chmod +x /app/start.sh
