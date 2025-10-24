#
#FROM ubuntu:22.04
#
## Avoid interactive prompts during installation
#ENV DEBIAN_FRONTEND=noninteractive
#
## Install FreeCAD, Python, pip, and necessary dependencies
#RUN apt-get update && apt-get install -y --no-install-recommends \
#    freecad \
#    python3 \
#    python3-pip \
#    git \
#    libopengl0 \
#    curl \
#    && apt-get clean \
#    && rm -rf /var/lib/apt/lists/*
#
## Install Node.js and obj2gltf for fast OBJ to GLB conversion
#RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
#    apt-get install -y nodejs && \
#    npm install -g obj2gltf gltf-pipeline
#
#WORKDIR /app
#
## Copy requirements first to leverage Docker cache
#COPY requirements.txt ./
#
## Install Python dependencies
#RUN python3 -m pip install --no-cache-dir --upgrade pip && \
#    python3 -m pip install --no-cache-dir -r requirements.txt
#
## Create directory structure
#RUN mkdir -p routers input output
#
## Copy the application code
#COPY app.py ./
#
## Copy routers directory (copies all files in routers/)
#COPY routers/ ./routers/
#
## Expose the port the app runs on
#EXPOSE 5000
#
## Set the Python path for FreeCAD libraries
#ENV PYTHONPATH=/usr/lib/freecad/lib:$PYTHONPATH
#
## Command to run the application
#CMD ["python3", "app.py"]










#
#FROM ubuntu:22.04
#
#ENV DEBIAN_FRONTEND=noninteractive
#
## Install FreeCAD, Blender, Python, and dependencies
#RUN apt-get update && apt-get install -y --no-install-recommends \
#    freecad \
#    blender \
#    python3 \
#    python3-pip \
#    git \
#    libopengl0 \
#    curl \
#    xvfb \
#    && apt-get clean \
#    && rm -rf /var/lib/apt/lists/*
#
## Install Node.js and obj2gltf
#RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
#    apt-get install -y nodejs && \
#    npm install -g obj2gltf gltf-pipeline
#
#WORKDIR /app
#
#COPY requirements.txt ./
#
#RUN python3 -m pip install --no-cache-dir --upgrade pip && \
#    python3 -m pip install --no-cache-dir -r requirements.txt
#
#RUN mkdir -p routers input output
#
#COPY app.py ./
#COPY routers/ ./routers/
#
#EXPOSE 5000
#
#ENV PYTHONPATH=/usr/lib/freecad/lib:$PYTHONPATH
#
#CMD ["python3", "app.py"]









 /the above 2 docker files will work for the trimesh and all even blender also but bewlo one is work blender 3.6.15 version where i colours and will extract for the .3mf files/



FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    freecad \
    python3 \
    python3-pip \
    git \
    libopengl0 \
    curl \
    xvfb \
    wget \
    libxi6 \
    libxxf86vm1 \
    libxfixes3 \
    libxrender1 \
    libgl1 \
    libglu1-mesa \
    libsm6 \
    libxext6 \
    xz-utils \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Install Blender 3.6.15 (supports 3MF with color)
RUN wget -q https://download.blender.org/release/Blender3.6/blender-3.6.15-linux-x64.tar.xz && \
    tar -xf blender-3.6.15-linux-x64.tar.xz -C /opt && \
    rm blender-3.6.15-linux-x64.tar.xz && \
    ln -s /opt/blender-3.6.15-linux-x64/blender /usr/local/bin/blender

# Install Node.js and global conversion tools
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && \
    apt-get install -y nodejs && \
    npm install -g obj2gltf gltf-pipeline

# Set working directory
WORKDIR /app

# Copy and install Python dependencies
COPY requirements.txt ./
RUN python3 -m pip install --no-cache-dir --upgrade pip && \
    python3 -m pip install --no-cache-dir -r requirements.txt

# Copy app code
RUN mkdir -p routers input output
COPY app.py ./
COPY routers/ ./routers/

# Set FreeCAD Python path
ENV PYTHONPATH=/usr/lib/freecad/lib:$PYTHONPATH

# Expose app port
EXPOSE 5000

# Run the app
CMD ["python3", "app.py"]
