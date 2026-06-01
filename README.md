# 🏠 InteriorDesigner

AI-Powered Interior Design Generation using Stable Diffusion XL, ControlNet, and Computer Vision.

## Overview

InteriorDesigner is a Generative AI application that transforms room images into professionally redesigned interiors while preserving the original room structure. By leveraging Stable Diffusion XL and ControlNet, the system generates photorealistic interior designs based on user prompts and selected styles.

The project combines modern diffusion models with computer vision techniques such as depth estimation and edge detection to ensure structural consistency and realistic outputs.

---

## Features

- 🖼️ Room Image Upload
- 🎨 Prompt-Based Interior Design Generation
- 🏠 Multiple Interior Design Styles
- 📐 Depth Map Conditioning
- ✏️ Canny Edge Detection
- 🤖 ControlNet Guided Generation
- ⚡ FastAPI Backend
- 🌟 Photorealistic SDXL Outputs
- 🔄 Image-to-Image Transformation Pipeline

---

## Tech Stack

### AI & Machine Learning

- Stable Diffusion XL (SDXL)
- ControlNet
- Hugging Face Diffusers
- PyTorch

### Computer Vision

- OpenCV
- Depth Estimation Models
- Canny Edge Detection

### Backend

- FastAPI
- Python
- Uvicorn

### Deployment

- Docker
- GPU Acceleration (CUDA)

---

## System Architecture

```text
Input Room Image
        │
        ▼
Preprocessing
 ├─ Depth Map Generation
 └─ Edge Detection
        │
        ▼
ControlNet Conditioning
        │
        ▼
Stable Diffusion XL
        │
        ▼
Generated Interior Design
```

---

## Workflow

1. Upload a room image.
2. Enter a design prompt.
3. Generate depth and edge maps.
4. Pass conditioning data to ControlNet.
5. Generate a redesigned interior using SDXL.
6. Display the final transformed room.

---

## Example Prompts

```text
Modern luxury living room with ambient lighting
```

```text
Minimalist Scandinavian bedroom with wooden accents
```

```text
Industrial style office with exposed brick walls
```

```text
Contemporary apartment interior with neutral colors
```

---

## Future Enhancements

- User Authentication
- Project Saving and History
- Furniture Detection
- Furniture Recommendations
- Multi-Room Design Support
- Cloud Deployment
- Real-Time Generation Progress Tracking

---

## Applications

- Interior Design Visualization
- Home Renovation Planning
- Real Estate Staging
- Architecture Prototyping
- Smart Home Design Assistance

---

## Author

Aarav

GitHub: https://github.com/AaroAarav

---

## License

This project is licensed under the MIT License.
