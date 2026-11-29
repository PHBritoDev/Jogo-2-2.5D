"""Correção das asas da Ganância fase II/III (NewGanancia2.glb) direto no GLB, sem reexportar.

Auditoria 29/11/2026 (tools/blender/auditoria): ~31,6 mil vértices de asa tinham peso em ossos que
NÃO são da asa — dedos da mão esquerda (LeftLittle*), cabeça (Head) e chifres (Bone_042/044). Como o
runtime anima as asas por código (greed-runtime3d.js) mas os clipes mexem mão/cabeça, a asa esquerda
era puxada pelo braço e as duas tremiam com a cabeça → "voo bugado". Além disso cada asa tinha ~30 cm
de espessura (massa fofa) → "asa grossa".

O que faz:
1. Pesos: nos vértices cuja maior parte do peso é de asa, remove a influência de ossos fora da asa
   (exceto a âncora das costas) e renormaliza. Ossos, nomes e clipes ficam iguais.
2. Espessura: achata cada asa em direção ao seu plano médio (PCA), mantendo a raiz presa às costas.
3. Atualiza min/max do accessor POSITION. Rode depois suavizar_normais.py para refazer as normais.

Uso: python3 tools/modelos/ganancia_asas.py NewGanancia2.glb saida.glb [--espessura 0.4]
"""
import json, struct, sys
import numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from suavizar_normais import ler_glb, visao

ASA_D = ['Bone_059', 'Bone_092', 'Bone_091', 'Bone_090', 'Bone_050', 'Bone_049', 'Bone_048']
ASA_E = ['Bone_057', 'Bone_080', 'Bone_079', 'Bone_082', 'Bone_081', 'Bone_085', 'Bone_084', 'Bone_083',
         'Bone_053', 'Bone_052', 'Bone_051']
ANCORA = ['Bone_058', 'Bone_056', 'Bone_030', 'Bone_031', 'UpperChest']  # costas: podem segurar a raiz

def processar(entrada, saida, fator=0.4):
    b, j, bin_ofs = ler_glb(entrada)
    N = j['nodes']; J = j['skins'][0]['joints']
    nome_j = [N[n].get('name') for n in J]
    asa = np.array([n in ASA_D or n in ASA_E for n in nome_j]); lado_d = np.array([n in ASA_D for n in nome_j])
    ok = asa | np.array([n in ANCORA for n in nome_j])
    p = j['meshes'][0]['primitives'][0]; at = p['attributes']
    jn, esc_j = visao(b, j, bin_ofs, at['JOINTS_0']); wt, esc_w = visao(b, j, bin_ofs, at['WEIGHTS_0'])
    pos, esc_p = visao(b, j, bin_ofs, at['POSITION']); pos = pos.astype(np.float64)
    jn = jn.astype(np.int64); wt = wt.astype(np.float64)
    tot = wt.sum(1) + 1e-12
    frac_asa = (wt * asa[jn]).sum(1) / tot
    v_asa = frac_asa > 0.5
    estranho = (~ok[jn]) & (wt > 0) & v_asa[:, None]
    removido = float(wt[estranho].sum())
    wt[estranho] = 0; wt /= wt.sum(1, keepdims=True)
    jn[wt == 0] = 0  # glTF: influência de peso zero aponta para o índice 0
    esc_w(wt.astype(np.float32)); esc_j(jn)
    # espessura: por lado, PCA no conjunto de vértices de asa
    d_share = (wt * lado_d[jn]).sum(1)
    rel = {'verts_asa': int(v_asa.sum()), 'peso_estranho_removido': round(removido, 1),
           'verts_afetados': int(estranho.any(1).sum())}
    # ponto de raiz: cabeça (rest) dos ossos-base, a partir das matrizes inversas de bind
    ibm, _ = visao(b, j, bin_ofs, j['skins'][0]['inverseBindMatrices'])
    def cabeca(nome):
        m = ibm[nome_j.index(nome)].reshape(4, 4).T  # coluna-maior
        return np.linalg.inv(m)[:3, 3]
    from scipy.spatial import cKDTree
    def espessura_local(Q, k=96):
        """Por vértice: distância à superfície média LOCAL (PCA dos k vizinhos) → camadas da massa fofa."""
        _, nb = cKDTree(Q).query(Q, k=k)
        P = Q[nb]; c = P.mean(1); C = np.einsum('nki,nkj->nij', P - c[:, None], P - c[:, None])
        _, vec = np.linalg.eigh(C); n = vec[:, :, 0]          # menor autovalor = normal local
        return c, n, ((Q - c) * n).sum(1)
    for lado, sel, base in (('D', v_asa & (d_share > .5), 'Bone_059'), ('E', v_asa & (d_share <= .5), 'Bone_057')):
        Q = pos[sel]; c, n, d = espessura_local(Q)
        raiz = cabeca(base); r = np.linalg.norm(Q - raiz, axis=1)
        # perto da raiz (<12 cm) não achata; transição até 30 cm
        k = np.clip((r - .12) / .18, 0, 1); f = 1 - k * (1 - fator)
        pos[sel] = Q - n * (d * (1 - f))[:, None]
        rel[f'espessura_local_{lado}_antes_cm'] = round(100 * 2 * np.percentile(np.abs(d), 90), 1)
        _, _, d2 = espessura_local(pos[sel])
        rel[f'espessura_local_{lado}_depois_cm'] = round(100 * 2 * np.percentile(np.abs(d2), 90), 1)
        rel[f'deslocamento_max_{lado}_cm'] = round(100 * np.abs(d * (1 - f)).max(), 1)
    esc_p(pos.astype(np.float32))
    acc = j['accessors'][at['POSITION']]; acc['min'] = pos.min(0).tolist(); acc['max'] = pos.max(0).tolist()
    # regravar JSON (mesmo tamanho com preenchimento por espaços)
    jl = struct.unpack_from('<I', b, 12)[0]
    novo = json.dumps(j, separators=(',', ':')).encode()
    assert len(novo) <= jl, 'JSON cresceu além do bloco original'
    b[20:20 + jl] = novo + b' ' * (jl - len(novo))
    open(saida, 'wb').write(bytes(b))
    return rel

if __name__ == '__main__':
    a = sys.argv[1:]; fator = float(a[a.index('--espessura') + 1]) if '--espessura' in a else 0.4
    print(json.dumps(processar(a[0], a[1], fator), ensure_ascii=False))
