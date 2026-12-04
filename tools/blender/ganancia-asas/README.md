# Asas da Ganância (Mod 390)

Rig novo SÓ das asas do `NewGanancia2.glb` (corpo, animações e materiais intactos).

- `spec.json`: 8 ossos por lado (`WingR_*`/`WingL_*`: Root, Arm, Fore, Hand, FrontA/B, BackA/B), em coordenadas glTF (lado esquerdo = espelho em X).
- `weights.py <glb-original>`: pesos novos. Lê `P.npy`/`J.npy`/`W.npy` (posições, juntas e pesos de pele do GLB original, extraídos com bpy/numpy) e grava `out/weights.json`. Campo de "asa" suavizado (3,5 cm) para não rasgar costuras de UV; o corpo mantém os pesos originais.
- `patch.py <glb-original> <glb-saida>`: acrescenta os 16 nós/juntas, IBMs e reescreve JOINTS_0/WEIGHTS_0 (sem pesos < 1e-4).
- `rig.py` / `pose.py`: conferência visual no Blender 5 (`blender -b -P rig.py -- <glb> <png> [poses]`).

O runtime (`greed-runtime3d.js`) anima esses ossos proceduralmente (batida com atraso nas penas, planar, frear, mergulho, recolher).
